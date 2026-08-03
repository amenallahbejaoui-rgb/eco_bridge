import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { api } from "../../services/api";
import "./volunteer.css";

const LOCAL_MISSIONS_KEY = "volunteer.assignedMissions";

function getLocalMissions() {
  try {
    const raw = localStorage.getItem(LOCAL_MISSIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getStatusLabel(status) {
  if (typeof status === "string") return status;
  switch (Number(status)) {
    case 0: return "Pending";
    case 1: return "Accepted";
    case 2: return "Assigned";
    case 3: return "Picked Up";
    case 4: return "Delivered";
    case 5: return "Cancelled";
    default: return String(status ?? "Unknown");
  }
}

function getStatusPillClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "assigned") return "volunteer-status-pill s-assigned";
  if (s === "picked up") return "volunteer-status-pill s-picked";
  if (s === "delivered") return "volunteer-status-pill s-delivered";
  return "volunteer-status-pill";
}

export default function MissionList() {
  const volunteerId = useAuthStore((s) => s.userId);
  const [missions, setMissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadMissions();
  }, [volunteerId]);

  const loadMissions = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await api.get("/api/donation");
      const all = Array.isArray(res.data?.value ?? res.data)
        ? (res.data?.value ?? res.data)
        : [];

      // Filter by assigned volunteer ID if the backend returns it,
      // otherwise fall back to showing all assigned/in-progress donations
      const myMissions = all.filter((d) => {
        const vId =
          d.volunteerId ?? d.VolunteerId ?? d.volunteer?.id ?? d.volunteer?.accountId;
        if (vId !== undefined && vId !== null && volunteerId) {
          return String(vId) === String(volunteerId);
        }
        // Fallback: show all assigned-or-later donations
        const s = typeof d.status === "string" ? d.status : getStatusLabel(d.status);
        return ["Assigned", "Picked Up", "Delivered"].includes(s);
      });

      setMissions(myMissions);
      setLocalMissions(myMissions);

      if (myMissions.length === 0) {
        setError("No missions assigned yet. Check back after admin assigns you donations.");
      }
    } catch {
      // Offline fallback
      const local = getLocalMissions();
      setMissions(local);
      if (local.length === 0) {
        setError("No missions assigned yet. Check back after admin assigns you donations.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredMissions = missions.filter((m) => {
    if (filter === "all") return true;
    if (filter === "assigned") return getStatusLabel(m.status) === "Assigned";
    if (filter === "picked-up") return getStatusLabel(m.status) === "Picked Up";
    if (filter === "delivered") return getStatusLabel(m.status) === "Delivered";
    return true;
  });

  const filterLabels = [
    { key: "all", label: "All" },
    { key: "assigned", label: "Assigned" },
    { key: "picked-up", label: "Picked Up" },
    { key: "delivered", label: "Delivered" },
  ];

  return (
    <main className="container" style={{ background: "#f5f6f8", minHeight: "calc(100vh - 72px)" }}>
      {/* Header */}
      <header className="page-header">
        <div>
          <h1 style={{ fontFamily: "Poppins,sans-serif", fontSize: "clamp(1.8rem,4vw,2.4rem)", fontWeight: 900, color: "#2c2c2a" }}>
            Your <em style={{ color: "#F4A623", fontStyle: "normal" }}>Missions</em>
          </h1>
          <p style={{ color: "#6c757d", marginTop: ".3rem", fontSize: ".9rem" }}>
            Manage your assigned pickups and deliveries. Be the bridge bringing surplus to those in need.
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <Link to="/volunteer" className="btn-xs" style={{ background: "#2c2c2a", textDecoration: "none" }}>← Dashboard</Link>
          <button type="button" className="btn-xs" style={{ background: "#F4A623" }} onClick={loadMissions} disabled={isLoading}>
            {isLoading ? "Loading…" : "Refresh"}
          </button>
        </div>
      </header>

      {/* Filter bar */}
      <div className="volunteer-filter-bar">
        {filterLabels.map(({ key, label }) => (
          <button
            key={key}
            className={`volunteer-filter-chip${filter === key ? " active" : ""}`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading && <p style={{ textAlign: "center", color: "#8d9aaa", padding: "2rem" }}>Loading your missions…</p>}

      {!isLoading && error && missions.length === 0 && (
        <div style={{ textAlign: "center", padding: "5rem 2rem", background: "#fff", borderRadius: 32, border: "1px dashed rgba(244,166,35,0.2)" }}>
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📋</div>
          <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.3rem", marginBottom: ".5rem", color: "#2c2c2a" }}>No Missions Found</h3>
          <p style={{ color: "#8d9aaa" }}>{error}</p>
        </div>
      )}

      {!isLoading && filteredMissions.length === 0 && missions.length > 0 && (
        <p style={{ textAlign: "center", color: "#8d9aaa", padding: "2rem" }}>No missions match the selected filter.</p>
      )}

      {/* Missions grid */}
      {!isLoading && filteredMissions.length > 0 && (
        <>
          <div className="results-count" style={{ marginBottom: "1rem" }}>{filteredMissions.length} mission{filteredMissions.length !== 1 ? "s" : ""}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px,1fr))", gap: "1.5rem" }}>
            {filteredMissions.map((m) => {
              const statusLabel = getStatusLabel(m.status);
              const pillCls = getStatusPillClass(statusLabel);
              return (
                <article key={m.id} className="section-card" style={{ borderRadius: 24, transition: "all .25s ease", display: "flex", flexDirection: "column", gap: "0.8rem" }}
                  onMouseOver={e => e.currentTarget.style.transform = "translateY(-4px)"}
                  onMouseOut={e => e.currentTarget.style.transform = "translateY(0)"}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span style={{ fontSize: ".72rem", color: "#aaa", fontWeight: 600 }}>#{m.id}</span>
                    <span className={`status-pill ${pillCls}`}>
                      <span className="pill-dot"></span>
                      {statusLabel}
                    </span>
                  </div>
                  <h3 style={{ fontFamily: "Poppins,sans-serif", fontSize: "1.05rem", fontWeight: 800, color: "#2c2c2a", margin: 0 }}>
                    {m.foodType || "Donation"}
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: ".3rem" }}>
                    <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".5rem" }}>
                      <i className="fas fa-weight-hanging" style={{ color: "#F4A623", width: 14, textAlign: "center" }}></i>
                      <strong style={{ color: "#2c2c2a" }}>{m.quantity || "-"}</strong>
                    </div>
                    <div style={{ fontSize: ".82rem", color: "#6c757d", display: "flex", alignItems: "center", gap: ".5rem" }}>
                      <i className="fas fa-map-marker-alt" style={{ color: "#F4A623", width: 14, textAlign: "center" }}></i>
                      {m.pickupLocation || "-"}
                    </div>
                  </div>
                  <div style={{ marginTop: "auto", paddingTop: ".8rem", borderTop: "1px solid rgba(44,44,42,0.08)" }}>
                    <Link
                      to={`/volunteer/missions/${m.id}`}
                      state={{ mission: m }}
                      className="btn-xs"
                      style={{ textDecoration: "none", background: "#F4A623" }}
                    >
                      View Details →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
