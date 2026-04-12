import { Injectable } from "@nestjs/common";
import { randomUUID } from "crypto";
import { DeviceReadingPayload } from "@silverguard/contracts";
import { PostgresService } from "./postgres.service";

@Injectable()
export class InfluxService {
  constructor(private readonly postgres: PostgresService) {}

  async writeVitals(payload: DeviceReadingPayload) {
    await this.postgres.query(
      `
        INSERT INTO patient_readings (
          id, patient_id, device_id, reading_timestamp, reading_type,
          bp_systolic, bp_diastolic, spo2, heart_rate, temperature, fall_detected,
          signal_quality, firmware_version
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      `,
      [
        randomUUID(),
        payload.patient_id,
        payload.device_id,
        payload.timestamp,
        payload.reading_type,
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
  }

  async queryPatientReadings(patientId: string, range = "-30d", limit?: number) {
    const rows = await this.postgres.many<{
      timestamp: string;
      deviceId: string;
      patientId: string;
      readingType: string;
      signalQuality: string;
      firmwareVersion: string;
      bpSystolic: number;
      bpDiastolic: number;
      spo2: number;
      heartRate: number;
      temperature: number;
      fallDetected: number | boolean;
    }>(
      `
        SELECT
          reading_timestamp AS "timestamp",
          device_id AS "deviceId",
          patient_id AS "patientId",
          reading_type AS "readingType",
          signal_quality AS "signalQuality",
          firmware_version AS "firmwareVersion",
          bp_systolic AS "bpSystolic",
          bp_diastolic AS "bpDiastolic",
          spo2,
          heart_rate AS "heartRate",
          temperature,
          fall_detected AS "fallDetected"
        FROM patient_readings
        WHERE patient_id = $1
        ORDER BY reading_timestamp DESC
      `,
      [patientId],
    );

    const cutoff = this.resolveCutoff(range);
    const filtered = rows.filter((row) => {
      if (!cutoff) {
        return true;
      }
      const value = Date.parse(row.timestamp);
      return !Number.isNaN(value) && value >= cutoff;
    });

    const limited = typeof limit === "number" ? filtered.slice(0, limit) : filtered;
    return limited.map((row) => ({
      timestamp: row.timestamp,
      vitals: {
        bp_systolic: Number(row.bpSystolic),
        bp_diastolic: Number(row.bpDiastolic),
        spo2: Number(row.spo2),
        heart_rate: Number(row.heartRate),
        temperature: Number(row.temperature),
        fall_detected: row.fallDetected === true || row.fallDetected === 1,
      },
      device_id: row.deviceId,
      patient_id: row.patientId,
      reading_type: row.readingType,
      signal_quality: row.signalQuality,
      firmware_version: row.firmwareVersion,
    }));
  }

  private resolveCutoff(range: string) {
    const match = /^-(\d+)d$/.exec(range);
    if (!match) {
      return null;
    }

    const days = Number(match[1]);
    return Date.now() - days * 24 * 60 * 60 * 1000;
  }
}
