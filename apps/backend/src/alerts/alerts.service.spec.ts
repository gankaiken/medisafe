import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { InfluxService } from "../database/influx.service";
import { PostgresService } from "../database/postgres.service";
import { ThresholdsService } from "../thresholds/thresholds.service";
import { AlertQueueService } from "./alert-queue.service";
import { AlertsService } from "./alerts.service";

describe("AlertsService", () => {
  it("creates persisted alerts from the ingest path", async () => {
    const postgres = {
      one: jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const influx = {
      queryPatientReadings: jest.fn().mockResolvedValue([
        {
          device_id: "SG-00123",
          patient_id: "PT-00456",
          timestamp: "2026-04-10T08:32:00Z",
          reading_type: "VITALS",
          vitals: {
            bp_systolic: 152,
            bp_diastolic: 82,
            spo2: 93,
            heart_rate: 116,
            temperature: 38.1,
            fall_detected: false,
          },
          signal_quality: "GOOD",
          firmware_version: "1.2.3",
        },
      ]),
    };
    const queue = new AlertQueueService();
    const thresholds = {
      getByPatientId: jest.fn().mockResolvedValue({
        patientId: "PT-00456",
        systolicAmberHigh: 150,
        systolicAmberLow: 95,
        systolicRedHigh: 180,
        systolicRedLow: 80,
        spo2AmberLow: 94,
        spo2RedLow: 92,
        heartRateAmberHigh: 100,
        heartRateAmberLow: 55,
        heartRateRedHigh: 120,
        heartRateRedLow: 45,
        temperatureAmberHigh: 37.5,
        temperatureAmberLow: 36.0,
        temperatureRedHigh: 38.5,
        temperatureRedLow: 35.0,
      }),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };
    const service = new AlertsService(
      postgres as unknown as PostgresService,
      influx as unknown as InfluxService,
      thresholds as unknown as ThresholdsService,
      auditLogs as unknown as AuditLogsService,
      queue,
    );

    const created = await service.evaluateAndCreate({
      device_id: "SG-00123",
      patient_id: "PT-00456",
      timestamp: "2026-04-10T08:32:00Z",
      reading_type: "VITALS",
      vitals: {
        bp_systolic: 152,
        bp_diastolic: 82,
        spo2: 93,
        heart_rate: 116,
        temperature: 38.1,
        fall_detected: false,
      },
      signal_quality: "GOOD",
      firmware_version: "1.2.3",
    });

    expect(created.map((alert) => [alert.severity, alert.message])).toEqual(
      expect.arrayContaining([
        ["AMBER", "Systolic blood pressure outside threshold"],
        ["AMBER", "SpO2 below 94"],
        ["AMBER", "Heart rate outside threshold"],
        ["AMBER", "Temperature outside threshold"],
      ]),
    );
    expect(postgres.query).toHaveBeenCalledTimes(4);
    expect(service.getQueuePreview()).toHaveLength(4);
  });

  it("resolves alerts and writes an audit log", async () => {
    const postgres = {
      one: jest
        .fn()
        .mockResolvedValueOnce({ id: "ALERT-1", patientId: "PT-00456", status: "OPEN" })
        .mockResolvedValueOnce({
          id: "ALERT-1",
          patientId: "PT-00456",
          status: "RESOLVED",
          resolvedBy: "USR-ADMIN",
          resolutionNote: "Reviewed by clinic",
        }),
      query: jest.fn().mockResolvedValue(undefined),
    };
    const influx = {
      queryPatientReadings: jest.fn(),
    };
    const thresholds = {
      getByPatientId: jest.fn(),
    };
    const auditLogs = {
      write: jest.fn().mockResolvedValue(undefined),
    };
    const service = new AlertsService(
      postgres as never,
      influx as never,
      thresholds as never,
      auditLogs as never,
      new AlertQueueService(),
    );

    const result = await service.resolve("ALERT-1", "USR-ADMIN", "Reviewed by clinic");

    expect(postgres.query).toHaveBeenCalled();
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-ADMIN",
      "ALERT_RESOLVED",
      "ALERT",
      "ALERT-1",
      expect.objectContaining({ patientId: "PT-00456" }),
    );
    expect(result?.status).toBe("RESOLVED");
  });
});
