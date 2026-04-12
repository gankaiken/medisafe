export type Role = "FAMILY" | "CLINICIAN" | "ADMIN";

export type ReadingType = "VITALS";
export type SignalQuality = "GOOD" | "FAIR" | "POOR";
export type AlertSeverity = "AMBER" | "RED";
export type AlertStatus = "OPEN" | "RESOLVED";

export interface VitalsPayload {
  bp_systolic: number;
  bp_diastolic: number;
  spo2: number;
  heart_rate: number;
  temperature: number;
  fall_detected: boolean;
}

export interface DeviceReadingPayload {
  device_id: string;
  patient_id: string;
  timestamp: string;
  reading_type: ReadingType;
  vitals: VitalsPayload;
  signal_quality: SignalQuality;
  firmware_version: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: Role;
  linkedPatientIds: string[];
}

export interface PatientRecord {
  id: string;
  fullName: string;
  age: number;
  gender: "MALE" | "FEMALE";
  city: string;
  deviceId: string;
  consentStatus: "ACTIVE" | "REVOKED";
}

export interface ThresholdRecord {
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
}

export interface ReadingRecord extends DeviceReadingPayload {
  id: string;
}

export interface LatestReadingSnapshot {
  patientId: string;
  deviceId: string;
  timestamp: string;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
  heartRate: number;
  temperature: number;
  fallDetected: boolean;
  signalQuality: SignalQuality;
  firmwareVersion: string;
}

export interface AlertRecord {
  id: string;
  patientId: string;
  readingId: string;
  severity: AlertSeverity;
  message: string;
  status: AlertStatus;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface CommunityFundApplication {
  id: string;
  patientId: string;
  applicantName: string;
  amountRequested: number;
  reason: string;
  status: "PENDING" | "APPROVED";
}
