import { Link } from "react-router-dom";
import "./charity.css";

export default function CharityDashboard() {
  return (
    <main className="container" style={{ background: "#f5f6f8", minHeight: "calc(100vh - 72px)" }}>
      {/* Page header */}
      <div className="page-header" style={{ textAlign: "center", justifyContent: "center", flexDirection: "column", alignItems: "center" }}>
        <h1 style={{ fontFamily: "Poppins, sans-serif", fontSize: "clamp(2rem,5vw,2.6rem)", fontWeight: 900, color: "#2c2c2a" }}>
          Support Your <em style={{ color: "#3B82F6", fontStyle: "normal" }}>Community</em>
        </h1>
        <p style={{ color: "#6c757d", maxWidth: 520, margin: "0.8rem auto 0" }}>
          Browse available surplus food donations and accept contributions to manage their collection and distribution.
        </p>
      </div>

      {/* Quick action cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
        <article className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", cursor: "pointer" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🔍</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>Browse Donations</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            Search open donations by type, quantity, and pickup location.
          </p>
          <Link to="/charity/browse" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#3B82F6", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".85rem" }}>
            Browse catalog →
          </Link>
        </article>

        <article className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", cursor: "pointer" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📦</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>My Accepted</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            Track donations your charity has accepted and their delivery status.
          </p>
          <Link to="/charity/donations" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#F4A623", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".85rem" }}>
            View accepted →
          </Link>
        </article>

        <article className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", cursor: "pointer" }}
          onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
          onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>⚙️</div>
          <div className="section-title" style={{ justifyContent: "flex-start" }}>Profile</div>
          <p style={{ color: "#6c757d", fontSize: ".9rem", lineHeight: 1.6, marginBottom: "1.2rem" }}>
            Update your charity information and contact details.
          </p>
          <Link to="/profile" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", padding: ".6rem 1.4rem", borderRadius: 40, background: "#2c2c2a", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".85rem" }}>
            Go to profile →
          </Link>
        </article>
      </div>
    </main>
  );
}
