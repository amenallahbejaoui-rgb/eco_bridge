import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";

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

export default function BrowseDonations() {
  const [donations, setDonations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterQuantity, setFilterQuantity] = useState("");
  const [selectedMapMarker, setSelectedMapMarker] = useState(null);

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
        setError(
          typeof apiMessage === "string" && apiMessage.trim()
            ? apiMessage
            : "Could not load available donations."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDonations = donations.filter((d) => {
    const typeMatch = !filterType || d.foodType?.toLowerCase().includes(filterType.toLowerCase());
    const qtyMatch = !filterQuantity || d.quantity?.toLowerCase().includes(filterQuantity.toLowerCase());
    return typeMatch && qtyMatch;
  });

  return (
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Charity space</p>
        <h1 style={styles.title}>Browse donations</h1>
        <p style={styles.subtitle}>
          Browse all open donations and accept those that match your charity's needs.
        </p>

        <div style={styles.actions}>
          <Link to="/charity" style={styles.secondaryAction}>
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={loadDonations}
            style={styles.refreshAction}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Filters */}
        <div style={styles.filterSection}>
          <input
            type="text"
            placeholder="Filter by food type..."
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={styles.filterInput}
          />
          <input
            type="text"
            placeholder="Filter by quantity..."
            value={filterQuantity}
            onChange={(e) => setFilterQuantity(e.target.value)}
            style={styles.filterInput}
          />
        </div>

        {isLoading && <p style={styles.info}>Loading donations...</p>}
        {!isLoading && error && <p style={styles.infoBanner}>{error}</p>}
        {!isLoading && donations.length === 0 && (
          <p style={styles.info}>No donations available at the moment. Check back soon!</p>
        )}
        {!isLoading && filteredDonations.length === 0 && donations.length > 0 && (
          <p style={styles.info}>No donations match your filters.</p>
        )}

        {!isLoading && filteredDonations.length > 0 && (
          <>
            {/* Map Section */}
            <div style={styles.mapSection}>
              <h2 style={styles.sectionTitle}>Donation locations</h2>
              <div style={styles.mapContainer}>
                <iframe
                  title="Donation locations map"
                  width="100%"
                  height="300"
                  style={{ border: 0, borderRadius: "8px" }}
                  src="https://www.google.com/maps/embed?pb=!1m0!1m0!1m0!1m0!1m0!1m0!1m0!1m0!1m0!"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <p style={styles.mapNote}>
                  Interactive map showing all available donation pickup locations
                </p>
              </div>
            </div>

            {/* Donations Grid */}
            <div style={styles.grid}>
              {filteredDonations.map((d) => (
                <article key={d.id} style={styles.itemCard}>
                  <h3 style={styles.itemTitle}>{d.foodType || "Donation"}</h3>
                  <p style={styles.row}>
                    <span style={styles.label}>Quantity:</span> {d.quantity || "-"}
                  </p>
                  <p style={styles.row}>
                    <span style={styles.label}>Expiry:</span> {formatDate(d.expiryDate)}
                  </p>
                  <p style={styles.row}>
                    <span style={styles.label}>Pickup:</span> {d.pickupLocation || "-"}
                  </p>
                  <p style={styles.row}>
                    <span style={styles.label}>Status:</span> {getStatusLabel(d.status)}
                  </p>
                  <Link
                    to={`/charity/browse/${d.id}`}
                    state={{ donation: d }}
                    style={styles.viewAction}
                  >
                    View details
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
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
    marginBottom: "20px",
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
  filterSection: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap"
  },
  filterInput: {
    padding: "10px 12px",
    fontSize: "14px",
    border: "1px solid #D8F3DC",
    borderRadius: "6px",
    background: "#f8fafc",
    color: "#333",
    flexGrow: 1,
    minWidth: "160px"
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
  mapSection: {
    marginBottom: "28px"
  },
  sectionTitle: {
    margin: "0 0 16px 0",
    fontSize: "18px",
    fontWeight: 600,
    color: "#1B4332"
  },
  mapContainer: {
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #E5E7EB"
  },
  mapNote: {
    margin: "12px 0 0 0",
    fontSize: "12px",
    color: "#999",
    fontStyle: "italic"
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
