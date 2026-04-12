import { Injectable, UnauthorizedException } from "@nestjs/common";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { AuthService } from "../auth/auth.service";
import { PostgresService } from "../database/postgres.service";
import { UpdateNotificationSettingsDto } from "./dto";

@Injectable()
export class SettingsService {
  constructor(
    private readonly authService: AuthService,
    private readonly postgres: PostgresService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async getNotificationSettings(authorization?: string) {
    const user = await this.authService.getCurrentUser(authorization);
    if (!user) {
      throw new UnauthorizedException("Missing or invalid access token");
    }

    const row = await this.postgres.one<{
      pushEnabled: boolean;
      smsEnabled: boolean;
      emailEnabled: boolean;
    }>(
      `
        SELECT
          push_enabled AS "pushEnabled",
          sms_enabled AS "smsEnabled",
          email_enabled AS "emailEnabled"
        FROM notification_preferences
        WHERE user_id = $1
      `,
      [user.id],
    );

    return row ?? { pushEnabled: true, smsEnabled: false, emailEnabled: true };
  }

  async updateNotificationSettings(authorization: string | undefined, dto: UpdateNotificationSettingsDto) {
    const user = await this.authService.getCurrentUser(authorization);
    if (!user) {
      throw new UnauthorizedException("Missing or invalid access token");
    }

    await this.postgres.query(
      `
        INSERT INTO notification_preferences (user_id, push_enabled, sms_enabled, email_enabled, updated_at)
        VALUES ($1, $2, $3, $4, NOW())
        ON CONFLICT (user_id) DO UPDATE SET
          push_enabled = EXCLUDED.push_enabled,
          sms_enabled = EXCLUDED.sms_enabled,
          email_enabled = EXCLUDED.email_enabled,
          updated_at = NOW()
      `,
      [user.id, dto.pushEnabled, dto.smsEnabled, dto.emailEnabled],
    );

    await this.auditLogs.write(user.id, "NOTIFICATION_PREFERENCES_UPDATED", "USER", user.id, {
      pushEnabled: dto.pushEnabled,
      smsEnabled: dto.smsEnabled,
      emailEnabled: dto.emailEnabled,
    });

    return this.getNotificationSettings(authorization);
  }
}
