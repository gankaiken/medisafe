import { FormEvent, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { MetricCard } from "../components/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import { getDemoScenarioState, subscribeToDemoScenario } from "../demo/demoScenario";
import type {
  AlertItem,
  ConsentRecord,
  PatientDetail,
  ReadingHistoryItem,
  Thresholds,
} from "../types/models";

type DemoTriageLevel = "CRITICAL" | "WARNING" | "STABLE";

type PageState = {
  patient: PatientDetail | null;
  alerts: AlertItem[];
  thresholds: Thresholds | null;
  readings: ReadingHistoryItem[];
  consentRecords: ConsentRecord[];
};

const DEMO_PATIENT_ID = "PT-00100";

const DEMO_TRIAGE_BY_PATIENT_ID: Record<string, DemoTriageLevel> = {
  "PT-00100": "STABLE",
  "PT-00200": "WARNING",
  "PT-00300": "CRITICAL",
};

export function PatientDetailPage() {
  const { patientId = "" } = useParams();
  const [state, setState] = useState<PageState>({
    patient: null,
    alerts: [],
    thresholds: null,
    readings: [],
    consentRecords: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [demoScenario, setDemoScenario] = useState(getDemoScenarioState());

  async function loadPatient() {
    setLoading(true);
    setError(null);
    try {
      const [patient, alerts, thresholds, readings, consentRecords] = await Promise.all([
        clinicApi.getPatient(patientId),
        clinicApi.getPatientAlerts(patientId),
        clinicApi.getThresholds(patientId),
        clinicApi.getPatientReadings(patientId),
        clinicApi.getConsentRecords(patientId),
      ]);
      setState({ patient, alerts, thresholds, readings, consentRecords });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load patient details");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (patientId) {
      void loadPatient();
    }
  }, [patientId]);

  useEffect(() => subscribeToDemoScenario(() => setDemoScenario(getDemoScenarioState())), []);

  async function handleResolve(alertId: string) {
    setSaving(true);
    try {
      await clinicApi.resolveAlert(alertId, "Clinic Dashboard User", "Resolved from clinic dashboard");
      await loadPatient();
    } finally {
      setSaving(false);
    }
  }

  async function handleThresholdSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!state.thresholds) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    setSaving(true);
    try {
      await clinicApi.updateThresholds(patientId, "USR-ADMIN", {
        systolicAmberHigh: Number(formData.get("systolicAmberHigh")),
        systolicAmberLow: Number(formData.get("systolicAmberLow")),
        systolicRedHigh: Number(formData.get("systolicRedHigh")),
        systolicRedLow: Number(formData.get("systolicRedLow")),
        spo2AmberLow: Number(formData.get("spo2AmberLow")),
        spo2RedLow: Number(formData.get("spo2RedLow")),
        heartRateAmberHigh: Number(formData.get("heartRateAmberHigh")),
        heartRateAmberLow: Number(formData.get("heartRateAmberLow")),
        heartRateRedHigh: Number(formData.get("heartRateRedHigh")),
        heartRateRedLow: Number(formData.get("heartRateRedLow")),
        temperatureAmberHigh: Number(formData.get("temperatureAmberHigh")),
        temperatureAmberLow: Number(formData.get("temperatureAmberLow")),
        temperatureRedHigh: Number(formData.get("temperatureRedHigh")),
        temperatureRedLow: Number(formData.get("temperatureRedLow")),
      });
      await loadPatient();
    } finally {
      setSaving(false);
    }
  }

  const isDemoEmergency = demoScenario.active && patientId === DEMO_PATIENT_ID;
  const effectivePatient = useMemo(
    () => getEffectivePatient(state.patient, isDemoEmergency, demoScenario.triggeredAt),
    [state.patient, isDemoEmergency, demoScenario.triggeredAt],
  );
  const effectiveAlerts = useMemo(
    () => getEffectiveAlerts(state.alerts, patientId, isDemoEmergency, demoScenario.triggeredAt),
    [state.alerts, patientId, isDemoEmergency, demoScenario.triggeredAt],
  );
  const effectiveReadings = useMemo(
    () => getEffectiveReadings(state.readings, patientId, isDemoEmergency, demoScenario.triggeredAt),
    [state.readings, patientId, isDemoEmergency, demoScenario.triggeredAt],
  );
  const effectiveTriage = getDemoTriageLevel(patientId, isDemoEmergency);
  const vitalSignals = useMemo(() => getVitalSignals(effectiveReadings, isDemoEmergency), [effectiveReadings, isDemoEmergency]);
  const careTimeline = useMemo(
    () => buildCareTimeline(effectivePatient, effectiveAlerts, effectiveReadings, isDemoEmergency, demoScenario.triggeredAt),
    [effectivePatient, effectiveAlerts, effectiveReadings, isDemoEmergency, demoScenario.triggeredAt],
  );

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patient Detail</p>
          <h1>{effectivePatient?.fullName ?? "Patient"}</h1>
          {effectivePatient ? (
            <p className={`detail-status-line detail-status-${effectiveTriage.toLowerCase()}`}>
              {getRiskBanner(effectiveTriage)}
            </p>
          ) : null}
        </div>
        <RefreshButton onClick={loadPatient} />
      </header>

      {loading ? <LoadingState label="Loading patient detail..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !error && !effectivePatient ? <EmptyState message="Patient not found." /> : null}

      {!loading && !error && effectivePatient ? (
        <div className="detail-grid">
          <article className="panel">
            <h2>Latest reading snapshot</h2>
            {effectivePatient.latestReading ? (
              <div className="metric-grid">
                <MetricCard
                  label="Blood Pressure"
                  value={`${effectivePatient.latestReading.bpSystolic}/${effectivePatient.latestReading.bpDiastolic}`}
                />
                <MetricCard label="SpO2" value={`${effectivePatient.latestReading.spo2}%`} />
                <MetricCard label="Heart Rate" value={`${effectivePatient.latestReading.heartRate} bpm`} />
                <MetricCard label="Temperature" value={`${effectivePatient.latestReading.temperature} °C`} />
              </div>
            ) : (
              <EmptyState message="No recent vitals yet. The next device sync will appear here." />
            )}
          </article>

          <article className="panel">
            <h2>System Confidence</h2>
            <dl className="detail-list">
              <div>
                <dt>Status</dt>
                <dd>{getDeviceDetailStatus(effectivePatient)}</dd>
              </div>
              <div>
                <dt>Signal</dt>
                <dd>{effectivePatient.device?.signalQuality ?? "N/A"}</dd>
              </div>
              <div>
                <dt>Family App</dt>
                <dd>Family notified via mobile app</dd>
              </div>
              <div>
                <dt>Last Seen</dt>
                <dd>{effectivePatient.device?.lastSeenAt ? formatDate(effectivePatient.device.lastSeenAt) : "N/A"}</dd>
              </div>
            </dl>
          </article>

          <article className="panel wide clinical-summary">
            <h2>Clinical Insight Summary</h2>
            <p>{getClinicalInsightSummary(effectiveReadings, isDemoEmergency)}</p>
          </article>

          <article className="panel">
            <h2>Vital Signals</h2>
            <div className="signal-list">
              {vitalSignals.map((signal) => (
                <div className="signal-row" key={signal.label}>
                  <strong>{signal.label}</strong>
                  <span>{signal.spark}</span>
                  <small>{signal.summary}</small>
                </div>
              ))}
            </div>
          </article>

          <article className="panel">
            <h2>Care Timeline</h2>
            <div className="care-timeline">
              {careTimeline.map((entry) => (
                <div className="care-event" key={`${entry.time}-${entry.label}`}>
                  <strong>{entry.time}</strong>
                  <span>{entry.label}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="panel wide">
            <h2>Alerts</h2>
            {effectiveAlerts.length === 0 ? (
              <EmptyState message={getEmptyAlertMessage(patientId, isDemoEmergency)} />
            ) : (
              <div className="list-stack">
                {effectiveAlerts.map((alert, index) => (
                  <div className={`alert-item ${getAlertClass(alert.severity)}`} key={alert.id}>
                    <div>
                      <strong>
                        {index === 0
                          ? "Latest Alert"
                          : alert.severity === "RED"
                            ? "Immediate attention required"
                            : "Early signs detected"}
                      </strong>
                      <p>{alert.message}</p>
                      {index === 0 ? (
                        <div className="system-flow">
                          <span>System Action:</span>
                          <ul>
                            <li>Reading received</li>
                            <li>Status evaluated</li>
                            <li>Alert triggered</li>
                            <li>Family notified</li>
                            <li>Clinic notified</li>
                          </ul>
                        </div>
                      ) : null}
                      <small>{formatDate(alert.createdAt)}</small>
                    </div>
                    <div className="row-actions">
                      <span>{alert.status}</span>
                      {alert.status === "OPEN" ? (
                        <button type="button" onClick={() => void handleResolve(alert.id)} disabled={saving}>
                          Resolve
                        </button>
                      ) : (
                        <small>{alert.resolutionNote ?? "Resolved"}</small>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="panel wide">
            <h2>Threshold management</h2>
            <p className="panel-context">
              These thresholds determine when alerts are triggered automatically. Adjust carefully based on patient
              condition.
            </p>
            {state.thresholds ? (
              <form className="threshold-stack" onSubmit={handleThresholdSave}>
                <fieldset>
                  <legend>Blood Pressure (Systolic)</legend>
                  <div className="threshold-grid">
                    <label>Warning High (Amber) <input name="systolicAmberHigh" defaultValue={state.thresholds.systolicAmberHigh} /></label>
                    <label>Warning Low (Amber) <input name="systolicAmberLow" defaultValue={state.thresholds.systolicAmberLow} /></label>
                    <label>Critical High (Red) <input name="systolicRedHigh" defaultValue={state.thresholds.systolicRedHigh} /></label>
                    <label>Critical Low (Red) <input name="systolicRedLow" defaultValue={state.thresholds.systolicRedLow} /></label>
                  </div>
                </fieldset>

                <fieldset>
                  <legend>SpO2 (%)</legend>
                  <div className="threshold-grid">
                    <label>Warning Low (Amber) <input name="spo2AmberLow" defaultValue={state.thresholds.spo2AmberLow} /></label>
                    <label>Critical Low (Red) <input name="spo2RedLow" defaultValue={state.thresholds.spo2RedLow} /></label>
                  </div>
                </fieldset>

                <fieldset>
                  <legend>Heart Rate (BPM)</legend>
                  <div className="threshold-grid">
                    <label>Warning High (Amber) <input name="heartRateAmberHigh" defaultValue={state.thresholds.heartRateAmberHigh} /></label>
                    <label>Warning Low (Amber) <input name="heartRateAmberLow" defaultValue={state.thresholds.heartRateAmberLow} /></label>
                    <label>Critical High (Red) <input name="heartRateRedHigh" defaultValue={state.thresholds.heartRateRedHigh} /></label>
                    <label>Critical Low (Red) <input name="heartRateRedLow" defaultValue={state.thresholds.heartRateRedLow} /></label>
                  </div>
                </fieldset>

                <fieldset>
                  <legend>Body Temperature (°C)</legend>
                  <div className="threshold-grid">
                    <label>Warning High (Amber) <input name="temperatureAmberHigh" defaultValue={state.thresholds.temperatureAmberHigh} /></label>
                    <label>Warning Low (Amber) <input name="temperatureAmberLow" defaultValue={state.thresholds.temperatureAmberLow} /></label>
                    <label>Critical High (Red) <input name="temperatureRedHigh" defaultValue={state.thresholds.temperatureRedHigh} /></label>
                    <label>Critical Low (Red) <input name="temperatureRedLow" defaultValue={state.thresholds.temperatureRedLow} /></label>
                  </div>
                </fieldset>

                <div className="wide-actions" style={{ marginTop: "1rem" }}>
                  <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save thresholds"}
                  </button>
                </div>
              </form>
            ) : (
              <EmptyState message="Thresholds unavailable." />
            )}
          </article>

          <article className="panel">
            <h2>Consent records</h2>
            {state.consentRecords.length === 0 ? (
              <EmptyState message="No consent records found." />
            ) : (
              <div className="list-stack">
                {state.consentRecords.map((record) => (
                  <div className="item-row" key={record.id}>
                    <div>
                      <strong>{record.status}</strong>
                      <p>{record.scope}</p>
                      <small>
                        {record.grantedByName} | {record.relationship}
                      </small>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="panel">
            <h2>Recent readings</h2>
            {effectiveReadings.length === 0 ? (
              <EmptyState message="Monitoring is active. Readings will appear here as soon as the next device sync completes." />
            ) : (
              <div className="list-stack">
                {effectiveReadings.slice(0, 8).map((reading) => (
                  <div className="item-row" key={`${reading.timestamp}-${reading.device_id}`}>
                    <div>
                      <strong>{formatDate(reading.timestamp)}</strong>
                      <p>
                        BP {reading.vitals.bp_systolic}/{reading.vitals.bp_diastolic} | SpO2 {reading.vitals.spo2}% | HR{" "}
                        {reading.vitals.heart_rate}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        </div>
      ) : null}
    </section>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function getAlertClass(severity: string) {
  if (severity === "RED") return "alert-critical";
  if (severity === "AMBER") return "alert-warning";
  return "";
}

function getDemoTriageLevel(patientId: string, isDemoEmergency = false): DemoTriageLevel {
  if (isDemoEmergency && patientId === DEMO_PATIENT_ID) {
    return "CRITICAL";
  }
  return DEMO_TRIAGE_BY_PATIENT_ID[patientId] ?? "STABLE";
}

function getRiskBanner(level: DemoTriageLevel) {
  if (level === "CRITICAL") return "Early signs of deterioration detected. Prioritize review and follow-up now.";
  if (level === "WARNING") return "Early signs of deterioration detected. Continue close monitoring and review trends.";
  return "Patient within safe range over the last 24 hours.";
}

function getEmptyAlertMessage(patientId: string, isDemoEmergency: boolean) {
  const level = getDemoTriageLevel(patientId, isDemoEmergency);
  if (level === "CRITICAL") {
    return "System continuously monitoring this patient. Alerts will appear here as soon as thresholds are exceeded.";
  }
  if (level === "WARNING") {
    return "System continuously monitoring this patient. Alerts will appear if this patient moves beyond the configured safe range.";
  }
  return "No alerts recorded yet. System continuously monitoring this patient. Alerts will appear if thresholds are exceeded.";
}

function getClinicalInsightSummary(readings: ReadingHistoryItem[], isDemoEmergency: boolean) {
  if (isDemoEmergency) {
    return "Blood pressure has increased over the last 2 readings. Patient may require follow-up to prevent escalation.";
  }

  if (readings.length < 3) {
    return "Vitals remain within safe range. No escalation required at this time.";
  }

  const latestThree = [...readings]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3)
    .reverse();

  const systolicTrend = latestThree.map((reading) => reading.vitals.bp_systolic);
  const spo2Trend = latestThree.map((reading) => reading.vitals.spo2);
  const riskScores = latestThree.map(getRiskScore);

  if (riskScores[2] > riskScores[1] && riskScores[1] >= riskScores[0]) {
    if (systolicTrend[2] > systolicTrend[1] && systolicTrend[1] >= systolicTrend[0]) {
      return "Blood pressure has increased over the last 2 readings. Patient may require follow-up to prevent escalation.";
    }

    if (spo2Trend[2] < spo2Trend[1] && spo2Trend[1] <= spo2Trend[0]) {
      return "Oxygen saturation has declined over the last 2 readings. Patient may require follow-up to prevent escalation.";
    }

    return "Recent readings show worsening risk over the last 3 checks. Patient may require follow-up to prevent escalation.";
  }

  if (riskScores[2] < riskScores[1] && riskScores[1] <= riskScores[0]) {
    return "Vitals have improved over the last 3 readings. No escalation required at this time.";
  }

  return "Vitals have remained stable over the last 3 readings. No escalation required at this time.";
}

function getRiskScore(reading: ReadingHistoryItem) {
  let score = 0;
  const vitals = reading.vitals;

  if (vitals.bp_systolic > 180 || vitals.bp_systolic < 80) score += 3;
  else if (vitals.bp_systolic > 150 || vitals.bp_systolic < 95) score += 2;

  if (vitals.spo2 < 92) score += 3;
  else if (vitals.spo2 < 94) score += 2;

  if (vitals.heart_rate > 120 || vitals.heart_rate < 45) score += 3;
  else if (vitals.heart_rate > 100 || vitals.heart_rate < 55) score += 2;

  if (vitals.temperature > 38.5 || vitals.temperature < 35) score += 3;
  else if (vitals.temperature > 37.5 || vitals.temperature < 36) score += 2;

  if (vitals.fall_detected) score += 4;

  return score;
}

function getDeviceDetailStatus(patient: PatientDetail) {
  if (!patient.latestReading) {
    return "Delayed (No reading today)";
  }

  if (patient.device?.status === "ONLINE") {
    return `Online (${formatRelativeTime(patient.device.lastSeenAt ?? patient.latestReading.timestamp)})`;
  }

  return patient.device?.status ?? "UNKNOWN";
}

function formatRelativeTime(value: string) {
  const diffMs = Date.now() - new Date(value).getTime();
  const diffMinutes = Math.max(1, Math.round(diffMs / 60000));

  if (diffMinutes < 60) {
    return `Last sync ${diffMinutes} min ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  return `Last sync ${diffHours} hr ago`;
}

function getVitalSignals(readings: ReadingHistoryItem[], isDemoEmergency: boolean) {
  if (isDemoEmergency) {
    return [
      { label: "BP", spark: "↗", summary: "Climbing above threshold" },
      { label: "HR", spark: "↗", summary: "Elevated under stress" },
      { label: "SpO2", spark: "↘", summary: "Dropped below baseline" },
    ];
  }

  if (readings.length < 3) {
    return [
      { label: "BP", spark: "↗", summary: "Tracking baseline" },
      { label: "HR", spark: "→", summary: "Stable rhythm" },
      { label: "SpO2", spark: "→", summary: "Within safe range" },
    ];
  }

  const latestThree = [...readings]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3)
    .reverse();

  const bpDelta = latestThree[2].vitals.bp_systolic - latestThree[0].vitals.bp_systolic;
  const hrDelta = latestThree[2].vitals.heart_rate - latestThree[0].vitals.heart_rate;
  const spo2Delta = latestThree[2].vitals.spo2 - latestThree[0].vitals.spo2;

  return [
    { label: "BP", spark: bpDelta > 4 ? "↗" : bpDelta < -4 ? "↘" : "→", summary: bpDelta > 4 ? "Climbing" : bpDelta < -4 ? "Settling" : "Near baseline" },
    { label: "HR", spark: hrDelta > 4 ? "↗" : hrDelta < -4 ? "↘" : "→", summary: hrDelta > 4 ? "Increasing" : hrDelta < -4 ? "Improving" : "Stable" },
    { label: "SpO2", spark: spo2Delta < -1 ? "↘" : spo2Delta > 1 ? "↗" : "→", summary: spo2Delta < -1 ? "Dropping slightly" : spo2Delta > 1 ? "Recovering" : "Good" },
  ];
}

function buildCareTimeline(
  patient: PatientDetail | null,
  alerts: AlertItem[],
  readings: ReadingHistoryItem[],
  isDemoEmergency: boolean,
  triggeredAt: string | null,
) {
  if (isDemoEmergency) {
    const time = formatShortTime(triggeredAt ?? new Date().toISOString());
    return [
      { time, label: "Reading received" },
      { time, label: "Status evaluated" },
      { time, label: "Alert triggered" },
      { time, label: "Family notified" },
      { time, label: "Clinic notified" },
      { time: "Yesterday", label: "No issues detected" },
    ];
  }

  const latestReading = patient?.latestReading?.timestamp ? formatShortTime(patient.latestReading.timestamp) : "12:20";
  const latestAlert = alerts[0];

  return [
    { time: latestReading, label: "Reading received" },
    { time: latestReading, label: `Status evaluated (${getDemoTriageLevel(patient?.id ?? DEMO_PATIENT_ID) === "STABLE" ? "Within safe range" : "Risk detected"})` },
    { time: latestAlert ? formatShortTime(latestAlert.createdAt) : "Yesterday", label: latestAlert ? "Family notified via mobile app" : "No issues detected" },
    { time: "2 days ago", label: readings.length >= 3 ? "BP slightly elevated" : "Monitoring active with no escalation" },
  ];
}

function formatShortTime(value: string) {
  const date = new Date(value);
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getEffectivePatient(patient: PatientDetail | null, isDemoEmergency: boolean, triggeredAt: string | null) {
  if (!patient || !isDemoEmergency || patient.id !== DEMO_PATIENT_ID) {
    return patient;
  }

  return {
    ...patient,
    fullName: patient.fullName.includes("(Demo Case)") ? patient.fullName : `${patient.fullName} (Demo Case)`,
    latestReading: {
      ...(patient.latestReading ?? {
        patientId: patient.id,
        deviceId: patient.device?.id ?? patient.id,
        signalQuality: "GOOD",
        firmwareVersion: patient.device?.firmwareVersion ?? "N/A",
        fallDetected: false,
      }),
      timestamp: triggeredAt ?? new Date().toISOString(),
      bpSystolic: 168,
      bpDiastolic: 104,
      spo2: 89,
      heartRate: 124,
      temperature: 38.2,
      fallDetected: false,
      signalQuality: "GOOD",
      firmwareVersion: patient.device?.firmwareVersion ?? patient.latestReading?.firmwareVersion ?? "N/A",
    },
  };
}

function getEffectiveAlerts(alerts: AlertItem[], patientId: string, isDemoEmergency: boolean, triggeredAt: string | null) {
  if (!isDemoEmergency || patientId !== DEMO_PATIENT_ID) {
    return alerts;
  }

  const demoAlert: AlertItem = {
    id: "demo-emergency-alert",
    patientId,
    ruleCode: "BP_CRITICAL_HIGH",
    severity: "RED",
    message: "Blood pressure exceeded normal range (168/104). Immediate attention required.",
    status: "OPEN",
    createdAt: triggeredAt ?? new Date().toISOString(),
    resolutionNote: null,
    resolvedAt: null,
  };

  return [demoAlert, ...alerts.filter((alert) => alert.id !== demoAlert.id)];
}

function getEffectiveReadings(readings: ReadingHistoryItem[], patientId: string, isDemoEmergency: boolean, triggeredAt: string | null) {
  if (!isDemoEmergency || patientId !== DEMO_PATIENT_ID) {
    return readings;
  }

  const demoReading: ReadingHistoryItem = {
    timestamp: triggeredAt ?? new Date().toISOString(),
    device_id: patientId,
    patient_id: patientId,
    reading_type: "SPOT_CHECK",
    signal_quality: "GOOD",
    firmware_version: "demo",
    vitals: {
      bp_systolic: 168,
      bp_diastolic: 104,
      spo2: 89,
      heart_rate: 124,
      temperature: 38.2,
      fall_detected: false,
    },
  };

  return [demoReading, ...readings];
}
