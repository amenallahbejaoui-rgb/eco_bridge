import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";
import "./DonationDetails.css";

const LOCAL_DONATIONS_KEY = "donor.localDonations";

const STATUS_STEPS = [
  { label: "Pending",   desc: "Donation submitted and awaiting review." },
  { label: "Accepted",  desc: "A charity has accepted this donation." },
  { label: "Assigned",  desc: "A volunteer has been assigned for pickup." },
  { label: "Picked Up", desc: "Volunteer has collected the items." },
  { label: "Delivered", desc: "Donation delivered to the charity." },
];

function getLocalDonations() {
  try {
    const raw = localStorage.getItem(LOCAL_DONATIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setLocalDonations(donations) {
  localStorage.setItem(LOCAL_DONATIONS_KEY, JSON.stringify(donations));
}

function normalizeStatus(status) {
  if (typeof status === "string") return status;
  switch (Number(status)) {
    case 0: return "Pending";
    case 1: return "Accepted";
    case 2: return "Assigned";
    case 3: return "Picked Up";
    case 4: return "Delivered";
    case 5: return "Cancelled";
    default: return String(status ?? "Unknown");
  }
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

function getStatusClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "pending")   return "status-pending";
  if (s === "accepted")  return "status-accepted";
  if (s === "assigned")  return "status-assigned";
  if (s === "picked up") return "status-picked-up";
  if (s === "delivered") return "status-delivered";
  if (s === "cancelled") return "status-cancelled";
  return "status-pending";
}

export default function DonationDetails() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [isCancelling, setIsCancelling] = useState(false);
  const [notice, setNotice] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editForm, setEditForm] = useState({});

  const donation = useMemo(() => {
    const localDonations = getLocalDonations();
    const byRouteState = location.state?.donation;
    if (byRouteState && String(byRouteState.id) === String(id)) return byRouteState;
    return localDonations.find((item) => String(item.id) === String(id)) ?? null;
  }, [id, location.state]);

  const handleEditStart = () => {
    setEditForm({
      foodType: donation.foodType || "",
      quantity: donation.quantity || "",
      expiryDate: donation.expiryDate || "",
      pickupLocation: donation.pickupLocation || ""
    });
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (isSaving) return;
    setIsSaving(true);
    setNotice("");
    try {
      const payload = new FormData();
      payload.append("FoodType", editForm.foodType.trim());
      payload.append("Quantity", editForm.quantity.trim());
      payload.append("ExpiryDate", editForm.expiryDate);
      payload.append("PickupLocation", editForm.pickupLocation.trim());
      await api.put(`/Donation/${id}`, payload, { headers: { "Content-Type": "multipart/form-data" } });
      const updated = getLocalDonations().map((item) =>
        String(item.id) === String(id) ? { ...item, ...editForm } : item
      );
      setLocalDonations(updated);
      setNotice("Donation updated successfully.");
      setIsEditing(false);
    } catch (err) {
      const localItems = getLocalDonations();
      const existsLocally = localItems.some((item) => String(item.id) === String(id));
      if (existsLocally) {
        const updated = localItems.map((item) =>
          String(item.id) === String(id) ? { ...item, ...editForm } : item
        );
        setLocalDonations(updated);
        setNotice("Update submitted locally (backend unavailable).");
        setIsEditing(false);
      } else {
        setNotice(err?.response?.data?.message || "Could not update donation.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    setNotice("");
    try {
      await api.delete(`/Donation/${id}`);
      const next = getLocalDonations().map((item) =>
        String(item.id) === String(id) ? { ...item, status: "Cancelled" } : item
      );
      setLocalDonations(next);
      setNotice("Donation cancelled successfully.");
    } catch (err) {
      const localItems = getLocalDonations();
      const existsLocally = localItems.some((item) => String(item.id) === String(id));
      if (existsLocally) {
        const next = localItems.map((item) =>
          String(item.id) === String(id) ? { ...item, status: "Cancelled" } : item
        );
        setLocalDonations(next);
        setNotice("Backend cancellation failed — local status marked as Cancelled.");
      } else {
        setNotice(err?.response?.data?.message || err?.response?.data || "Could not cancel this donation.");
      }
    } finally {
      setIsCancelling(false);
    }
  };

  if (!donation) {
    return (
      <main className="ddet-page">
        <div className="ddet-inner">
          <Link to="/donor/donations" className="ddet-back-link">← Back to My Donations</Link>
          <div className="ddet-not-found">
            <h2>Donation not found</h2>
            <p>This donation is not available in your current history list.</p>
            <Link to="/donor/donations" className="btn-action btn-gold">Back to my donations</Link>
          </div>
        </div>
      </main>
    );
  }

  const statusLabel = normalizeStatus(donation.status);
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.label === statusLabel);
  const volunteerLabel =
    donation.volunteerName || donation.assignedVolunteerName || donation.volunteer?.name || "Not assigned yet";

  return (
    <main className="ddet-page">
      <div className="ddet-inner">
        <Link to="/donor/donations" className="ddet-back-link">← Back to My Donations</Link>

        {/* Hero card */}
        <div className="ddet-hero-card">
          <div className="ddet-hero-placeholder">🍱</div>
          <div className="ddet-hero-body">
            <div className="ddet-hero-top">
              <h1 className="ddet-hero-title">{donation.foodType || "Donation"}</h1>
              <span className={`card-badge ${getStatusClass(statusLabel)}`}>
                <span className="status-dot"></span>
                {statusLabel}
              </span>
            </div>
            <div className="ddet-hero-id">#{donation.id}</div>
            <div className="ddet-actions-row">
              <Link to="/donor/donations" className="btn-action btn-outline">← Back</Link>
              {statusLabel === "Pending" && (
                <button type="button" className="btn-action btn-dark" onClick={handleEditStart}>
                  ✏️ Edit Donation
                </button>
              )}
              <button
                type="button"
                className="btn-action btn-outline-red"
                onClick={handleCancel}
                disabled={isCancelling || statusLabel === "Cancelled" || statusLabel === "Delivered"}
              >
                {isCancelling ? "Cancelling…" : "Cancel Donation"}
              </button>
            </div>
          </div>
        </div>

        {/* Info grid */}
        <div className="ddet-info-grid">
          <div className="ddet-info-cell">
            <div className="ddet-info-label">Quantity</div>
            <div className="ddet-info-value">{donation.quantity || "-"}</div>
          </div>
          <div className="ddet-info-cell">
            <div className="ddet-info-label">Expiry Date</div>
            <div className="ddet-info-value">{formatDate(donation.expiryDate)}</div>
          </div>
          <div className="ddet-info-cell">
            <div className="ddet-info-label">Created</div>
            <div className="ddet-info-value">{formatDate(donation.createdAt)}</div>
          </div>
          <div className="ddet-info-cell">
            <div className="ddet-info-label">Volunteer</div>
            <div className="ddet-info-value">{volunteerLabel}</div>
          </div>
          <div className="ddet-info-cell full">
            <div className="ddet-info-label">Pickup Location</div>
            <div className="ddet-info-value">{donation.pickupLocation || "-"}</div>
          </div>
        </div>

        {/* Notice */}
        {notice && <div className="ddet-notice">ℹ️ {notice}</div>}

        {/* Status timeline */}
        <div className="ddet-section-card">
          <div className="ddet-section-title">
            <span>🗺️</span> Status Timeline
          </div>
          <div className="ddet-timeline">
            {STATUS_STEPS.map((step, index) => {
              const isDone = currentStepIndex >= 0 && index <= currentStepIndex;
              const isCurrent = currentStepIndex === index;
              const iconClass = isDone
                ? isCurrent ? "active" : "done"
                : "pending-step";
              return (
                <div key={step.label} className="ddet-tl-step">
                  <div className={`ddet-tl-icon ${iconClass}`}>
                    {isDone && !isCurrent ? "✓" : index + 1}
                  </div>
                  <div className="ddet-tl-content">
                    <div className={`ddet-tl-name${!isDone ? " muted" : ""}`}>{step.label}</div>
                    <div className="ddet-tl-desc">{step.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Edit modal */}
        {isEditing && (
          <div className="ddet-modal-overlay">
            <div className="ddet-modal">
              <div className="ddet-modal-title">✏️ Edit Donation</div>
              <div className="ddet-form-group">
                <label className="ddet-form-label">Food Type</label>
                <input
                  type="text"
                  value={editForm.foodType}
                  onChange={(e) => setEditForm({ ...editForm, foodType: e.target.value })}
                  className="ddet-form-input"
                />
              </div>
              <div className="ddet-form-group">
                <label className="ddet-form-label">Quantity</label>
                <input
                  type="text"
                  value={editForm.quantity}
                  onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                  className="ddet-form-input"
                />
              </div>
              <div className="ddet-form-group">
                <label className="ddet-form-label">Expiry Date</label>
                <input
                  type="date"
                  value={editForm.expiryDate}
                  onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                  className="ddet-form-input"
                />
              </div>
              <div className="ddet-form-group">
                <label className="ddet-form-label">Pickup Location</label>
                <input
                  type="text"
                  value={editForm.pickupLocation}
                  onChange={(e) => setEditForm({ ...editForm, pickupLocation: e.target.value })}
                  className="ddet-form-input"
                />
              </div>
              <div className="ddet-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
                <button type="button" className="btn-modal-confirm" onClick={handleSaveEdit} disabled={isSaving}>
                  {isSaving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
