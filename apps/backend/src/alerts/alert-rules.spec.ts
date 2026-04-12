import { DeviceReadingPayload } from "@silverguard/contracts";
import { AlertThresholdRow, evaluateReadingAlerts } from "./alert-rules";

const threshold: AlertThresholdRow = {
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
};

function reading(overrides: Partial<DeviceReadingPayload["vitals"]> = {}): DeviceReadingPayload {
  return {
    device_id: "SG-00123",
    patient_id: "PT-00456",
    timestamp: "2026-04-10T08:32:00Z",
    reading_type: "VITALS",
    vitals: {
      bp_systolic: 128,
      bp_diastolic: 82,
      spo2: 97,
      heart_rate: 72,
      temperature: 36.8,
      fall_detected: false,
      ...overrides,
    },
    signal_quality: "GOOD",
    firmware_version: "1.2.3",
  };
}

describe("evaluateReadingAlerts", () => {
  it("creates no systolic alert at 148", () => {
    const current = reading({ bp_systolic: 148 });
    const alerts = evaluateReadingAlerts(current, threshold, [current]);
    expect(alerts.find((alert) => alert.ruleCode === "SYSTOLIC_OUT_OF_RANGE")).toBeUndefined();
  });

  it("creates AMBER heart rate alert at 116", () => {
    const current = reading({ heart_rate: 116 });
    const alerts = evaluateReadingAlerts(current, threshold, [current]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "HEART_RATE_OUT_OF_RANGE",
          severity: "AMBER",
        }),
      ]),
    );
  });

  it("creates AMBER temperature alert at 38.1", () => {
    const current = reading({ temperature: 38.1 });
    const alerts = evaluateReadingAlerts(current, threshold, [current]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "TEMPERATURE_OUT_OF_RANGE",
          severity: "AMBER",
        }),
      ]),
    );
  });

  it("creates RED fall alert immediately", () => {
    const current = reading({ fall_detected: true });
    const alerts = evaluateReadingAlerts(current, threshold, [current]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "FALL_DETECTED",
          severity: "RED",
        }),
      ]),
    );
  });

  it("creates RED SpO2 alert only on two consecutive readings below 92", () => {
    const previous = reading({ spo2: 91 });
    const current = reading({ spo2: 91 });
    const alerts = evaluateReadingAlerts(current, threshold, [current, previous]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "SPO2_LOW",
          severity: "RED",
        }),
      ]),
    );
  });

  it("creates AMBER SpO2 alert for a single reading below 94", () => {
    const current = reading({ spo2: 93 });
    const alerts = evaluateReadingAlerts(current, threshold, [current]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "SPO2_LOW",
          severity: "AMBER",
        }),
      ]),
    );
  });

  it("reflects updated thresholds on later alert evaluation", () => {
    const updatedThreshold = {
      ...threshold,
      systolicAmberHigh: 140,
    };
    const current = reading({ bp_systolic: 145 });
    const alerts = evaluateReadingAlerts(current, updatedThreshold, [current]);
    expect(alerts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleCode: "SYSTOLIC_OUT_OF_RANGE",
          severity: "AMBER",
        }),
      ]),
    );
  });
});
