import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./charity.css";

const LOCAL_ACCEPTED_KEY = "charity.acceptedDonations";

function getLocalAcceptedDonations() {
  try {
    const raw = localStorage.getItem(LOCAL_ACCEPTED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getStatusLabel(status) {
  if (typeof status === "string") {
    return status;
  }

  switch (Number(status)) {
    case 0:
      return "Pending";
    case 1:
      return "Accepted";
    case 2:
      return "Assigned";
    case 3:
      return "Picked Up";
    case 4:
      return "Delivered";
    case 5:
      return "Cancelled";
    default:
      return String(status ?? "Unknown");
  }
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

export default function AcceptedDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, accepted, assigned, picked-up, delivered

  const loadAcceptedDonations = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      // Backend does not have GET /Donation endpoint
      // Load accepted donations from localStorage cache
      const localDonations = getLocalAcceptedDonations();
      setDonations(localDonations);

      if (localDonations.length === 0) {
        setError("No accepted donations yet. Browse and accept donations to see them here.");
      }
    } catch (err) {
      setError("Could not load accepted donations.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAcceptedDonations();
  }, [loadAcceptedDonations]);

  const filteredDonations = donations.filter((d) => {
    if (filter === "all") return true;
    if (filter === "accepted") return getStatusLabel(d.status) === "Accepted";
    if (filter === "assigned") return getStatusLabel(d.status) === "Assigned";
    if (filter === "picked-up") return getStatusLabel(d.status) === "Picked Up";
    if (filter === "delivered") return getStatusLabel(d.status) === "Delivered";
    return true;
  });

  return (
    <main className="charity-page">
      <section className="charity-card-wrap">
        <p className="charity-kicker">Charity space</p>
        <h1 className="charity-title">Accepted donations</h1>
        <p className="charity-subtitle">
          Track real-time status of all donations your charity has accepted.
        </p>

        <div className="charity-actions">
          <Link to="/charity" className="charity-secondary-action">
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={loadAcceptedDonations}
            className="charity-refresh-action"
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Filters */}
        <div className="charity-filter-group">
          {["all", "accepted", "assigned", "picked-up", "delivered"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`charity-filter-button${filter === f ? " charity-filter-button-active" : ""}`}
            >
              {f === "all" ? "All" : f === "picked-up" ? "Picked Up" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {isLoading && <p className="charity-info">Loading your accepted donations...</p>}
        {!isLoading && error && <p className="charity-info-banner">{error}</p>}
        {!isLoading && donations.length === 0 && (
          <p className="charity-info">You haven't accepted any donations yet. Start by browsing the catalog!</p>
        )}
        {!isLoading && filteredDonations.length === 0 && donations.length > 0 && (
          <p className="charity-info">No donations match the selected filter.</p>
        )}

        {!isLoading && filteredDonations.length > 0 && (
          <div className="charity-grid">
            {filteredDonations.map((d) => (
              <article key={d.id} className="charity-item-card">
                <h3 className="charity-item-title">{d.foodType || "Donation"}</h3>
                <p className="charity-row">
                  <span className="charity-label">Quantity:</span> {d.quantity || "-"}
                </p>
                <p className="charity-row">
                  <span className="charity-label">Pickup:</span> {d.pickupLocation || "-"}
                </p>
                <p className="charity-row">
                  <span className="charity-label">Expiry:</span> {formatDate(d.expiryDate)}
                </p>
                <StatusBadge status={getStatusLabel(d.status)} />
                <p className="charity-timeline">
                  <StatusTimeline status={getStatusLabel(d.status)} />
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

function StatusBadge({ status }) {
  let badgeClass = "charity-status-badge";

  switch (status) {
    case "Accepted":
      badgeClass += " charity-status-badge-accepted";
      break;
    case "Assigned":
      badgeClass += " charity-status-badge-assigned";
      break;
    case "Picked Up":
      badgeClass += " charity-status-badge-picked-up";
      break;
    case "Delivered":
      badgeClass += " charity-status-badge-delivered";
      break;
    default:
      break;
  }

  return (
    <span className={badgeClass}>
      {status}
    </span>
  );
}

function StatusTimeline({ status }) {
  const steps = ["Accepted", "Assigned", "Picked Up", "Delivered"];
  const currentIndex = steps.findIndex((s) => s === status);

  return (
    <span style={{ fontSize: "12px", color: "#999" }}>
      {steps.map((step, index) => (
        <span key={step}>
          <span
            style={{
              color: index <= currentIndex ? "#52B788" : "#D1D5DB",
              fontWeight: index <= currentIndex ? 600 : 400
            }}
          >
            {step}
          </span>
          {index < steps.length - 1 && <span style={{ margin: "0 6px", color: "#D1D5DB" }}>→</span>}
        </span>
      ))}
    </span>
  );
}

