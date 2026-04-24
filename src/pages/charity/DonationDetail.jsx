import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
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

export default function DonationDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [isAccepting, setIsAccepting] = useState(false);
  const [notice, setNotice] = useState("");

  const donation = useMemo(() => {
    const localBrowse = getLocalBrowseDonations();
    const byRouteState = location.state?.donation;
    if (byRouteState && String(byRouteState.id) === String(id)) {
      return byRouteState;
    }

    return localBrowse.find((item) => String(item.id) === String(id)) ?? null;
  }, [id, location.state]);

  if (!donation) {
    return (
      <main style={styles.page}>
        <section style={styles.card}>
          <p style={styles.kicker}>Donation detail</p>
          <h1 style={styles.title}>Donation not found</h1>
          <p style={styles.text}>This donation is not available in the current list.</p>
          <Link to="/charity/browse" style={styles.secondaryAction}>
            Back to browse
          </Link>
        </section>
      </main>
    );
  }

  const donorName = donation.donorName || donation.donor?.name || "Unknown donor";
  const pickupAddress = donation.pickupLocation || "No address provided";
  const statusLabel = getStatusLabel(donation.status);

  const handleAccept = async () => {
    if (isAccepting) return;
    setIsAccepting(true);
    setNotice("");

    try {
      const res = await api.post(`/Charity/accept/${id}`);
      setNotice("Donation accepted successfully! Redirecting to your accepted donations...");

      setTimeout(() => {
        navigate("/charity/donations");
      }, 1500);
    } catch (err) {
      const apiMessage = err?.response?.data?.message || err?.response?.data;
      setNotice(
        typeof apiMessage === "string" && apiMessage.trim()
          ? apiMessage
          : "Could not accept this donation. Please try again."
      );
    } finally {
      setIsAccepting(false);
    }
  };

  const canAccept = statusLabel === "Pending";

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>Donation detail</p>
        <h1 style={styles.title}>{donation.foodType || "Donation"}</h1>

        {/* Photo */}
        {donation.imageUrl && (
          <div style={styles.photoSection}>
            <img
              src={donation.imageUrl}
              alt={donation.foodType}
              style={styles.photo}
              onError={(e) => (e.target.style.display = "none")}
            />
          </div>
        )}

        {/* Meta Info */}
        <div style={styles.metaGrid}>
          <p style={styles.row}>
            <span style={styles.label}>Quantity:</span> {donation.quantity || "-"}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Expiry date:</span> {formatDate(donation.expiryDate)}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Pickup location:</span> {pickupAddress}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Donor:</span> {donorName}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Posted:</span> {formatDate(donation.createdAt)}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Status:</span> {statusLabel}
          </p>
        </div>

        {/* Map Section */}
        <section style={styles.mapsSection}>
          <h2 style={styles.sectionTitle}>Pickup location</h2>
          <div style={styles.mapContainer}>
            <iframe
              title="Pickup location map"
              width="100%"
              height="300"
              style={{ border: 0, borderRadius: "8px" }}
              src={`https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(
                pickupAddress
              )}&key=AIzaSyDummyKeyForDemo`}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p style={styles.mapNote}>
              Note: Map is for reference. Please verify the exact address and donor contact details.
            </p>
          </div>
        </section>

        {notice && (
          <p style={{ ...styles.notice, ...(notice.includes("successfully") ? styles.noticeSuccess : {}) }}>
            {notice}
          </p>
        )}

        {/* Action Buttons */}
        <div style={styles.actions}>
          <Link to="/charity/browse" style={styles.secondaryAction}>
            Back to browse
          </Link>
          {canAccept && (
            <button
              type="button"
              style={styles.primaryAction}
              onClick={handleAccept}
              disabled={isAccepting}
            >
              {isAccepting ? "Accepting..." : "Accept donation"}
            </button>
          )}
          {!canAccept && (
            <p style={styles.muted}>
              This donation is no longer available (current status: {statusLabel.toLowerCase()}).
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 88px)",
    padding: "24px",
    background: "linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 55%, #B7E4C7 100%)"
  },
  card: {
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
  text: {
    margin: "16px 0",
    fontSize: "16px",
    color: "#666"
  },
  photoSection: {
    marginBottom: "24px",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #E5E7EB"
  },
  photo: {
    width: "100%",
    height: "auto",
    maxHeight: "400px",
    objectFit: "cover",
    display: "block"
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "16px",
    marginBottom: "28px",
    padding: "16px",
    background: "#f9fafb",
    borderRadius: "12px",
    border: "1px solid #E5E7EB"
  },
  row: {
    margin: 0,
    fontSize: "14px",
    color: "#666",
    lineHeight: 1.5
  },
  label: {
    fontWeight: 600,
    color: "#374151"
  },
  mapsSection: {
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
  notice: {
    padding: "12px 16px",
    background: "#FEF3C7",
    border: "1px solid #FBBF24",
    borderRadius: "8px",
    color: "#92400E",
    fontSize: "14px",
    marginBottom: "16px"
  },
  noticeSuccess: {
    background: "#D1FAE5",
    border: "1px solid #6EE7B7",
    color: "#065F46"
  },
  actions: {
    display: "flex",
    gap: "12px",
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
  primaryAction: {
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
  muted: {
    fontSize: "14px",
    color: "#999"
  }
};
