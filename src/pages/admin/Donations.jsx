import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";
import "./Dashboard.css";

const STATUS_CLASSES = {
  pending: "status-pending",
  accepted: "status-accepted",
  assigned: "status-assigned",
  "picked up": "status-picked-up",
  delivered: "status-delivered",
  cancelled: "status-cancelled",
};

function statusClass(s) {
  return STATUS_CLASSES[String(s || "").toLowerCase()] || "status-pending";
}

export default function AdminDonations() {
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingDonations, setLoadingDonations] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const statItems = useMemo(() => {
    if (!stats) return [];
    return [
      { label: "Total Donations", value: stats.totalDonations ?? 0, cls: "status-pending" },
      { label: "Pending", value: stats.pendingDonations ?? 0, cls: "status-pending" },
      { label: "Accepted", value: stats.acceptedDonations ?? 0, cls: "status-accepted" },
      { label: "Picked Up", value: stats.pickedUpDonations ?? 0, cls: "status-picked-up" },
      { label: "Delivered", value: stats.deliveredDonations ?? 0, cls: "status-delivered" },
      { label: "Cancelled", value: stats.cancelledDonations ?? 0, cls: "status-cancelled" },
    ];
  }, [stats]);

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    setError("");
    try {
      const res = await api.get("/api/admin/stats");
      setStats(res.data?.value ?? res.data ?? null);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setError(typeof msg === "string" && msg.trim() ? msg : "Could not load donation overview.");
      setStats(null);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadDonations = useCallback(async () => {
    setLoadingDonations(true);
    try {
      const res = await api.get("/api/admin/donations");
      setDonations(Array.isArray(res.data) ? res.data : res.data?.value ?? []);
    } catch {
      setDonations([]);
    } finally {
      setLoadingDonations(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
    loadDonations();
  }, [loadStats, loadDonations]);

  const filteredDonations = donations.filter((d) => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q || d.foodType?.toLowerCase().includes(q) || String(d.id).includes(q) || d.pickupLocation?.toLowerCase().includes(q);
    const matchStatus = statusFilter === "all" || String(d.status).toLowerCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Donation <em>Management</em></h1>
          <p>Global view of all donations across all statuses and donors.</p>
        </div>
        <button type="button" className="btn-xs" style={{ background: "var(--admin, #7C3AED)" }} onClick={() => { loadStats(); loadDonations(); }}>
          Refresh
        </button>
      </div>

      {error && (
        <div style={{ marginBottom: "1rem", padding: "0.85rem 1.1rem", background: "#fff3cd", borderRadius: "12px", fontSize: "0.9rem", color: "#856404", border: "1px solid rgba(244,166,35,0.3)", fontWeight: 600 }}>
          {error}
        </div>
      )}

      {/* KPI Stats */}
      {!loadingStats && stats && (
        <div className="kpi-grid" style={{ marginBottom: "2rem" }}>
          {statItems.map((item) => (
            <div key={item.label} className="kpi-card">
              <div>
                <div className="kpi-number">{item.value}</div>
                <div className="kpi-label">{item.label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", alignItems: "center" }}>
          <div className="search-bar">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search food type, ID, address…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: "0.5rem 1rem", borderRadius: "40px", border: "1.5px solid rgba(44,44,42,0.08)", fontFamily: "inherit", fontWeight: 600, color: "#6c757d", background: "#f9f9f9", cursor: "pointer", outline: "none" }}
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="assigned">Assigned</option>
            <option value="picked up">Picked Up</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <span className="results-count" style={{ fontSize: "0.83rem", color: "#8d9aaa", fontWeight: 600 }}>
          {filteredDonations.length} donations
        </span>
      </div>

      {/* Donations Grid */}
      {loadingDonations && <p style={{ color: "#8d9aaa", textAlign: "center", padding: "2rem" }}>Loading donations…</p>}
      {!loadingDonations && filteredDonations.length === 0 && (
        <div className="empty-state" style={{ textAlign: "center", padding: "4rem", color: "#8d9aaa", background: "#fff", borderRadius: "24px", border: "1px solid rgba(44,44,42,0.08)" }}>
          <h3 style={{ fontFamily: "Poppins, sans-serif", fontSize: "1.2rem", marginBottom: "0.5rem", color: "#2c2c2a" }}>No Donations Found</h3>
          <p>Try adjusting your search or filter.</p>
        </div>
      )}
      {!loadingDonations && filteredDonations.length > 0 && (
        <div className="donations-grid">
          {filteredDonations.map((d) => (
            <div key={d.id} className="d-card">
              <div className="d-card-top">
                <span className="d-id">#{d.id}</span>
                <span className={`badge ${statusClass(d.status)}`}>{d.status}</span>
              </div>
              <div className="d-food">{d.foodType}</div>
              <div className="d-meta">
                <span>📦 {d.quantity}</span>
                <span>📍 {d.pickupLocation || "-"}</span>
              </div>
              <div className="d-assign">
                <span>Donor: <strong>{d.donorName || `ID: ${d.donorId}`}</strong></span>
                {d.charityName && <span>Charity: <strong>{d.charityName}</strong></span>}
              </div>
              <div className="d-footer">
                <span className="d-date">{new Date(d.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
