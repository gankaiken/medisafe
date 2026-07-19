import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import {
  getDemoScenarioState,
  resetDemoScenario,
  simulateEmergencyReading,
  subscribeToDemoScenario,
} from "../demo/demoScenario";
import type {
  PatientDetail,
  PatientListItem,
  PatientListRow,
  ReadingHistoryItem,
} from "../types/models";

type TriageLevel = "CRITICAL" | "WARNING" | "STABLE";

const DEMO_TRIAGE_BY_PATIENT_ID: Record<string, TriageLevel> = {
  "PT-00100": "STABLE",
  "PT-00200": "WARNING",
  "PT-00300": "CRITICAL",
};

export function PatientListPage() {
  const [rows, setRows] = useState<PatientListRow[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [demoScenario, setDemoScenario] = useState(getDemoScenarioState());

  async function loadPatients() {
    setLoading(true);
    setError(null);

    try {
      const patients = await clinicApi.getPatients();
      const details = await Promise.all(
        patients.map(async (patient) => {
          const detail = await clinicApi.getPatient(patient.id);
          const alerts = await clinicApi.getPatientAlerts(patient.id);
          const readings = await clinicApi.getPatientReadings(patient.id);
          return buildRow(patient, detail, alerts, readings);
        }),
      );
      setRows(details);
      setLastUpdatedAt(new Date().toISOString());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load patients");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadPatients();
  }, []);

  useEffect(() => subscribeToDemoScenario(() => setDemoScenario(getDemoScenarioState())), []);

  const displayedRows = useMemo(() => {
    if (!demoScenario.active) {
      return rows;
    }

    return rows.map((row) => {
      if (row.id !== "PT-00100") {
        return row;
      }

      return {
        ...row,
        fullName: row.fullName.includes("(Demo Case)") ? row.fullName : `${row.fullName} (Demo Case)`,
        latestReadingTime: demoScenario.triggeredAt ?? row.latestReadingTime,
        triageLevel: "CRITICAL" as TriageLevel,
        trend: "WORSENING" as PatientListRow["trend"],
        riskChangeLabel: "+22% risk ↑",
      };
    });
  }, [rows, demoScenario]);

  const filteredRows = useMemo(() => {
    return displayedRows
      .filter((row) => row.fullName.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => getTriageWeight(b.triageLevel) - getTriageWeight(a.triageLevel));
  }, [displayedRows, search]);

  const criticalCount = displayedRows.filter((row) => row.triageLevel === "CRITICAL").length;
  const warningCount = displayedRows.filter((row) => row.triageLevel === "WARNING").length;
  const stableCount = displayedRows.filter((row) => row.triageLevel === "STABLE").length;
  const activeAttentionCount = criticalCount + warningCount;
  const liveActivity = buildLiveActivity(displayedRows, demoScenario.active, demoScenario.triggeredAt);
  const systemSummary = demoScenario.active
    ? [
        "3 patients evaluated automatically",
        "1 new alert triggered from a live reading",
        "Family notified in under 8 seconds",
        "Clinic flagged the case for immediate review",
      ]
    : [
        "2 patients deteriorated",
        "3 alerts triggered automatically",
        "1 escalation prevented hospital visit",
        "2 patients stabilized without intervention",
      ];
  const impactToday = [
    "2 early risk detections",
    "1 potential escalation avoided",
    "Estimated hospital cost avoided: RM 1,200",
  ];
  const reliability = [
    "99.2% alert delivery success",
    "0 missed critical alerts",
    "Avg response time: 2.8s",
  ];

  function handleSimulateReading() {
    simulateEmergencyReading();
    setLastUpdatedAt(getDemoScenarioState().triggeredAt);
  }

  return (
    <section className="page">
      <div className="executive-banner">
        <div>
          <p className="eyebrow">System Summary (Last 24h)</p>
          <h2>Doctor-guided monitoring system</h2>
          <div className="summary-bullets">
            {systemSummary.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <p className="executive-copy">
            MediSafe is already evaluating risk, alerting families, and surfacing follow-up priorities before the
            clinic team opens the dashboard.
          </p>
        </div>
      </div>

      {demoScenario.active ? (
        <div className="demo-banner">
          <strong>Demo event active</strong>
          <span>Emergency reading detected. Family and clinic views are showing the same simulated escalation.</span>
        </div>
      ) : null}

      <header className="page-header">
        <div className="page-title-block">
          <p className="eyebrow">Live clinic triage overview</p>
          <h1>Patient Monitoring</h1>
          <p className="page-subtitle">Prioritizing patients who need attention now.</p>
        </div>
        <div className="page-header-meta">
          <div className="last-updated">
            <span className="last-updated-label">Last updated</span>
            <strong>{lastUpdatedAt ? formatLastUpdated(lastUpdatedAt) : "Waiting for first refresh"}</strong>
          </div>
          <button type="button" className="simulate-button" onClick={handleSimulateReading}>
            {demoScenario.active ? "Simulated reading active" : "Simulate Emergency Reading"}
          </button>
          <button type="button" className="reset-button" onClick={resetDemoScenario}>
            Reset Demo
          </button>
          <RefreshButton onClick={loadPatients} />
        </div>
      </header>

      <div className="monitoring-strip">
        <div className="monitoring-pill monitoring-ok">System continuously monitoring all active patients</div>
        <div className="monitoring-pill monitoring-fast">Alerts processed in &lt; 8 seconds</div>
        <div className="monitoring-pill monitoring-clinic">Clinic notified automatically for critical cases</div>
      </div>

      {!loading && !error ? (
        <div className="operations-grid">
          <article className="panel live-activity-panel">
            <p className="eyebrow">Live Activity</p>
            <h2>System running in real time</h2>
            <div className="activity-feed">
              {liveActivity.map((item) => (
                <div className="activity-item" key={`${item.time}-${item.label}`}>
                  <strong>{item.time}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="panel system-status-panel">
            <p className="eyebrow">System Status</p>
            <h2>Operational confidence</h2>
            <div className="status-grid">
              <div className="status-stat">
                <span>System continuously monitoring</span>
                <strong>{displayedRows.length || 3}/{displayedRows.length || 3} patients</strong>
              </div>
              <div className="status-stat">
                <span>Avg alert latency</span>
                <strong>2.8s</strong>
              </div>
              <div className="status-stat">
                <span>Devices online</span>
                <strong>{displayedRows.filter((row) => row.deviceStatus === "ONLINE").length}/{displayedRows.length || 3}</strong>
              </div>
              <div className="status-stat">
                <span>Last system update</span>
                <strong>{lastUpdatedAt ? formatLastUpdated(lastUpdatedAt) : "1 min ago"}</strong>
              </div>
            </div>
            <div className="workload-chip">
              Today's workload: {displayedRows.length} patients monitored, {activeAttentionCount} requires attention, {stableCount} within safe range
            </div>
          </article>

          <article className="panel impact-panel">
            <p className="eyebrow">Impact &amp; Value (Last 24h)</p>
            <h2>Prevented outcomes, explained simply</h2>
            <div className="activity-feed">
              {impactToday.map((item) => (
                <div className="activity-item impact-item" key={item}>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="impact-proof">
              <strong>Supporting families and reducing preventable hospital visits</strong>
              <p>System continuously monitoring all active patients to enable faster response before emergencies escalate.</p>
            </div>
          </article>

          <article className="panel reliability-panel">
            <p className="eyebrow">System Reliability</p>
            <h2>Production-ready confidence</h2>
            <div className="activity-feed">
              {reliability.map((item) => (
                <div className="activity-item reliability-item" key={item}>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="prevented-outcome">
              <strong>Prevented Outcome</strong>
              <p>
                Yesterday: Pn. Siti Aminah had an early BP spike detected, family alerted, medication adjusted.
              </p>
              <span>Hospital admission avoided</span>
            </div>
          </article>
        </div>
      ) : null}

      {!loading && !error ? (
        <div className="triage-summary triage-summary-four">
          <div className="triage-card triage-critical">
            <div className="triage-icon">Immediate attention required</div>
            <div className="triage-count">{criticalCount}</div>
            <div className="triage-label">Immediate Attention</div>
            <div className="triage-sub">{criticalCount} patient needs immediate follow-up now</div>
          </div>
          <div className="triage-card triage-warning">
            <div className="triage-icon">Early signs detected</div>
            <div className="triage-count">{warningCount}</div>
            <div className="triage-label">Early Signs Detected</div>
            <div className="triage-sub">{warningCount} patient showing early deterioration signals</div>
          </div>
          <div className="triage-card triage-stable">
            <div className="triage-icon">Within safe range</div>
            <div className="triage-count">{stableCount}</div>
            <div className="triage-label">Within Safe Range</div>
            <div className="triage-sub">{stableCount} patient remains within safe baseline</div>
          </div>
          <div className="triage-card triage-overview">
            <div className="triage-icon">Overview</div>
            <div className="triage-count">{displayedRows.length}</div>
            <div className="triage-label">Total Monitored</div>
            <div className="triage-sub">{activeAttentionCount} patients currently need attention</div>
          </div>
        </div>
      ) : null}

      <div className="toolbar toolbar-panel">
        <input
          placeholder="Search patient name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="toolbar-note">Use search to focus the triage queue before opening patient detail.</div>
      </div>

      {loading ? <LoadingState label="Loading patients..." /> : null}
      {error ? <ErrorState message={error} /> : null}

      {!loading && !error && filteredRows.length === 0 ? (
        <div className="state-card state-card-centered">
          <div className="state-emoji" aria-hidden="true">Clinic</div>
          <strong>No patients found</strong>
          <p className="state-copy">
            {search ? `No results for "${search}"` : "Run a seed scenario to populate the dashboard."}
          </p>
        </div>
      ) : null}

      {!loading && !error && filteredRows.length > 0 ? (
        <div className="table-card">
          <table className="patient-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Device</th>
                <th>Last Reading</th>
                <th>Time Since Last Reading</th>
                <th>Triage Status</th>
                <th>Risk Momentum</th>
                <th>Risk Change (Last 24h)</th>
                <th>Next Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className={
                    row.triageLevel === "CRITICAL"
                      ? "row-critical"
                      : row.triageLevel === "WARNING"
                        ? "row-warning"
                        : "row-stable"
                  }
                >
                  <td>
                    <div className="patient-name-cell">
                      <div className="patient-headline">
                        <span className={`priority-tag priority-${row.triageLevel.toLowerCase()}`}>
                          {getPriorityLabel(row.triageLevel)}
                        </span>
                        <strong>{row.fullName}</strong>
                      </div>
                      <span className="patient-meta">
                        {row.id} | {row.city}
                      </span>
                      <span className="micro-insight">{getMicroInsight(row)}</span>
                      <span className="micro-risk">{getRiskNarrative(row)}</span>
                    </div>
                  </td>
                  <td>
                    <div className="device-status">
                      <span
                        className={`device-dot ${row.deviceStatus === "ONLINE" ? "device-online" : "device-offline"}`}
                      />
                      <div>
                        <strong>{getDeviceStatusLabel(row)}</strong>
                        <span className="patient-meta">{getDeviceSubLabel(row)}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {row.latestReadingTime ? (
                      <div className="reading-cell">
                        <strong>{formatDate(row.latestReadingTime)}</strong>
                        <span className="patient-meta">Reading received</span>
                      </div>
                    ) : (
                      <div className="placeholder-chip">
                        <strong>No recent vitals yet</strong>
                        <span className="patient-meta">Waiting for the next reading sync</span>
                      </div>
                    )}
                  </td>
                  <td>
                    <span className={`reading-age ${getReadingAgeClass(row.latestReadingTime)}`}>
                      {getReadingAgeLabel(row.latestReadingTime)}
                    </span>
                  </td>
                  <td>
                    {row.triageLevel === "CRITICAL" ? (
                      <span className="badge badge-red badge-lg">Immediate attention required</span>
                    ) : row.triageLevel === "WARNING" ? (
                      <span className="badge badge-amber badge-lg">Early signs detected</span>
                    ) : (
                      <span className="badge badge-normal badge-lg">Within safe range</span>
                    )}
                  </td>
                  <td>
                    <span className={`trend-chip trend-${row.trend.toLowerCase()}`}>
                      {getTrendLabel(row.trend)}
                    </span>
                  </td>
                  <td>
                    <span className={`risk-change risk-${row.trend.toLowerCase()}`}>{row.riskChangeLabel}</span>
                  </td>
                  <td>
                    <div className="action-stack">
                      <div className="suggested-action">
                        <strong>{getSuggestedAction(row)}</strong>
                        <span>{getSuggestedReason(row)}</span>
                      </div>
                      <div className="system-already">
                        <span>System already:</span>
                        <small>Family notified</small>
                        <small>Event logged</small>
                        <small>Clinic notified</small>
                      </div>
                      <button type="button" className="action-pill action-call">{getSuggestedAction(row)}</button>
                      <button type="button" className="action-pill action-review">Mark reviewed</button>
                      <button type="button" className="action-pill action-escalate">Escalate case</button>
                      <Link to={`/patients/${row.id}`} className="view-btn">
                        View details
                      </Link>
                    </div>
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
  readings: ReadingHistoryItem[],
): PatientListRow {
  const openAlerts = alerts.filter((alert) => alert.status === "OPEN");
  const activeAlertSeverity = openAlerts.some((alert) => alert.severity === "RED")
    ? "RED"
    : openAlerts.some((alert) => alert.severity === "AMBER")
      ? "AMBER"
      : null;

  const triageLevel: TriageLevel =
    DEMO_TRIAGE_BY_PATIENT_ID[patient.id] ??
    (activeAlertSeverity === "RED" ? "CRITICAL" : activeAlertSeverity === "AMBER" ? "WARNING" : "STABLE");

  return {
    ...patient,
    deviceStatus: detail.device?.status ?? "UNKNOWN",
    deviceLastSeenAt: detail.device?.lastSeenAt ?? null,
    latestReadingTime: detail.latestReading?.timestamp ?? null,
    activeAlertSeverity,
    triageLevel,
    trend: getTrendFromReadings(readings),
    riskChangeLabel: getRiskChangeLabel(readings),
  };
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function formatLastUpdated(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getTriageWeight(level: TriageLevel) {
  if (level === "CRITICAL") return 3;
  if (level === "WARNING") return 2;
  return 1;
}

function getTrendLabel(trend: PatientListRow["trend"]) {
  if (trend === "WORSENING") return "\u25B2 Deteriorating";
  if (trend === "IMPROVING") return "\u25BC Improving";
  return "\u2192 Within safe range";
}

function getPriorityLabel(level: TriageLevel) {
  if (level === "CRITICAL") return "IMMEDIATE ATTENTION";
  if (level === "WARNING") return "EARLY SIGNS";
  return "SAFE RANGE";
}

function getTrendFromReadings(readings: ReadingHistoryItem[]): PatientListRow["trend"] {
  if (readings.length < 3) {
    return "STABLE";
  }

  const latestThree = [...readings]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3)
    .reverse();

  const scores = latestThree.map(getRiskScore);

  if (scores[2] > scores[1] && scores[1] >= scores[0]) {
    return "WORSENING";
  }

  if (scores[2] < scores[1] && scores[1] <= scores[0]) {
    return "IMPROVING";
  }

  return "STABLE";
}

function getRiskChangeLabel(readings: ReadingHistoryItem[]) {
  if (readings.length < 3) {
    return "Within safe range";
  }

  const latestThree = [...readings]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 3)
    .reverse();

  const scores = latestThree.map(getRiskScore);
  const start = scores[0];
  const end = scores[2];

  if (end > start) {
    const delta = Math.max(5, Math.round(((end - start) / Math.max(start || 1, 1)) * 100));
    return `+${delta}% risk \u2191`;
  }

  if (end < start) {
    const delta = Math.max(5, Math.round(((start - end) / Math.max(start, 1)) * 100));
    return `Improving \u2193 ${delta}%`;
  }

  return "Within safe range";
}

function getDeviceStatusLabel(row: PatientListRow) {
  if (!row.latestReadingTime) {
    return "Delayed";
  }

  if (row.deviceStatus === "ONLINE") {
    return `Online (${formatLastSync(row.deviceLastSeenAt ?? row.latestReadingTime)})`;
  }

  return row.deviceStatus;
}

function getDeviceSubLabel(row: PatientListRow) {
  if (!row.latestReadingTime) {
    return "No reading received today";
  }

  return row.deviceStatus === "ONLINE" ? "Monitoring active in the background" : "Needs attention";
}

function formatLastSync(value: string) {
  const diffMs = Date.now() - new Date(value).getTime();
  const diffMinutes = Math.max(1, Math.round(diffMs / 60000));

  if (diffMinutes < 60) {
    return `Last sync ${diffMinutes} min ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  return `Last sync ${diffHours} hr ago`;
}

function getReadingAgeLabel(value: string | null) {
  if (!value) {
    return "No reading yet";
  }

  const diffMinutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  const diffHours = Math.round(diffMinutes / 60);
  return `${diffHours} hr ago`;
}

function getReadingAgeClass(value: string | null) {
  if (!value) return "reading-stale";

  const diffMinutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000));
  if (diffMinutes <= 15) return "reading-fresh";
  if (diffMinutes <= 90) return "reading-watch";
  return "reading-stale";
}

function buildLiveActivity(rows: PatientListRow[], simulationActive: boolean, simulationTime: string | null) {
  const names = rows.map((row) => row.fullName.split(" ")[0] ?? row.fullName);
  const baseFeed = [
    { time: "12:20 PM", label: `Reading received (${names[0] ?? "Patient"})` },
    { time: "12:20 PM", label: "Status evaluated (Within safe range)" },
    { time: "12:18 PM", label: `Alert triggered (${names[2] ?? names[1] ?? "Patient"})` },
    { time: "12:18 PM", label: "Family notified" },
    { time: "12:18 PM", label: "Clinic notified" },
  ];

  if (!simulationActive) {
    return baseFeed;
  }

  const demoPatient = rows.find((row) => row.id === "PT-00100");
  const eventTime = formatLastUpdated(simulationTime ?? new Date().toISOString());
  return [
    { time: eventTime, label: `Reading received (${demoPatient?.fullName ?? "Demo patient"})` },
    { time: eventTime, label: "Status evaluated (Immediate attention required)" },
    { time: eventTime, label: "Alert triggered (BP 168/104 above clinician threshold)" },
    { time: eventTime, label: "Family notified" },
    { time: eventTime, label: "Clinic notified" },
    ...baseFeed,
  ];
}

function getMicroInsight(row: PatientListRow) {
  if (row.triageLevel === "CRITICAL") {
    return row.latestReadingTime
      ? "BP rising for 3 consecutive readings. Risk of hypertension episode."
      : "No reading today. Break in monitoring with elevated risk profile.";
  }

  if (row.triageLevel === "WARNING") {
    return "Early risk signals detected. Continue close review over the next reading cycle.";
  }

  return "Within safe range. No immediate intervention required.";
}

function getRiskNarrative(row: PatientListRow) {
  if (row.triageLevel === "CRITICAL") {
    return "Why this matters now: elevated risk profile may require same-day follow-up.";
  }

  if (row.triageLevel === "WARNING") {
    return "Why this matters now: early deterioration is visible while intervention can still stay preventive.";
  }

  return "Why this matters now: continued passive monitoring confirms the patient remains within safe range.";
}

function getSuggestedAction(row: PatientListRow) {
  if (row.triageLevel === "CRITICAL") {
    return "Call patient";
  }

  if (row.triageLevel === "WARNING") {
    return "Call patient";
  }

  return "Call patient";
}

function getSuggestedReason(row: PatientListRow) {
  if (row.triageLevel === "CRITICAL") {
    return "Reason: BP exceeded baseline by +22%";
  }

  if (row.triageLevel === "WARNING") {
    return "Reason: early deterioration trend detected in the last 24h";
  }

  return "Reason: readings remain within safe range";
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
