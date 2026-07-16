import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./DonorDashboard.css";

const LOCAL_DONATIONS_KEY = "donor.localDonations";

function getLocalDonations() {
  try {
    const raw = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DonorDashboard() {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    setDonations(getLocalDonations());
  }, []);

  // Compute metrics
  const total = donations.length;
  const active = donations.filter(
    (d) =>
      d.status === "Pending" ||
      d.status === "Accepted" ||
      d.status === "Assigned" ||
      d.status === "Picked Up"
  ).length;
  const lives = donations.filter((d) => d.status === "Delivered").length;

  // Get 3 most recent donations
  const recent = donations.slice(0, 3);

  const getStatusClass = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "pending") return "status-pending";
    if (s === "accepted") return "status-accepted";
    if (s === "assigned") return "status-assigned";
    if (s === "picked up" || s === "pickedup") return "status-picked-up";
    if (s === "delivered") return "status-delivered";
    if (s === "cancelled") return "status-cancelled";
    return "status-pending";
  };

  return (
    <main className="dd-page">
      <div className="dd-inner">
        <header className="dd-page-header">
          <h1>Donor <em>Dashboard</em></h1>
          <p>Track your surplus donations, impact metrics, and manage contributions.</p>
        </header>

        {/* Stats Grid */}
        <section className="dd-stats-grid">
          <div className="stat-card stat-card-dark">
            <div className="stat-icon">📦</div>
            <div className="stat-number">{total}</div>
            <div className="stat-label">Total Contributions</div>
          </div>
          <div className="stat-card stat-card-amber">
            <div className="stat-icon">⏳</div>
            <div className="stat-number">{active}</div>
            <div className="stat-label">Active Items</div>
          </div>
          <div className="stat-card stat-card-green">
            <div className="stat-icon">🌿</div>
            <div className="stat-number">{lives}</div>
            <div className="stat-label">Lives Impacted</div>
          </div>
        </section>

        {/* Section Heading Row */}
        <div className="dd-section-row">
          <h2>📦 Recent Donations</h2>
          <div className="dd-actions">
            <Link to="/donor/donations" className="btn-dd-secondary">My Donations</Link>
            <Link to="/donor/create" className="btn-dd-primary">+ New Donation</Link>
          </div>
        </div>

        {/* Recent Donations Grid */}
        {recent.length === 0 ? (
          <div className="dd-empty">
            <h3>No donations yet</h3>
            <p>Your recent contributions will appear here. Create your first donation to get started.</p>
          </div>
        ) : (
          <div className="dd-donation-grid">
            {recent.map((d) => (
              <div className="donor-card" key={d.id}>
                <div className="donor-card-top">
                  <span className="card-id">{d.id}</span>
                  <span className={`card-badge ${getStatusClass(d.status)}`}>{d.status}</span>
                </div>
                <h3>{d.foodType}</h3>
                <div className="donor-meta">
                  <span><i className="fas fa-weight-hanging"></i> {d.quantity}</span>
                  <span><i className="fas fa-calendar"></i> {new Date(d.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="donor-card-footer">
                  <Link to={`/donor/donations/${d.id}`} state={{ donation: d }} className="btn-sm">
                    View Status
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

