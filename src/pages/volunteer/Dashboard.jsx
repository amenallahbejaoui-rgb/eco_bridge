import { Link } from "react-router-dom";
import "./volunteer.css";

export default function VolunteerDashboard() {
  return (
    <main className="container" style={{ background: "#f5f6f8", minHeight: "calc(100vh - 72px)" }}>
      {/* Page header */}
      <div className="page-header" style={{ textAlign: "center", justifyContent: "center", flexDirection: "column", alignItems: "center" }}>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontSize: "clamp(2rem,5vw,2.6rem)", fontWeight: 900, color: "#2c2c2a" }}>
          Your <em style={{ color: "#F4A623", fontStyle: "normal" }}>Missions</em>
        </h1>
        <p style={{ color: "#6c757d", maxWidth: 520, margin: "0.8rem auto 0" }}>
          Manage your assigned pickups and deliveries. Be the bridge bringing surplus to those in need.
        </p>
      </div>

      {/* Quick action cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
        <article className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", cursor: "pointer" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🎯</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>My Missions</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            View and manage your assigned pickups and deliveries.
          </p>
          <Link to="/volunteer/missions" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#F4A623", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".85rem" }}>
            View missions →
          </Link>
        </article>

        <article className="section-card" style={{ borderRadius: 24, opacity: .7, cursor: "default" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📊</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>Stats</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            Track your delivery history and impact metrics.
          </p>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#e9ecef", color: "#8d9aaa", fontWeight: 700, fontSize: ".85rem" }}>
            Coming soon
          </span>
        </article>

        <article className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", cursor: "pointer" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>⚙️</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>Profile</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            Update your volunteer information and preferences.
          </p>
          <Link to="/profile" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#2c2c2a", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".85rem" }}>
            Go to profile →
          </Link>
        </article>
      </div>
    </main>
  );
}
