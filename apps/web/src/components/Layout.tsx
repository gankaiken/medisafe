import { Link, NavLink, Outlet } from "react-router-dom";
import type { SessionUser } from "../types/models";

type LayoutProps = {
  session: SessionUser;
  onLogout: () => void;
};

export function Layout({ session, onLogout }: LayoutProps) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link to="/patients" className="brand">
          <img src="/medisafe-logo.jpeg" alt="MediSafe logo" className="brand-logo" />
          <span>MediSafe</span>
        </Link>
        <div className="session-card">
          <strong>{session.name}</strong>
          <span>{session.role}</span>
          <small>{session.email}</small>
        </div>
        <nav className="nav-list">
          <NavLink to="/patients">Patients</NavLink>
          <NavLink to="/alerts">Alerts</NavLink>
        </nav>
        <button type="button" onClick={onLogout}>
          Log out
        </button>
      </aside>
      <section className="content">
        <Outlet />
      </section>
    </div>
  );
}
