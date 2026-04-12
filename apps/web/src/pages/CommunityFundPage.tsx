import { useEffect, useState } from "react";
import { clinicApi } from "../api/clinicApi";
import { EmptyState, ErrorState, LoadingState } from "../components/Status";
import { RefreshButton } from "../components/RefreshButton";
import type { CommunityFundApplication, CommunityFundBalance, LedgerEntry } from "../types/models";

export function CommunityFundPage() {
  const [applications, setApplications] = useState<CommunityFundApplication[]>([]);
  const [balance, setBalance] = useState<CommunityFundBalance | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadFund() {
    setLoading(true);
    setError(null);
    try {
      const [applicationsResult, balanceResult, ledgerResult] = await Promise.all([
        clinicApi.getFundApplications(),
        clinicApi.getFundBalance(),
        clinicApi.getFundLedger(),
      ]);
      setApplications(applicationsResult);
      setBalance(balanceResult);
      setLedger(ledgerResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load community fund data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadFund();
  }, []);

  async function approve(applicationId: string) {
    setSavingId(applicationId);
    try {
      await clinicApi.approveFundApplication(applicationId, "USR-ADMIN", "Approved from clinic dashboard");
      await loadFund();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Community Fund</p>
          <h1>Admin view</h1>
          <small>Balance: RM {balance?.balance.toFixed(2) ?? "0.00"}</small>
        </div>
        <RefreshButton onClick={loadFund} />
      </header>

      {loading ? <LoadingState label="Loading fund data..." /> : null}
      {error ? <ErrorState message={error} /> : null}

      {!loading && !error ? (
        <div className="detail-grid">
          <article className="panel wide">
            <h2>Applications</h2>
            {applications.length === 0 ? (
              <EmptyState message="No community fund applications." />
            ) : (
              <div className="list-stack">
                {applications.map((application) => (
                  <div className="item-row" key={application.id}>
                    <div>
                      <strong>{application.patientId}</strong>
                      <p>
                        {application.applicantName} requested RM {Number(application.amountRequested).toFixed(2)}
                      </p>
                      <small>{application.reason}</small>
                    </div>
                    <div className="row-actions">
                      <span>{application.status}</span>
                      {application.status === "PENDING" ? (
                        <button type="button" onClick={() => void approve(application.id)} disabled={savingId === application.id}>
                          {savingId === application.id ? "Approving..." : "Approve"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>

          <article className="panel wide">
            <h2>Ledger</h2>
            {ledger.length === 0 ? (
              <EmptyState message="No ledger entries available." />
            ) : (
              <div className="table-card">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Amount</th>
                      <th>Reference</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledger.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.entryType}</td>
                        <td>RM {Number(entry.amount).toFixed(2)}</td>
                        <td>{entry.referenceType} / {entry.referenceId}</td>
                        <td>{new Date(entry.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      ) : null}
    </section>
  );
}
