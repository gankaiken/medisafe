import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { PostgresService } from "../database/postgres.service";
import { ApproveFundApplicationDto, CreateFundApplicationDto } from "./dto";

@Injectable()
export class CommunityFundService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  listApplications() {
    return this.postgres.many(
      `
        SELECT
          id,
          patient_id AS "patientId",
          applicant_name AS "applicantName",
          amount_requested AS "amountRequested",
          reason,
          status,
          reviewed_by AS "reviewedBy",
          reviewed_at AS "reviewedAt",
          created_at AS "createdAt"
        FROM community_fund_applications
        ORDER BY created_at DESC
      `,
    );
  }

  async createApplication(dto: CreateFundApplicationDto) {
    const id = randomUUID();
    await this.postgres.query(
      `
        INSERT INTO community_fund_applications (id, patient_id, applicant_name, amount_requested, reason, status)
        VALUES ($1, $2, $3, $4, $5, 'PENDING')
      `,
      [id, dto.patientId, dto.applicantName, dto.amountRequested, dto.reason],
    );
    return this.getApplication(id);
  }

  async approveApplication(id: string, dto: ApproveFundApplicationDto) {
    const application = await this.getApplication(id);
    if (!application) {
      return null;
    }

    await this.postgres.query(
      `
        UPDATE community_fund_applications
        SET status = 'APPROVED', reviewed_by = $2, reviewed_at = NOW()
        WHERE id = $1
      `,
      [id, dto.approvedBy],
    );
    await this.postgres.query(
      `
        INSERT INTO community_fund_ledger (id, entry_type, amount, reference_type, reference_id)
        VALUES ($1, 'DEBIT', $2, 'APPLICATION_APPROVAL', $3)
      `,
      [randomUUID(), application.amountRequested, id],
    );
    await this.auditLogs.write(dto.approvedBy, "COMMUNITY_FUND_APPROVED", "COMMUNITY_FUND_APPLICATION", id, {
      amountRequested: application.amountRequested,
      note: dto.note ?? null,
    });
    return this.getApplication(id);
  }

  async getBalance() {
    const row = await this.postgres.one<{ balance: string }>(
      `
        SELECT COALESCE(SUM(CASE WHEN entry_type = 'CREDIT' THEN amount ELSE -amount END), 0) AS balance
        FROM community_fund_ledger
      `,
    );
    return { balance: Number(row?.balance ?? 0) };
  }

  async getLedger() {
    return this.postgres.many(
      `
        SELECT
          id,
          entry_type AS "entryType",
          amount,
          reference_type AS "referenceType",
          reference_id AS "referenceId",
          created_at AS "createdAt"
        FROM community_fund_ledger
        ORDER BY created_at DESC
      `,
    );
  }

  private getApplication(id: string) {
    return this.postgres.one<{ amountRequested: number } & Record<string, unknown>>(
      `
        SELECT
          id,
          patient_id AS "patientId",
          applicant_name AS "applicantName",
          amount_requested AS "amountRequested",
          reason,
          status,
          reviewed_by AS "reviewedBy",
          reviewed_at AS "reviewedAt",
          created_at AS "createdAt"
        FROM community_fund_applications
        WHERE id = $1
      `,
      [id],
    );
  }
}
