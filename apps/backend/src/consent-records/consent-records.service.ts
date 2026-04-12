import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { PostgresService } from "../database/postgres.service";
import { CreateConsentRecordDto, UpdateConsentRecordDto } from "./dto";

@Injectable()
export class ConsentRecordsService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  list(patientId?: string) {
    const values = patientId ? [patientId] : [];
    const where = patientId ? "WHERE patient_id = $1" : "";
    return this.postgres.many(
      `
        SELECT
          id,
          patient_id AS "patientId",
          granted_by_name AS "grantedByName",
          relationship,
          scope,
          status,
          notes,
          created_at AS "createdAt",
          updated_at AS "updatedAt"
        FROM consent_records
        ${where}
        ORDER BY created_at DESC
      `,
      values,
    );
  }

  async create(dto: CreateConsentRecordDto) {
    const id = randomUUID();
    await this.postgres.query(
      `
        INSERT INTO consent_records (id, patient_id, granted_by_name, relationship, scope, status, notes)
        VALUES ($1, $2, $3, $4, $5, 'ACTIVE', $6)
      `,
      [id, dto.patientId, dto.grantedByName, dto.relationship, dto.scope, dto.notes ?? null],
    );
    await this.auditLogs.write(dto.actorId, "CONSENT_RECORD_CREATED", "CONSENT_RECORD", id, {
      patientId: dto.patientId,
      status: "ACTIVE",
    });
    return this.getById(id);
  }

  async update(id: string, dto: UpdateConsentRecordDto) {
    await this.postgres.query(
      `
        UPDATE consent_records
        SET status = $2, notes = $3, updated_at = NOW()
        WHERE id = $1
      `,
      [id, dto.status, dto.notes ?? null],
    );
    await this.auditLogs.write(dto.actorId, "CONSENT_RECORD_UPDATED", "CONSENT_RECORD", id, {
      status: dto.status,
    });
    return this.getById(id);
  }

  private getById(id: string) {
    return this.postgres.one(
      `
        SELECT
          id,
          patient_id AS "patientId",
          granted_by_name AS "grantedByName",
          relationship,
          scope,
          status,
          notes,
          created_at AS "createdAt",
          updated_at AS "updatedAt"
        FROM consent_records
        WHERE id = $1
      `,
      [id],
    );
  }
}
