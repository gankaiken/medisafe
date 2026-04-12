import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import type { AlertItem } from "../types/models";

type AlertRow = AlertItem & {
  patientName: string;
};

export function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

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
      setAlerts(alertsByPatient.flat().sort((a, b) => {
        const getSeverityValue = (s: string | null) => {
          if (s === "RED" || s === "URGENT") return 3;
          if (s === "AMBER" || s === "WATCH") return 2;
          return 1;
        };
        const valA = getSeverityValue(a.severity);
        const valB = getSeverityValue(b.severity);
        if (valA !== valB) return valB - valA;
        return b.createdAt.localeCompare(a.createdAt);
      }));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load alerts");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAlerts();
  }, []);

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

  const openCount = useMemo(() => alerts.filter((alert) => alert.status === "OPEN").length, [alerts]);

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

      {loading ? <LoadingState label="Loading alerts..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !error && alerts.length === 0 ? <EmptyState message="No alerts available." /> : null}

      {!loading && !error && alerts.length > 0 ? (
        <div className="list-stack">
          {alerts.map((alert) => (
            <div className={`alert-item ${getAlertClass(alert.severity)}`} key={alert.id}>
              <div>
                <strong>
                  {(alert.severity === "RED" || alert.severity === "URGENT") && <span>🚨 </span>}
                  {alert.severity === "RED" ? "Critical" : alert.severity === "AMBER" ? "Warning" : alert.severity}
                </strong>
                <p>{alert.message}</p>
                <small>
                  {alert.patientName} · {formatDate(alert.createdAt)}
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
  if (severity === "RED" || severity === "URGENT") return "alert-critical";
  if (severity === "AMBER" || severity === "WATCH") return "alert-warning";
  return "";
}
