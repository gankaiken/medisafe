import { AuditLogsService } from "../audit-logs/audit-logs.service";
import { ThresholdsService } from "./thresholds.service";

describe("ThresholdsService", () => {
  it("updates thresholds and writes an audit log", async () => {
    const postgres = {
      query: jest.fn().mockResolvedValue(undefined),
      one: jest.fn().mockResolvedValue({
        patientId: "PT-00456",
        systolicAmberHigh: 140,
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
    const service = new ThresholdsService(postgres as never, auditLogs as never);

    const result = await service.update(
      "PT-00456",
      {
        systolicAmberHigh: 140,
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
      },
      "USR-ADMIN",
    );

    expect(postgres.query).toHaveBeenCalled();
    expect(auditLogs.write).toHaveBeenCalledWith(
      "USR-ADMIN",
      "THRESHOLD_UPDATED",
      "THRESHOLD",
      "PT-00456",
      expect.any(Object),
    );
    expect(result.systolicAmberHigh).toBe(140);
  });
});
