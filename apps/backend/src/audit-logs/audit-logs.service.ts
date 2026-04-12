import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { PostgresService } from "../database/postgres.service";

@Injectable()
export class AuditLogsService {
  constructor(private readonly postgres: PostgresService) {}

  async write(
    actorId: string,
    action: string,
    entityType: string,
    entityId: string,
    metadata: Record<string, unknown> = {},
  ) {
    await this.postgres.query(
      `
        INSERT INTO audit_logs (id, actor_id, action, entity_type, entity_id, metadata_json)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
      [randomUUID(), actorId, action, entityType, entityId, JSON.stringify(metadata)],
    );
  }

  async list() {
    const rows = await this.postgres.many<{
      id: string;
      actorId: string;
      action: string;
      entityType: string;
      entityId: string;
      metadata: string;
      createdAt: string;
    }>(
      `
        SELECT
          id,
          actor_id AS "actorId",
          action,
          entity_type AS "entityType",
          entity_id AS "entityId",
          metadata_json AS "metadata",
          created_at AS "createdAt"
        FROM audit_logs
        ORDER BY created_at DESC
      `,
    );

    return rows.map((row) => ({
      ...row,
      metadata: this.parseMetadata(row.metadata),
    }));
  }

  private parseMetadata(raw: string | null | undefined) {
    if (!raw) {
      return {};
    }

    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
}
