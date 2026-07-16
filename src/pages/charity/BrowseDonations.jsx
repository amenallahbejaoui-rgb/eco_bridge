import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import "../../pages/admin/Dashboard.css";

const LOCAL_BROWSE_KEY = "charity.browseDonations";

function getLocalBrowseDonations() {
  try {
    const raw = localStorage.getItem(LOCAL_BROWSE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setLocalBrowseDonations(donations) {
  localStorage.setItem(LOCAL_BROWSE_KEY, JSON.stringify(donations));
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export default function BrowseDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("");

  useEffect(() => {
    loadDonations();
  }, []);

  const loadDonations = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await api.get("/Charity/pending");
      const pending = res.data?.value ?? res.data ?? [];
      setDonations(Array.isArray(pending) ? pending : []);
      setLocalBrowseDonations(Array.isArray(pending) ? pending : []);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        const cached = getLocalBrowseDonations();
        setDonations(cached);
        setError("Backend is temporarily unavailable. Showing cached donations.");
      } else {
        const apiMessage = err?.response?.data?.message || err?.response?.data;
        setError(typeof apiMessage === "string" && apiMessage.trim() ? apiMessage : "Could not load available donations.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDonations = donations.filter((d) => {
    return !filterType || d.foodType?.toLowerCase().includes(filterType.toLowerCase());
  });

  return (
    <main className="container" style={{ background: "#f5f6f8", minHeight: "calc(100vh - 72px)" }}>
      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 style={{ fontFamily: "Poppins,sans-serif", fontSize: "clamp(1.8rem,4vw,2.4rem)", fontWeight: 900, color: "#2c2c2a" }}>
            Support Your <em style={{ color: "#3B82F6", fontStyle: "normal" }}>Community</em>
          </h1>
          <p style={{ color: "#6c757d", marginTop: ".3rem", fontSize: ".9rem" }}>
            Browse available surplus food donations. Accept a contribution to manage its collection and distribution.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <Link to="/charity" className="btn-xs" style={{ textDecoration: "none", background: "#2c2c2a" }}>← Dashboard</Link>
          <button type="button" className="btn-xs" style={{ background: "#3B82F6" }} onClick={loadDonations} disabled={isLoading}>
            {isLoading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-bar">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search by food type or location…"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          />
        </div>
        <span className="results-count">{filteredDonations.length} available</span>
      </div>

      {error && (
        <div style={{ marginBottom: "1rem", padding: "0.85rem 1.1rem", background: "#fff3cd", borderRadius: 12, fontSize: "0.9rem", color: "#856404", border: "1px solid rgba(244,166,35,0.3)", fontWeight: 600 }}>
          {error}
        </div>
      )}

      {isLoading && <p style={{ textAlign: "center", color: "#8d9aaa", padding: "2rem" }}>Loading donations…</p>}

      {!isLoading && filteredDonations.length === 0 && (
        <div style={{ textAlign: "center", padding: "5rem 2rem", background: "#fff", borderRadius: 32, border: "1px dashed rgba(59,130,246,0.2)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔍</div>
          <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.3rem", marginBottom: ".5rem", color: "#2c2c2a" }}>No Donations Found</h3>
          <p style={{ color: "#8d9aaa" }}>No donations available at the moment. Check back soon!</p>
        </div>
      )}

      {/* Donation grid */}
      {!isLoading && filteredDonations.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px,1fr))", gap: "1.5rem" }}>
          {filteredDonations.map((d) => (
            <article
              key={d.id}
              className="section-card"
              style={{ borderRadius: 24, display: "flex", flexDirection: "column", gap: "1rem", transition: "all .25s ease" }}
              onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
              onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
            >
              <div style={{ height: 120, background: "linear-gradient(135deg,#f0f6ff,#deeeff)", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3rem" }}>
                🍱
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "#2c2c2a", margin: 0 }}>
                  {d.foodType || "Donation"}
                </h3>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: ".4rem" }}>
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-weight-hanging" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  <strong style={{ color: "#2c2c2a" }}>{d.quantity || "-"}</strong>
                </div>
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-map-marker-alt" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  {d.pickupLocation || "-"}
                </div>
                <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".6rem" }}>
                  <i className="fas fa-calendar" style={{ color: "#F4A623", width: 14, textAlign: "center", fontSize: ".75rem" }}></i>
                  Expires: {formatDate(d.expiryDate)}
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: ".8rem", borderTop: "1px solid rgba(44,44,42,0.08)" }}>
                <Link
                  to={`/charity/browse/${d.id}`}
                  state={{ donation: d }}
                  style={{ padding: ".5rem 1rem", borderRadius: 40, background: "#f1f3f5", color: "#495057", textDecoration: "none", fontWeight: 700, fontSize: ".8rem", border: "none", cursor: "pointer" }}
                >
                  Details
                </Link>
                <Link
                  to={`/charity/browse/${d.id}`}
                  state={{ donation: d }}
                  style={{ padding: ".5rem 1.2rem", borderRadius: 40, background: "#3B82F6", color: "#fff", textDecoration: "none", fontWeight: 700, fontSize: ".8rem", border: "none", cursor: "pointer", boxShadow: "0 4px 12px rgba(59,130,246,0.25)" }}
                >
                  Accept Donation
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
