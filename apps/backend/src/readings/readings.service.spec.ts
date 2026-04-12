import { BadRequestException, NotFoundException } from "@nestjs/common";
import { AlertsService } from "../alerts/alerts.service";
import { InfluxService } from "../database/influx.service";
import { PostgresService } from "../database/postgres.service";
import { ReadingsService } from "./readings.service";

const payload = {
  device_id: "SG-00123",
  patient_id: "PT-00456",
  timestamp: "2026-04-10T08:32:00Z",
  reading_type: "VITALS" as const,
  vitals: {
    bp_systolic: 152,
    bp_diastolic: 82,
    spo2: 93,
    heart_rate: 116,
    temperature: 38.1,
    fall_detected: false,
  },
  signal_quality: "GOOD" as const,
  firmware_version: "1.2.3",
};

describe("ReadingsService", () => {
  function createService({
    patientExists = true,
    deviceExists = true,
    devicePatientId = "PT-00456",
    alerts = [{ id: "1" }],
  }: {
    patientExists?: boolean;
    deviceExists?: boolean;
    devicePatientId?: string;
    alerts?: Array<{ id: string }>;
  } = {}) {
    const postgres = {
      one: jest
        .fn()
        .mockResolvedValueOnce(patientExists ? { id: payload.patient_id } : null)
        .mockResolvedValueOnce(deviceExists ? { id: payload.device_id, patientId: devicePatientId } : null),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const influx = {
      writeVitals: jest.fn().mockResolvedValue(undefined),
    };
    const alertsService = {
      evaluateAndCreate: jest.fn().mockResolvedValue(alerts),
    };

    const service = new ReadingsService(
      postgres as unknown as PostgresService,
      influx as unknown as InfluxService,
      alertsService as unknown as AlertsService,
    );

    return { service, postgres, influx, alertsService };
  }

  it("rejects unknown patients", async () => {
    const { service } = createService({ patientExists: false });
    await expect(service.ingest(payload)).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects unknown devices", async () => {
    const { service } = createService({ deviceExists: false });
    await expect(service.ingest(payload)).rejects.toBeInstanceOf(NotFoundException);
  });

  it("rejects device and patient mismatches", async () => {
    const { service } = createService({ devicePatientId: "PT-99999" });
    await expect(service.ingest(payload)).rejects.toBeInstanceOf(BadRequestException);
  });

  it("stores latest snapshot and creates alerts during ingest", async () => {
    const { service, postgres, influx, alertsService } = createService({
      alerts: [{ id: "A1" }, { id: "A2" }],
    });

    const result = await service.ingest(payload);

    expect(influx.writeVitals).toHaveBeenCalledWith(payload);
    expect(postgres.query).toHaveBeenCalledTimes(2);
    expect(alertsService.evaluateAndCreate).toHaveBeenCalledWith(payload);
    expect(result).toEqual({
      status: "ok",
      patientId: "PT-00456",
      deviceId: "SG-00123",
      alertsCreated: 2,
    });
  });
});
