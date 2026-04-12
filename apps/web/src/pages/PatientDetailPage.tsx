import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { MetricCard } from "../components/MetricCard";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import type {
  AlertItem,
  ConsentRecord,
  PatientDetail,
  ReadingHistoryItem,
  Thresholds,
} from "../types/models";

type PageState = {
  patient: PatientDetail | null;
  alerts: AlertItem[];
  thresholds: Thresholds | null;
  readings: ReadingHistoryItem[];
  consentRecords: ConsentRecord[];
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

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patient Detail</p>
          <h1>{state.patient?.fullName ?? "Patient"}</h1>
        </div>
        <RefreshButton onClick={loadPatient} />
      </header>

      {loading ? <LoadingState label="Loading patient detail..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !error && !state.patient ? <EmptyState message="Patient not found." /> : null}

      {!loading && !error && state.patient ? (
        <div className="detail-grid">
          <article className="panel">
            <h2>Latest reading snapshot</h2>
            {state.patient.latestReading ? (
              <div className="metric-grid">
                <MetricCard
                  label="Blood Pressure"
                  value={`${state.patient.latestReading.bpSystolic}/${state.patient.latestReading.bpDiastolic}`}
                />
                <MetricCard label="SpO2" value={`${state.patient.latestReading.spo2}%`} />
                <MetricCard label="Heart Rate" value={`${state.patient.latestReading.heartRate} bpm`} />
                <MetricCard label="Temperature" value={`${state.patient.latestReading.temperature} C`} />
              </div>
            ) : (
              <EmptyState message="No latest reading snapshot available." />
            )}
          </article>

          <article className="panel">
            <h2>Device</h2>
            <dl className="detail-list">
              <div>
                <dt>Status</dt>
                <dd>{state.patient.device?.status ?? "UNKNOWN"}</dd>
              </div>
              <div>
                <dt>Signal</dt>
                <dd>{state.patient.device?.signalQuality ?? "N/A"}</dd>
              </div>
              <div>
                <dt>Last Seen</dt>
                <dd>{state.patient.device?.lastSeenAt ? formatDate(state.patient.device.lastSeenAt) : "N/A"}</dd>
              </div>
            </dl>
          </article>

          <article className="panel wide">
            <h2>Alerts</h2>
            {state.alerts.length === 0 ? (
              <EmptyState message="No alerts for this patient." />
            ) : (
              <div className="list-stack">
                {state.alerts.map((alert) => (
                  <div className={`alert-item ${getAlertClass(alert.severity)}`} key={alert.id}>
                    <div>
                      <strong>
                        {(alert.severity === "RED" || alert.severity === "URGENT") && <span>🚨 </span>}
                        {alert.severity === "RED" ? "Critical" : alert.severity === "AMBER" ? "Warning" : alert.severity}
                      </strong>
                      <p>{alert.message}</p>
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

                <div className="wide-actions" style={{ marginTop: '1rem' }}>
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
            {state.readings.length === 0 ? (
              <EmptyState message="No reading history found." />
            ) : (
              <div className="list-stack">
                {state.readings.slice(0, 8).map((reading) => (
                  <div className="item-row" key={`${reading.timestamp}-${reading.device_id}`}>
                    <div>
                      <strong>{formatDate(reading.timestamp)}</strong>
                      <p>
                        BP {reading.vitals.bp_systolic}/{reading.vitals.bp_diastolic} | SpO2 {reading.vitals.spo2}% |
                        {" "}HR {reading.vitals.heart_rate}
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
  if (severity === "RED" || severity === "URGENT") return "alert-critical";
  if (severity === "AMBER" || severity === "WATCH") return "alert-warning";
  return "";
}
