import { http } from "./http";
import type {
  AlertItem,
  AuditLogItem,
  AuthResponse,
  CommunityFundApplication,
  CommunityFundBalance,
  ConsentRecord,
  LedgerEntry,
  NotificationSettings,
  PatientDetail,
  PatientListItem,
  ReadingHistoryItem,
  Thresholds,
} from "../types/models";

export const clinicApi = {
  login(email: string, password: string) {
    return http<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  me() {
    return http<AuthResponse["user"]>("/auth/me");
  },
  getPatients() {
    return http<PatientListItem[]>("/patients");
  },
  getPatient(patientId: string) {
    return http<PatientDetail>(`/patients/${patientId}`);
  },
  getPatientReadings(patientId: string) {
    return http<ReadingHistoryItem[]>(`/patients/${patientId}/readings`);
  },
  getPatientAlerts(patientId: string) {
    return http<AlertItem[]>(`/patients/${patientId}/alerts`);
  },
  getThresholds(patientId: string) {
    return http<Thresholds>(`/thresholds/${patientId}`);
  },
  updateThresholds(patientId: string, updatedBy: string, thresholds: Omit<Thresholds, "patientId">) {
    return http<Thresholds>(`/thresholds/${patientId}`, {
      method: "PUT",
      body: JSON.stringify({ updatedBy, thresholds }),
    });
  },
  resolveAlert(alertId: string, resolvedBy: string, note?: string) {
    return http<AlertItem>(`/alerts/${alertId}/resolve`, {
      method: "PATCH",
      body: JSON.stringify({ resolvedBy, note }),
    });
  },
  getAuditLogs() {
    return http<AuditLogItem[]>("/audit-logs");
  },
  getNotificationSettings() {
    return http<NotificationSettings>("/settings/notifications");
  },
  getConsentRecords(patientId?: string) {
    const suffix = patientId ? `?patientId=${encodeURIComponent(patientId)}` : "";
    return http<ConsentRecord[]>(`/consent-records${suffix}`);
  },
  getFundApplications() {
    return http<CommunityFundApplication[]>("/community-fund/applications");
  },
  getFundBalance() {
    return http<CommunityFundBalance>("/community-fund/balance");
  },
  getFundLedger() {
    return http<LedgerEntry[]>("/community-fund/ledger");
  },
  approveFundApplication(id: string, approvedBy: string, note?: string) {
    return http<CommunityFundApplication>(`/community-fund/applications/${id}/approve`, {
      method: "PATCH",
      body: JSON.stringify({ approvedBy, note }),
    });
  },
};
