import { ThresholdRecord } from "@silverguard/contracts";

export const DEFAULT_THRESHOLDS: ThresholdRecord = {
  patientId: "DEFAULT",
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
