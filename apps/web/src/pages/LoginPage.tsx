import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clinicApi } from "../api/clinicApi";
import { setStoredToken } from "../api/http";
import { ErrorState } from "../components/Status";
import type { SessionUser } from "../types/models";

type LoginPageProps = {
  onLogin: (user: SessionUser) => void;
};

export function LoginPage({ onLogin }: LoginPageProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setLoading(true);
    setError(null);

    try {
      const response = await clinicApi.login(
        String(formData.get("email")),
        String(formData.get("password")),
      );
      setStoredToken(response.accessToken);
      onLogin(response.user);
      navigate("/patients");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="panel login-panel">
        <div className="login-logo-wrap">
          <img src="/medisafe-logo.jpeg" alt="MediSafe logo" className="login-logo" />
        </div>
        <p className="eyebrow">Clinic Dashboard</p>
        <h1>Monitor patients before they reach emergency.</h1>
        <p className="page-subtitle">
          Real-time triage and early detection for home-monitored elderly patients.
        </p>
        <form className="stack" onSubmit={handleSubmit}>
          <label>
            Email
            <input name="email" defaultValue="admin@silverguard.local" />
          </label>
          <label>
            Password
            <input name="password" type="password" defaultValue="SilverGuard123" />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        {error ? <ErrorState message={error} /> : null}
      </section>
    </main>
  );
}
