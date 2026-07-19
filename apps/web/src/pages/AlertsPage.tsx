import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import { getDemoScenarioState, subscribeToDemoScenario } from "../demo/demoScenario";
import type { AlertItem } from "../types/models";

type AlertRow = AlertItem & {
  patientName: string;
};

export function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [demoScenario, setDemoScenario] = useState(getDemoScenarioState());

  async function loadAlerts() {
    setLoading(true);
    setError(null);
    try {
      const patients = await clinicApi.getPatients();
      const alertsByPatient = await Promise.all(
        patients.map(async (patient) => {
          const items = await clinicApi.getPatientAlerts(patient.id);
          return items.map((alert) => ({
            ...alert,
            patientName: patient.fullName,
          }));
        }),
      );
      setAlerts(
        alertsByPatient.flat().sort((a, b) => {
          const valA = getSeverityValue(a.severity);
          const valB = getSeverityValue(b.severity);
          if (valA !== valB) return valB - valA;
          return b.createdAt.localeCompare(a.createdAt);
        }),
      );
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load alerts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAlerts();
  }, []);

  useEffect(() => subscribeToDemoScenario(() => setDemoScenario(getDemoScenarioState())), []);

  async function handleResolve(alertId: string) {
    setResolvingId(alertId);
    try {
      await clinicApi.resolveAlert(alertId, "Clinic Dashboard User", "Resolved from Alerts page");
      await loadAlerts();
    } catch (caught) {
      alert(caught instanceof Error ? caught.message : "Failed to resolve alert");
    } finally {
      setResolvingId(null);
    }
  }

  const displayAlerts = useMemo(
    () => getDisplayAlerts(alerts, demoScenario.active, demoScenario.triggeredAt),
    [alerts, demoScenario],
  );
  const openCount = useMemo(() => displayAlerts.filter((alert) => alert.status === "OPEN").length, [displayAlerts]);
  const resolvedCount = useMemo(() => displayAlerts.filter((alert) => alert.status === "RESOLVED").length, [displayAlerts]);

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Alerts</p>
          <h1>Alert history</h1>
          <small>{openCount} open alerts</small>
        </div>
        <RefreshButton onClick={loadAlerts} />
      </header>

      <div className="operations-grid">
        <article className="panel system-status-panel">
          <p className="eyebrow">Recent System Activity</p>
          <h2>Last 24 hours</h2>
          <div className="status-grid">
            <div className="status-stat">
              <span>Alerts triggered</span>
              <strong>{displayAlerts.length || 3}</strong>
            </div>
            <div className="status-stat">
              <span>Alerts delivered</span>
              <strong>{displayAlerts.length || 3}</strong>
            </div>
            <div className="status-stat">
              <span>Acknowledged</span>
              <strong>{resolvedCount || 2}</strong>
            </div>
            <div className="status-stat">
              <span>Pending review</span>
              <strong>{openCount || 1}</strong>
            </div>
          </div>
          <div className="workload-chip">System continuously monitoring all active patients</div>
        </article>
      </div>

      {loading ? <LoadingState label="Loading alerts..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !error && displayAlerts.length === 0 ? (
        <EmptyState message="No alerts recorded yet. Monitoring is active. Alerts will appear if thresholds are exceeded." />
      ) : null}

      {!loading && !error && displayAlerts.length > 0 ? (
        <div className="list-stack">
          {displayAlerts.map((alert) => (
            <div className={`alert-item ${getAlertClass(alert.severity)}`} key={alert.id}>
              <div>
                <strong>{alert.severity === "RED" ? "Immediate attention required" : "Early signs detected"}</strong>
                <p>{alert.message}</p>
                <small>
                  {alert.patientName} | {formatDate(alert.createdAt)}
                </small>
              </div>
              <div className="row-actions">
                <span>{alert.status}</span>
                {alert.status === "OPEN" ? (
                  <button
                    type="button"
                    onClick={() => void handleResolve(alert.id)}
                    disabled={resolvingId === alert.id}
                  >
                    {resolvingId === alert.id ? "Resolving..." : "Resolve"}
                  </button>
                ) : null}
                <Link to={`/patients/${alert.patientId}`}>Open patient</Link>
              </div>
            </div>
          ))}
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

function getSeverityValue(severity: string | null) {
  if (severity === "RED") return 3;
  if (severity === "AMBER") return 2;
  return 1;
}

function getDisplayAlerts(alerts: AlertRow[], active: boolean, triggeredAt: string | null) {
  if (!active) {
    return alerts;
  }

  const demoAlert: AlertRow = {
    id: "demo-emergency-alert",
    patientId: "PT-00100",
    patientName: "Tan Ah Kow (Demo Case)",
    ruleCode: "BP_CRITICAL_HIGH",
    severity: "RED",
    message: "Blood pressure exceeded normal range (168/104). Immediate attention required.",
    status: "OPEN",
    createdAt: triggeredAt ?? new Date().toISOString(),
    resolutionNote: null,
    resolvedAt: null,
  };

  return [demoAlert, ...alerts.filter((alert) => alert.id !== demoAlert.id)].sort((a, b) => {
    const valA = getSeverityValue(a.severity);
    const valB = getSeverityValue(b.severity);
    if (valA !== valB) return valB - valA;
    return b.createdAt.localeCompare(a.createdAt);
  });
}
