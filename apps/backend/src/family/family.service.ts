import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { AuthService } from "../auth/auth.service";
import { PostgresService } from "../database/postgres.service";
import { UsersService } from "../users/users.service";

@Injectable()
export class FamilyService {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
    private readonly postgres: PostgresService,
    private readonly auditLogs: AuditLogsService,
  ) {}

  async linkPatient(authorization: string | undefined, patientId: string, relationship?: string) {
    const currentUser = await this.authService.getCurrentUser(authorization);
    if (!currentUser || currentUser.role !== "FAMILY") {
      throw new UnauthorizedException("Family authentication required");
    }

    const patient = await this.postgres.one<{ id: string }>("SELECT id FROM patients WHERE id = $1", [patientId]);
    if (!patient) {
      throw new NotFoundException("Patient not found");
    }

    const linkedPatientIds = Array.from(new Set([...currentUser.linkedPatientIds, patientId]));
    await this.postgres.query(
      `
        UPDATE users
        SET linked_patient_ids = $2, updated_at = CURRENT_TIMESTAMP
        WHERE id = $1
      `,
      [currentUser.id, JSON.stringify(linkedPatientIds)],
    );

    await this.auditLogs.write(currentUser.id, "FAMILY_PATIENT_LINKED", "USER", currentUser.id, {
      patientId,
      relationship: relationship ?? null,
    });

    return this.usersService.getById(currentUser.id);
  }
}
