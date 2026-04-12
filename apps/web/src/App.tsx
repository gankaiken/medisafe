import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { clinicApi } from "./api/clinicApi";
import { clearStoredToken, getStoredToken } from "./api/http";
import { Layout } from "./components/Layout";
import { AlertsPage } from "./pages/AlertsPage";
import { CommunityFundPage } from "./pages/CommunityFundPage";
import { LoginPage } from "./pages/LoginPage";
import { PatientDetailPage } from "./pages/PatientDetailPage";
import { PatientListPage } from "./pages/PatientListPage";
import type { SessionUser } from "./types/models";

export default function App() {
  const [session, setSession] = useState<SessionUser | null>(null);
  const [bootstrapped, setBootstrapped] = useState(false);
  const isAuthenticated = useMemo(() => session !== null, [session]);

  useEffect(() => {
    if (bootstrapped) {
      return;
    }
    const token = getStoredToken();
    if (!token) {
      setBootstrapped(true);
      return;
    }
    void clinicApi.me().then((user) => {
      setSession(user);
      setBootstrapped(true);
    }).catch(() => {
      clearStoredToken();
      setBootstrapped(true);
    });
  }, [bootstrapped]);

  if (!bootstrapped) {
    return null;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/patients" replace /> : <LoginPage onLogin={setSession} />
          }
        />
        <Route
          element={
            isAuthenticated && session ? (
              <Layout
                session={session}
                onLogout={() => {
                  clearStoredToken();
                  setSession(null);
                }}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="/" element={<Navigate to="/patients" replace />} />
          <Route path="/patients" element={<PatientListPage />} />
          <Route path="/patients/:patientId" element={<PatientDetailPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/community-fund" element={<CommunityFundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
