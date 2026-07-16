import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { api } from "../../services/api";
import "./charity.css";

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
      <main className="charity-page">
        <section className="charity-card-wrap">
          <p className="charity-kicker">Donation detail</p>
          <h1 className="charity-title">Donation not found</h1>
          <p className="charity-subtitle">This donation is not available in the current list.</p>
          <Link to="/charity/browse" className="charity-secondary-action">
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
    <main className="charity-page">
      <section className="charity-card-wrap">
        <p className="charity-kicker">Donation detail</p>
        <h1 className="charity-title">{donation.foodType || "Donation"}</h1>

        {/* Photo */}
        {donation.imageUrl && (
          <div className="charity-photo-section">
            <img
              src={donation.imageUrl}
              alt={donation.foodType}
              className="charity-photo"
              onError={(e) => (e.target.style.display = "none")}
            />
          </div>
        )}

        {/* Meta Info */}
        <div className="charity-meta-grid">
          <p className="charity-row">
            <span className="charity-label">Quantity:</span> {donation.quantity || "-"}
          </p>
          <p className="charity-row">
            <span className="charity-label">Expiry date:</span> {formatDate(donation.expiryDate)}
          </p>
          <p className="charity-row">
            <span className="charity-label">Pickup location:</span> {pickupAddress}
          </p>
          <p className="charity-row">
            <span className="charity-label">Donor:</span> {donorName}
          </p>
          <p className="charity-row">
            <span className="charity-label">Posted:</span> {formatDate(donation.createdAt)}
          </p>
          <p className="charity-row">
            <span className="charity-label">Status:</span> {statusLabel}
          </p>
        </div>

        {/* Map Section */}
        <section className="charity-maps-section">
          <h2 className="charity-section-title">Pickup location</h2>
          <div className="charity-map-container">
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
            <p className="charity-map-note">
              Note: Map is for reference. Please verify the exact address and donor contact details.
            </p>
          </div>
        </section>

        {notice && (
          <p className={`charity-notice${notice.includes("successfully") ? " charity-notice-success" : ""}`}>
            {notice}
          </p>
        )}

        {/* Action Buttons */}
        <div className="charity-actions">
          <Link to="/charity/browse" className="charity-secondary-action">
            Back to browse
          </Link>
          {canAccept && (
            <button
              type="button"
              className="charity-primary-action"
              onClick={handleAccept}
              disabled={isAccepting}
            >
              {isAccepting ? "Accepting..." : "Accept donation"}
            </button>
          )}
          {!canAccept && (
            <p className="charity-muted">
              This donation is no longer available (current status: {statusLabel.toLowerCase()}).
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

