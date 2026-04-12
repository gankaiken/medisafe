import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { createHash, randomUUID } from "crypto";
import { PostgresService } from "../database/postgres.service";
import { CurrentUser } from "./auth.types";
import { getBearerToken } from "./auth.utils";
import { LoginDto, RegisterDto } from "./dto";

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  full_name: string;
  role: "FAMILY" | "CLINICIAN" | "ADMIN";
  linked_patient_ids: string;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly postgres: PostgresService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.postgres.one<UserRow>("SELECT * FROM users WHERE email = $1", [dto.email]);
    if (existing) {
      throw new ConflictException("Email already registered");
    }

    const userId = randomUUID();
    await this.postgres.query(
      `
        INSERT INTO users (id, email, password_hash, full_name, role, linked_patient_ids)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [
        userId,
        dto.email,
        this.hash(dto.password),
        dto.name,
        dto.role,
        JSON.stringify(dto.linkedPatientIds ?? []),
      ],
    );

    const user = await this.postgres.one<UserRow>("SELECT * FROM users WHERE id = $1", [userId]);
    return this.issueTokens(user!);
  }

  async login(dto: LoginDto) {
    const user = await this.postgres.one<UserRow>("SELECT * FROM users WHERE email = $1", [dto.email]);
    if (!user || user.password_hash !== this.hash(dto.password)) {
      throw new UnauthorizedException("Invalid credentials");
    }
    return this.issueTokens(user);
  }

  async refresh(refreshToken: string) {
    const payload = await this.jwtService.verifyAsync<{ sub: string }>(refreshToken, {
      secret: process.env.JWT_REFRESH_SECRET ?? "change-me-refresh",
    });
    const tokenHash = this.hash(refreshToken);
    const stored = await this.postgres.one<{ id: string }>(
      "SELECT id FROM refresh_tokens WHERE user_id = $1 AND token_hash = $2 AND expires_at > CURRENT_TIMESTAMP",
      [payload.sub, tokenHash],
    );
    if (!stored) {
      throw new UnauthorizedException("Refresh token is invalid");
    }
    const user = await this.postgres.one<UserRow>("SELECT * FROM users WHERE id = $1", [payload.sub]);
    if (!user) {
      throw new UnauthorizedException("User not found");
    }
    return this.issueTokens(user);
  }

  async logout(refreshToken: string) {
    await this.postgres.query("DELETE FROM refresh_tokens WHERE token_hash = $1", [this.hash(refreshToken)]);
    return { success: true };
  }

  async me(authorization?: string) {
    const user = await this.getCurrentUser(authorization);
    if (!user) {
      throw new UnauthorizedException("Missing or invalid access token");
    }
    return user;
  }

  async getCurrentUser(authorization?: string): Promise<CurrentUser | null> {
    const token = getBearerToken(authorization);
    if (!token) {
      return null;
    }

    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string }>(token, {
        secret: process.env.JWT_ACCESS_SECRET ?? "change-me-access",
      });
      const user = await this.postgres.one<UserRow>("SELECT * FROM users WHERE id = $1", [payload.sub]);
      if (!user) {
        return null;
      }
      return this.toCurrentUser(user);
    } catch {
      return null;
    }
  }

  private async issueTokens(user: UserRow) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.full_name,
      },
      {
        secret: process.env.JWT_ACCESS_SECRET ?? "change-me-access",
        expiresIn: "15m",
      },
    );

    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
      },
      {
        secret: process.env.JWT_REFRESH_SECRET ?? "change-me-refresh",
        expiresIn: "7d",
      },
    );

    await this.postgres.query(
      `
        INSERT INTO refresh_tokens (id, user_id, token_hash, expires_at)
        VALUES ($1, $2, $3, datetime('now', '+7 days'))
      `,
      [randomUUID(), user.id, this.hash(refreshToken)],
    );

    return {
      user: this.toCurrentUser(user),
      accessToken,
      refreshToken,
    };
  }

  private toCurrentUser(user: UserRow): CurrentUser {
    return {
      id: user.id,
      email: user.email,
      name: user.full_name,
      role: user.role,
      linkedPatientIds: this.parseLinkedPatientIds(user.linked_patient_ids),
    };
  }

  private parseLinkedPatientIds(raw: string | null | undefined) {
    if (!raw) {
      return [];
    }

    if (Array.isArray(raw)) {
      return raw.filter((item): item is string => typeof item === "string");
    }

    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  private hash(value: string) {
    return createHash("sha256").update(value).digest("hex");
  }
}
