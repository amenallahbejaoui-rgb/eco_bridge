import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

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

export default function MyDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLocalDonations = () => {
      setIsLoading(true);
      setError("");
      const localDonations = getLocalDonations();
      setDonations(localDonations);
      
      if (localDonations.length === 0) {
        setError("No donations yet. Create your first donation to get started.");
      }
      setIsLoading(false);
    };

    loadLocalDonations();
  }, []);

  return (
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Donor space</p>
        <h1 style={styles.title}>My donations</h1>
        <p style={styles.subtitle}>Review your donation requests and their latest status.</p>

        <div style={styles.actions}>
          <Link to="/donor" style={styles.secondaryAction}>Back to dashboard</Link>
          <Link to="/donor/create" style={styles.primaryAction}>Create donation</Link>
         
         
        </div>

        {isLoading && <p style={styles.info}>Loading donations...</p>}
        {!isLoading && error && <p style={styles.infoBanner}>{error}</p>}
        {!isLoading && donations.length === 0 && (
          <p style={styles.info}>No donations found yet.</p>
        )}

        {!isLoading && donations.length > 0 && (
          <div style={styles.grid}>
            {donations.map((d) => (
              <article key={d.id} style={styles.itemCard}>
                <h3 style={styles.itemTitle}>{d.foodType}</h3>
                <p style={styles.row}><span style={styles.label}>Quantity:</span> {d.quantity}</p>
                <p style={styles.row}><span style={styles.label}>Expiry:</span> {formatDate(d.expiryDate)}</p>
                <p style={styles.row}><span style={styles.label}>Pickup:</span> {d.pickupLocation || "-"}</p>
                <p style={styles.row}><span style={styles.label}>Status:</span> {getStatusLabel(d.status)}</p>
                <Link to={`/donor/donations/${d.id}`} state={{ donation: d }} style={styles.viewAction}>
                  View details
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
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
    margin: "10px 0 10px",
    fontSize: "32px",
    color: "#1B4332"
  },
  subtitle: {
    margin: 0,
    color: "#374151",
    lineHeight: 1.6
  },
  actions: {
    marginTop: "18px",
    display: "flex",
    flexWrap: "wrap",
    gap: "10px"
  },
  primaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#1B4332",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700
  },
  syncButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#fff",
    color: "#1B4332",
    border: "1px solid rgba(45, 106, 79, 0.35)",
    fontWeight: 700,
    cursor: "pointer"
  },
  secondaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#D8F3DC",
    color: "#1B4332",
    textDecoration: "none",
    fontWeight: 700
  },
  info: {
    marginTop: "16px",
    color: "#374151"
  },
  infoBanner: {
    marginTop: "16px",
    color: "#1B4332",
    background: "#D8F3DC",
    border: "1px solid rgba(45, 106, 79, 0.2)",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "14px"
  },
  error: {
    marginTop: "16px",
    color: "#EF4444"
  },
  grid: {
    marginTop: "18px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "12px"
  },
  itemCard: {
    border: "1px solid rgba(45, 106, 79, 0.16)",
    borderRadius: "14px",
    padding: "14px"
  },
  itemTitle: {
    margin: "0 0 8px",
    color: "#1B4332"
  },
  row: {
    margin: "6px 0",
    color: "#374151",
    fontSize: "14px"
  },
  label: {
    fontWeight: 700
  },
  viewAction: {
    marginTop: "10px",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "36px",
    padding: "0 12px",
    borderRadius: "999px",
    background: "#1B4332",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700,
    fontSize: "13px"
  }
};