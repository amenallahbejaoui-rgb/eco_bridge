import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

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
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Charity space</p>
        <h1 style={styles.title}>Accepted donations</h1>
        <p style={styles.subtitle}>
          Track real-time status of all donations your charity has accepted.
        </p>

        <div style={styles.actions}>
          <Link to="/charity" style={styles.secondaryAction}>
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={loadAcceptedDonations}
            style={styles.refreshAction}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Filters */}
        <div style={styles.filterGroup}>
          {["all", "accepted", "assigned", "picked-up", "delivered"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                ...styles.filterButton,
                ...(filter === f ? styles.filterButtonActive : {})
              }}
            >
              {f === "all" ? "All" : f === "picked-up" ? "Picked Up" : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {isLoading && <p style={styles.info}>Loading your accepted donations...</p>}
        {!isLoading && error && <p style={styles.infoBanner}>{error}</p>}
        {!isLoading && donations.length === 0 && (
          <p style={styles.info}>You haven't accepted any donations yet. Start by browsing the catalog!</p>
        )}
        {!isLoading && filteredDonations.length === 0 && donations.length > 0 && (
          <p style={styles.info}>No donations match the selected filter.</p>
        )}

        {!isLoading && filteredDonations.length > 0 && (
          <div style={styles.grid}>
            {filteredDonations.map((d) => (
              <article key={d.id} style={styles.itemCard}>
                <h3 style={styles.itemTitle}>{d.foodType || "Donation"}</h3>
                <p style={styles.row}>
                  <span style={styles.label}>Quantity:</span> {d.quantity || "-"}
                </p>
                <p style={styles.row}>
                  <span style={styles.label}>Pickup:</span> {d.pickupLocation || "-"}
                </p>
                <p style={styles.row}>
                  <span style={styles.label}>Expiry:</span> {formatDate(d.expiryDate)}
                </p>
                <StatusBadge status={getStatusLabel(d.status)} />
                <p style={styles.timeline}>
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
  let bgColor = "#E5E7EB";
  let textColor = "#666";

  switch (status) {
    case "Accepted":
      bgColor = "#DBEAFE";
      textColor = "#1E40AF";
      break;
    case "Assigned":
      bgColor = "#FEF3C7";
      textColor = "#92400E";
      break;
    case "Picked Up":
      bgColor = "#C7D2FE";
      textColor = "#3730A3";
      break;
    case "Delivered":
      bgColor = "#D1FAE5";
      textColor = "#065F46";
      break;
    default:
      break;
  }

  return (
    <span
      style={{
        display: "inline-block",
        marginTop: "8px",
        padding: "4px 8px",
        fontSize: "11px",
        fontWeight: 600,
        textTransform: "uppercase",
        background: bgColor,
        color: textColor,
        borderRadius: "4px"
      }}
    >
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

const styles = {
  page: {
    minHeight: "calc(100vh - 88px)",
    padding: "24px",
    background: "linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 55%, #B7E4C7 100%)"
  },
  cardWrap: {
    maxWidth: "980px",
    margin: "0 auto",
    background: "#fff",
    borderRadius: "20px",
    padding: "28px",
    border: "1px solid rgba(45, 106, 79, 0.12)",
    boxShadow: "0 20px 60px rgba(27, 67, 50, 0.12)"
  },
  kicker: {
    margin: 0,
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    color: "#2D6A4F"
  },
  title: {
    margin: "8px 0 0 0",
    fontSize: "28px",
    fontWeight: 700,
    color: "#1B4332"
  },
  subtitle: {
    margin: "8px 0 20px 0",
    fontSize: "16px",
    fontWeight: 400,
    color: "#666"
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginBottom: "24px",
    flexWrap: "wrap"
  },
  secondaryAction: {
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "1px solid #2D6A4F",
    borderRadius: "8px",
    background: "#fff",
    color: "#2D6A4F",
    cursor: "pointer",
    textDecoration: "none",
    display: "inline-flex",
    alignItems: "center",
    transition: "all 0.2s"
  },
  refreshAction: {
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "none",
    borderRadius: "8px",
    background: "#52B788",
    color: "#fff",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  filterGroup: {
    display: "flex",
    gap: "8px",
    marginBottom: "20px",
    flexWrap: "wrap"
  },
  filterButton: {
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    border: "1px solid #D8F3DC",
    borderRadius: "6px",
    background: "#f8fafc",
    color: "#666",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  filterButtonActive: {
    background: "#52B788",
    color: "#fff",
    borderColor: "#2D6A4F"
  },
  info: {
    padding: "16px",
    fontSize: "14px",
    color: "#666",
    textAlign: "center"
  },
  infoBanner: {
    padding: "16px",
    background: "#FEF3C7",
    border: "1px solid #FBBF24",
    borderRadius: "8px",
    color: "#92400E",
    marginBottom: "16px",
    fontSize: "14px"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px"
  },
  itemCard: {
    padding: "16px",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    background: "#fafafa",
    transition: "all 0.2s"
  },
  itemTitle: {
    margin: "0 0 12px 0",
    fontSize: "16px",
    fontWeight: 600,
    color: "#1B4332"
  },
  row: {
    margin: "8px 0",
    fontSize: "14px",
    color: "#666"
  },
  label: {
    fontWeight: 600,
    color: "#374151"
  },
  timeline: {
    margin: "12px 0 0 0",
    fontSize: "12px",
    lineHeight: 1.5
  }
};
