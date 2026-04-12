import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DeviceReadingPayload } from "@silverguard/contracts";
import { AlertsService } from "../alerts/alerts.service";
import { InfluxService } from "../database/influx.service";
import { PostgresService } from "../database/postgres.service";

@Injectable()
export class ReadingsService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly influx: InfluxService,
    private readonly alertsService: AlertsService,
  ) {}

  async ingest(payload: DeviceReadingPayload) {
    const patient = await this.postgres.one<{ id: string }>("SELECT id FROM patients WHERE id = $1", [
      payload.patient_id,
    ]);
    if (!patient) {
      throw new NotFoundException("Patient not found");
    }

    const device = await this.postgres.one<{ id: string; patientId: string }>(
      `SELECT id, patient_id AS "patientId" FROM devices WHERE id = $1`,
      [payload.device_id],
    );

    if (!device) {
      throw new NotFoundException("Device not found");
    }

    if (device.patientId !== payload.patient_id) {
      throw new BadRequestException("Device is not linked to the supplied patient");
    }

    await this.influx.writeVitals(payload);

    await this.postgres.query(
      `
        INSERT INTO patient_latest_readings (
          patient_id, device_id, reading_timestamp, bp_systolic, bp_diastolic, spo2, heart_rate,
          temperature, fall_detected, signal_quality, firmware_version
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        ON CONFLICT (patient_id) DO UPDATE SET
          device_id = EXCLUDED.device_id,
          reading_timestamp = EXCLUDED.reading_timestamp,
          bp_systolic = EXCLUDED.bp_systolic,
          bp_diastolic = EXCLUDED.bp_diastolic,
          spo2 = EXCLUDED.spo2,
          heart_rate = EXCLUDED.heart_rate,
          temperature = EXCLUDED.temperature,
          fall_detected = EXCLUDED.fall_detected,
          signal_quality = EXCLUDED.signal_quality,
          firmware_version = EXCLUDED.firmware_version,
          updated_at = NOW()
      `,
      [
        payload.patient_id,
        payload.device_id,
        payload.timestamp,
        payload.vitals.bp_systolic,
        payload.vitals.bp_diastolic,
        payload.vitals.spo2,
        payload.vitals.heart_rate,
        payload.vitals.temperature,
        payload.vitals.fall_detected,
        payload.signal_quality,
        payload.firmware_version,
      ],
    );

    await this.postgres.query(
      `
        UPDATE devices
        SET firmware_version = $2, signal_quality = $3, status = 'ONLINE', last_seen_at = $4, updated_at = NOW()
        WHERE id = $1
      `,
      [payload.device_id, payload.firmware_version, payload.signal_quality, payload.timestamp],
    );

    const createdAlerts = await this.alertsService.evaluateAndCreate(payload);
    return {
      status: "ok",
      patientId: payload.patient_id,
      deviceId: payload.device_id,
      alertsCreated: createdAlerts.length,
    };
  }
}
