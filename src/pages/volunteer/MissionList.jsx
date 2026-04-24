import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { api } from "../../services/api";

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

function setLocalMissions(missions) {
  localStorage.setItem(LOCAL_MISSIONS_KEY, JSON.stringify(missions));
}

export default function MissionList() {
  const volunteerId = useAuthStore((s) => s.userId);
  const [missions, setMissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all"); // all, assigned, picked-up, delivered

  useEffect(() => {
    loadMissions();
  }, [volunteerId]);

  const loadMissions = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Backend does not have GET /Donation endpoint
      // Missions are populated via assignment and status update operations
      // Use localStorage cache for volunteer's assigned missions
      const localMissions = getLocalMissions();
      setMissions(localMissions);

      if (localMissions.length === 0) {
        setError("No missions assigned yet. Check back after admin assigns you donations.");
      }
    } catch (err) {
      setError("Could not load missions.");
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

  return (
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Volunteer space</p>
        <h1 style={styles.title}>My missions</h1>
        <p style={styles.subtitle}>Track your assigned pickups and deliveries.</p>

        <div style={styles.actions}>
          <Link to="/volunteer" style={styles.secondaryAction}>Back to dashboard</Link>
          <button
            type="button"
            onClick={loadMissions}
            style={styles.refreshAction}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Filters */}
        <div style={styles.filterGroup}>
          {["all", "assigned", "picked-up", "delivered"].map((f) => (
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

        {isLoading && <p style={styles.info}>Loading your missions...</p>}
        {!isLoading && error && <p style={styles.infoBanner}>{error}</p>}
        {!isLoading && missions.length === 0 && (
          <p style={styles.info}>No missions assigned yet. Check back soon!</p>
        )}
        {!isLoading && filteredMissions.length === 0 && missions.length > 0 && (
          <p style={styles.info}>No missions match the selected filter.</p>
        )}

        {!isLoading && filteredMissions.length > 0 && (
          <div style={styles.grid}>
            {filteredMissions.map((m) => (
              <article key={m.id} style={styles.itemCard}>
                <h3 style={styles.itemTitle}>{m.foodType || "Donation"}</h3>
                <p style={styles.row}>
                  <span style={styles.label}>Quantity:</span> {m.quantity || "-"}
                </p>
                <p style={styles.row}>
                  <span style={styles.label}>Pickup:</span> {m.pickupLocation || "-"}
                </p>
                <p style={styles.row}>
                  <span style={styles.label}>Status:</span> {getStatusLabel(m.status)}
                </p>
                <Link
                  to={`/volunteer/missions/${m.id}`}
                  state={{ mission: m }}
                  style={styles.viewAction}
                >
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
  viewAction: {
    display: "inline-block",
    marginTop: "12px",
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#52B788",
    color: "#fff",
    borderRadius: "6px",
    textDecoration: "none",
    cursor: "pointer",
    transition: "all 0.2s"
  }
};
