import { AlertRecord, DeviceReadingPayload } from "@silverguard/contracts";
import { randomUUID } from "crypto";

export type AlertThresholdRow = {
  patientId: string;
  systolicAmberHigh: number;
  systolicAmberLow: number;
  systolicRedHigh: number;
  systolicRedLow: number;
  spo2AmberLow: number;
  spo2RedLow: number;
  heartRateAmberHigh: number;
  heartRateAmberLow: number;
  heartRateRedHigh: number;
  heartRateRedLow: number;
  temperatureAmberHigh: number;
  temperatureAmberLow: number;
  temperatureRedHigh: number;
  temperatureRedLow: number;
};

export type CandidateAlert = AlertRecord & {
  ruleCode: string;
  reason: string;
};

export function evaluateReadingAlerts(
  payload: DeviceReadingPayload,
  threshold: AlertThresholdRow,
  recentReadings: DeviceReadingPayload[],
): CandidateAlert[] {
  const alerts: CandidateAlert[] = [];
  const vitals = payload.vitals;

  const systolicRed =
    vitals.bp_systolic > threshold.systolicRedHigh || vitals.bp_systolic < threshold.systolicRedLow;
  const systolicAmber =
    !systolicRed &&
    (vitals.bp_systolic > threshold.systolicAmberHigh || vitals.bp_systolic < threshold.systolicAmberLow);
  if (systolicRed || systolicAmber) {
    alerts.push(buildAlert(payload, "SYSTOLIC_OUT_OF_RANGE", systolicRed ? "RED" : "AMBER", "Systolic blood pressure outside threshold"));
  }

  const hasConsecutiveSpo2Red =
    recentReadings.length >= 2 &&
    recentReadings[0].vitals.spo2 < threshold.spo2RedLow &&
    recentReadings[1].vitals.spo2 < threshold.spo2RedLow;
  const spo2Red = hasConsecutiveSpo2Red;
  const spo2Amber = !spo2Red && vitals.spo2 < threshold.spo2AmberLow;
  if (spo2Red || spo2Amber) {
    alerts.push(
      buildAlert(
        payload,
        "SPO2_LOW",
        spo2Red ? "RED" : "AMBER",
        spo2Red ? "SpO2 below 92 on two consecutive readings" : "SpO2 below 94",
      ),
    );
  }

  const heartRateRed =
    vitals.heart_rate > threshold.heartRateRedHigh || vitals.heart_rate < threshold.heartRateRedLow;
  const heartRateAmber =
    !heartRateRed &&
    (vitals.heart_rate > threshold.heartRateAmberHigh || vitals.heart_rate < threshold.heartRateAmberLow);
  if (heartRateRed || heartRateAmber) {
    alerts.push(buildAlert(payload, "HEART_RATE_OUT_OF_RANGE", heartRateRed ? "RED" : "AMBER", "Heart rate outside threshold"));
  }

  const temperatureRed =
    vitals.temperature > threshold.temperatureRedHigh || vitals.temperature < threshold.temperatureRedLow;
  const temperatureAmber =
    !temperatureRed &&
    (vitals.temperature > threshold.temperatureAmberHigh || vitals.temperature < threshold.temperatureAmberLow);
  if (temperatureRed || temperatureAmber) {
    alerts.push(buildAlert(payload, "TEMPERATURE_OUT_OF_RANGE", temperatureRed ? "RED" : "AMBER", "Temperature outside threshold"));
  }

  if (vitals.fall_detected) {
    alerts.push(buildAlert(payload, "FALL_DETECTED", "RED", "Fall detected by bedside device"));
  }

  return alerts;
}

function buildAlert(
  payload: DeviceReadingPayload,
  ruleCode: string,
  severity: "AMBER" | "RED",
  reason: string,
): CandidateAlert {
  return {
    id: randomUUID(),
    patientId: payload.patient_id,
    readingId: payload.timestamp,
    severity,
    message: reason,
    status: "OPEN",
    createdAt: new Date().toISOString(),
    ruleCode,
    reason,
  };
}
