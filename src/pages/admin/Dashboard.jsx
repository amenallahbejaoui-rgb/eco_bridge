import { useEffect, useState } from "react";
import { api } from "../../services/api";
import "./Dashboard.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/api/admin/stats");
        setStats(res.data?.value ?? res.data ?? null);
      } catch (err) {
        const msg = err?.response?.data?.message || err?.response?.data;
        setError(typeof msg === "string" && msg.trim() ? msg : "Could not load admin statistics.");
      }
    };
    fetchStats();
  }, []);

  if (error)
    return (
      <main className="container">
        <p className="dash-error">{error}</p>
      </main>
    );

  if (!stats)
    return (
      <main className="container">
        <p className="dash-loading">Loading platform statistics…</p>
      </main>
    );

  const totalDonations = Number(stats.totalDonations ?? stats.total ?? 0);
  const completedDeliveries = Number(stats.completedDeliveries ?? stats.completed ?? 0);
  const activeVolunteers = Number(stats.activeVolunteers ?? stats.totalVolunteers ?? stats.volunteers ?? 0);
  const pendingDonations = Number(stats.pendingDonations ?? 0);
  const acceptedDonations = Number(stats.acceptedDonations ?? 0);
  const cancelledDonations = Number(stats.cancelledDonations ?? 0);

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Admin <em>Dashboard</em></h1>
          <p>Platform overview — real-time KPIs and activity feed.</p>
        </div>
        <div style={{ fontSize: "0.85rem", color: "#8d9aaa" }}>
          🕐 Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI grid */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-icon purple">📦</div>
          <div>
            <div className="kpi-number">{totalDonations}</div>
            <div className="kpi-label">Total Donations</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon gold">⏳</div>
          <div>
            <div className="kpi-number">{pendingDonations}</div>
            <div className="kpi-label">Pending</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon blue">✅</div>
          <div>
            <div className="kpi-number">{acceptedDonations}</div>
            <div className="kpi-label">Accepted</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon green">🚚</div>
          <div>
            <div className="kpi-number">{completedDeliveries}</div>
            <div className="kpi-label">Completed Deliveries</div>
            {completedDeliveries > 0 && <div className="kpi-trend up">↑ Active</div>}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon purple">🙋</div>
          <div>
            <div className="kpi-number">{activeVolunteers}</div>
            <div className="kpi-label">Active Volunteers</div>
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-icon red">❌</div>
          <div>
            <div className="kpi-number">{cancelledDonations}</div>
            <div className="kpi-label">Cancelled</div>
          </div>
        </div>
      </div>

      {/* Status breakdown section card */}
      <div className="section-card dash-summary-card">
        <div className="section-title">
          <span>📊 Status Breakdown</span>
        </div>
        <div className="dash-breakdown-grid">
          {[
            { label: "Pending",   value: pendingDonations,   cls: "status-pending" },
            { label: "Accepted",  value: acceptedDonations,  cls: "status-accepted" },
            { label: "Delivered", value: completedDeliveries, cls: "status-delivered" },
            { label: "Cancelled", value: cancelledDonations, cls: "status-cancelled" },
          ].map((item) => (
            <div key={item.label} className="dash-breakdown-item">
              <span className={`badge ${item.cls}`}>{item.label}</span>
              <span className="dash-breakdown-count">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}