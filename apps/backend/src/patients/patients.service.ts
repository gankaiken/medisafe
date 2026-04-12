import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { randomUUID } from "crypto";
import { CurrentUser } from "../auth/auth.types";
import { InfluxService } from "../database/influx.service";
import { PostgresService } from "../database/postgres.service";
import { CreatePatientDto } from "./dto";

type PatientRow = {
  id: string;
  fullName: string;
  age: number;
  gender: "MALE" | "FEMALE";
  city: string;
  consentStatus: string;
};

@Injectable()
export class PatientsService {
  constructor(
    private readonly postgres: PostgresService,
    private readonly influx: InfluxService,
  ) {}

  async create(dto: CreatePatientDto) {
    const patientId = `PT-${randomUUID().slice(0, 5).toUpperCase()}`;
    await this.postgres.query(
      `
        INSERT INTO patients (id, full_name, age, gender, city, consent_status)
        VALUES ($1, $2, $3, $4, $5, 'ACTIVE')
      `,
      [patientId, dto.fullName, dto.age, dto.gender, dto.city],
    );

    await this.postgres.query(
      `
        INSERT INTO devices (id, patient_id, label, firmware_version, signal_quality, status)
        VALUES ($1, $2, $3, '1.0.0', 'GOOD', 'OFFLINE')
      `,
      [dto.deviceId, patientId, `Bedside Hub ${dto.deviceId}`],
    );

    await this.postgres.query(
      `
        INSERT INTO thresholds (
          patient_id,
          systolic_amber_high, systolic_amber_low, systolic_red_high, systolic_red_low,
          spo2_amber_low, spo2_red_low,
          heart_rate_amber_high, heart_rate_amber_low, heart_rate_red_high, heart_rate_red_low,
          temperature_amber_high, temperature_amber_low, temperature_red_high, temperature_red_low
        )
        VALUES ($1, 150, 95, 180, 80, 94, 92, 100, 55, 120, 45, 37.5, 36.0, 38.5, 35.0)
      `,
      [patientId],
    );

    return this.getOne(patientId);
  }

  async getAll(currentUser?: CurrentUser | null) {
    const rows = await this.postgres.many(
      `
        SELECT
          p.id,
          p.full_name AS "fullName",
          p.age,
          p.gender,
          p.city,
          p.consent_status AS "consentStatus",
          d.id AS "deviceId"
        FROM patients p
        JOIN devices d ON d.patient_id = p.id
        ORDER BY p.created_at ASC
      `,
    );

    if (currentUser?.role === "FAMILY") {
      return rows.filter((row) => currentUser.linkedPatientIds.includes(String(row.id)));
    }

    return rows;
  }

  async getOne(patientId: string, currentUser?: CurrentUser | null) {
    this.assertPatientAccess(patientId, currentUser);
    const patient = await this.postgres.one<PatientRow>(
      `
        SELECT
          p.id,
          p.full_name AS "fullName",
          p.age,
          p.gender,
          p.city,
          p.consent_status AS "consentStatus"
        FROM patients p
        WHERE p.id = $1
      `,
      [patientId],
    );

    if (!patient) {
      throw new NotFoundException("Patient not found");
    }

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
        WHERE patient_id = $1
      `,
      [patientId],
    );

    const latestReading = await this.postgres.one(
      `
        SELECT
          patient_id AS "patientId",
          device_id AS "deviceId",
          reading_timestamp AS "timestamp",
          bp_systolic AS "bpSystolic",
          bp_diastolic AS "bpDiastolic",
          spo2,
          heart_rate AS "heartRate",
          temperature,
          fall_detected AS "fallDetected",
          signal_quality AS "signalQuality",
          firmware_version AS "firmwareVersion"
        FROM patient_latest_readings
        WHERE patient_id = $1
      `,
      [patientId],
    );

    return {
      ...patient,
      device,
      latestReading: latestReading
        ? {
            ...latestReading,
            fallDetected: latestReading.fallDetected === 1 || latestReading.fallDetected === true,
          }
        : null,
    };
  }

  getLatestReading(patientId: string, currentUser?: CurrentUser | null) {
    this.assertPatientAccess(patientId, currentUser);
    return this.postgres.one(
      `
        SELECT
          patient_id AS "patientId",
          device_id AS "deviceId",
          reading_timestamp AS "timestamp",
          bp_systolic AS "bpSystolic",
          bp_diastolic AS "bpDiastolic",
          spo2,
          heart_rate AS "heartRate",
          temperature,
          fall_detected AS "fallDetected",
          signal_quality AS "signalQuality",
          firmware_version AS "firmwareVersion"
        FROM patient_latest_readings
        WHERE patient_id = $1
      `,
      [patientId],
    );
  }

  getAlerts(patientId: string, currentUser?: CurrentUser | null) {
    this.assertPatientAccess(patientId, currentUser);
    return this.postgres.many(
      `
        SELECT
          id,
          patient_id AS "patientId",
          device_id AS "deviceId",
          reading_timestamp AS "readingTimestamp",
          rule_code AS "ruleCode",
          severity,
          message,
          status,
          created_at AS "createdAt",
          resolved_at AS "resolvedAt",
          resolved_by AS "resolvedBy",
          resolution_note AS "resolutionNote"
        FROM alerts
        WHERE patient_id = $1
        ORDER BY created_at DESC
      `,
      [patientId],
    );
  }

  getReadings(patientId: string, currentUser?: CurrentUser | null) {
    this.assertPatientAccess(patientId, currentUser);
    return this.influx.queryPatientReadings(patientId);
  }

  private assertPatientAccess(patientId: string, currentUser?: CurrentUser | null) {
    if (currentUser?.role === "FAMILY" && !currentUser.linkedPatientIds.includes(patientId)) {
      throw new ForbiddenException("Patient is not linked to this family account");
    }
  }
}
