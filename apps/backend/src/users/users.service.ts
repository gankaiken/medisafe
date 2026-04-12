import { Injectable } from "@nestjs/common";
import { CurrentUser } from "../auth/auth.types";
import { PostgresService } from "../database/postgres.service";

type UserRow = {
  id: string;
  email: string;
  name: string;
  role: CurrentUser["role"];
  linkedPatientIds: string;
};

@Injectable()
export class UsersService {
  constructor(private readonly postgres: PostgresService) {}

  async getAll() {
    const rows = await this.postgres.many<UserRow>(
      `
        SELECT id, email, full_name AS "name", role, linked_patient_ids AS "linkedPatientIds"
        FROM users
        ORDER BY created_at ASC
      `,
    );

    return rows.map((row) => ({
      ...row,
      linkedPatientIds: this.parseLinkedPatientIds(row.linkedPatientIds),
    }));
  }

  async getById(userId: string): Promise<CurrentUser | null> {
    const row = await this.postgres.one<UserRow>(
      `
        SELECT
          id,
          email,
          full_name AS "name",
          role,
          linked_patient_ids AS "linkedPatientIds"
        FROM users
        WHERE id = $1
      `,
      [userId],
    );

    if (!row) {
      return null;
    }

    return {
      ...row,
      linkedPatientIds: this.parseLinkedPatientIds(row.linkedPatientIds),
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
}
