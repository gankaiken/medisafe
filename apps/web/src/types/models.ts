export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  linkedPatientIds: string[];
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: SessionUser;
};

export type NotificationSettings = {
  pushEnabled: boolean;
  smsEnabled: boolean;
  emailEnabled: boolean;
};

export type PatientListItem = {
  id: string;
  fullName: string;
  age: number;
  gender: "MALE" | "FEMALE";
  city: string;
  consentStatus: string;
  deviceId: string;
};

export type LatestReadingSnapshot = {
  patientId: string;
  deviceId: string;
  timestamp: string;
  bpSystolic: number;
  bpDiastolic: number;
  spo2: number;
  heartRate: number;
  temperature: number;
  fallDetected: boolean;
  signalQuality: string;
  firmwareVersion: string;
};

export type DeviceSummary = {
  id: string;
  patientId: string;
  label: string;
  firmwareVersion: string;
  signalQuality: string;
  status: string;
  lastSeenAt?: string | null;
};

export type Thresholds = {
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

export type PatientDetail = {
  id: string;
  fullName: string;
  age: number;
  gender: "MALE" | "FEMALE";
  city: string;
  consentStatus: string;
  device: DeviceSummary | null;
  latestReading: LatestReadingSnapshot | null;
};

export type AlertItem = {
  id: string;
  patientId: string;
  deviceId?: string;
  readingTimestamp?: string;
  ruleCode: string;
  severity: "AMBER" | "RED";
  message: string;
  status: "OPEN" | "RESOLVED";
  createdAt: string;
  resolvedAt?: string | null;
  resolvedBy?: string | null;
  resolutionNote?: string | null;
};

export type ReadingHistoryItem = {
  timestamp: string;
  device_id: string;
  patient_id: string;
  reading_type: string;
  signal_quality: string;
  firmware_version: string;
  vitals: {
    bp_systolic: number;
    bp_diastolic: number;
    spo2: number;
    heart_rate: number;
    temperature: number;
    fall_detected: boolean;
  };
};

export type AuditLogItem = {
  id: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type ConsentRecord = {
  id: string;
  patientId: string;
  grantedByName: string;
  relationship: string;
  scope: string;
  status: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CommunityFundApplication = {
  id: string;
  patientId: string;
  applicantName: string;
  amountRequested: number;
  reason: string;
  status: "PENDING" | "APPROVED";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
};

export type CommunityFundBalance = {
  balance: number;
};

export type LedgerEntry = {
  id: string;
  entryType: "CREDIT" | "DEBIT";
  amount: number;
  referenceType: string;
  referenceId: string;
  createdAt: string;
};

export type PatientListRow = PatientListItem & {
  deviceStatus: string;
  deviceLastSeenAt?: string | null;
  latestReadingTime: string | null;
  activeAlertSeverity: "AMBER" | "RED" | null;
  triageLevel: "CRITICAL" | "WARNING" | "STABLE";
  trend: "WORSENING" | "IMPROVING" | "STABLE";
  riskChangeLabel: string;
};
