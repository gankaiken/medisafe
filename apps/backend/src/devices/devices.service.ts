import { Injectable, NotFoundException } from "@nestjs/common";
import { PostgresService } from "../database/postgres.service";

@Injectable()
export class DevicesService {
  constructor(private readonly postgres: PostgresService) {}

  async getOne(deviceId: string) {
    const device = await this.postgres.one(
      `
        SELECT
          id,
          patient_id AS "patientId",
          label,
          firmware_version AS "firmwareVersion",
          signal_quality AS "signalQuality",
          status,
          last_seen_at AS "lastSeenAt"
        FROM devices
        WHERE id = $1
      `,
      [deviceId],
    );

    if (!device) {
      throw new NotFoundException("Device not found");
    }
    return device;
  }
}
