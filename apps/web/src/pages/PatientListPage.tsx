import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import type { PatientDetail, PatientListItem, PatientListRow } from "../types/models";

export function PatientListPage() {
  const [rows, setRows] = useState<PatientListRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadPatients() {
    setLoading(true);
    setError(null);

    try {
      const patients = await clinicApi.getPatients();
      const details = await Promise.all(
        patients.map(async (patient) => {
          const detail = await clinicApi.getPatient(patient.id);
          const alerts = await clinicApi.getPatientAlerts(patient.id);
          return buildRow(patient, detail, alerts);
        }),
      );
      setRows(details);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load patients");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPatients();
  }, []);

  const filteredRows = useMemo(() => {
    return rows
      .filter((row) => row.fullName.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        const getSeverityValue = (s: string | null) => {
          if (s === "RED" || s === "URGENT") return 3;
          if (s === "AMBER" || s === "WATCH") return 2;
          return 1;
        };
        return getSeverityValue(b.activeAlertSeverity) - getSeverityValue(a.activeAlertSeverity);
      });
  }, [rows, search]);

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Patients</p>
          <h1>Patient list</h1>
        </div>
        <RefreshButton onClick={loadPatients} />
      </header>

      <div className="toolbar">
        <input
          placeholder="Search patient name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {loading ? <LoadingState label="Loading patients..." /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !error && filteredRows.length === 0 ? (
        <EmptyState message="No patients found." />
      ) : null}

      {!loading && !error && filteredRows.length > 0 ? (
        <div className="table-card">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Device Status</th>
                <th>Latest Reading</th>
                <th>Alert Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.fullName}</strong>
                  </td>
                  <td>{row.deviceStatus}</td>
                  <td>{row.latestReadingTime ? formatDate(row.latestReadingTime) : "No reading"}</td>
                  <td>
                    {row.activeAlertSeverity === "RED" ? (
                      <span className="badge badge-red">Critical</span>
                    ) : row.activeAlertSeverity === "AMBER" ? (
                      <span className="badge badge-amber">Warning</span>
                    ) : (
                      <span className="badge badge-normal">Normal</span>
                    )}
                  </td>
                  <td>
                    <Link to={`/patients/${row.id}`}>Open</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}

function buildRow(
  patient: PatientListItem,
  detail: PatientDetail,
  alerts: Array<{ status: string; severity: "AMBER" | "RED" }>,
): PatientListRow {
  const openAlerts = alerts.filter((alert) => alert.status === "OPEN");
  const activeAlertSeverity = openAlerts.some((alert) => alert.severity === "RED" || alert.severity === "URGENT")
    ? "RED"
    : openAlerts.some((alert) => alert.severity === "AMBER" || alert.severity === "WATCH")
      ? "AMBER"
      : null;

  return {
    ...patient,
    deviceStatus: detail.device?.status ?? "UNKNOWN",
    latestReadingTime: detail.latestReading?.timestamp ?? null,
    activeAlertSeverity,
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}
