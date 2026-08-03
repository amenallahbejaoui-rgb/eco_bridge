import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { api } from "../../services/api";
import "./volunteer.css";

const LOCAL_MISSIONS_KEY = "volunteer.assignedMissions";

const STATUS_STEPS = ["Pending", "Accepted", "Assigned", "Picked Up", "Delivered"];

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

function normalizeStatus(status) {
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

function getStatusCode(label) {
  switch (label) {
    case "Pending":
      return 0;
    case "Accepted":
      return 1;
    case "Assigned":
      return 2;
    case "Picked Up":
      return 3;
    case "Delivered":
      return 4;
    case "Cancelled":
      return 5;
    default:
      return null;
  }
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString();
}

function getMapEmbedUrl(address) {
  if (!address) return null;
  const encoded = encodeURIComponent(address);
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3000!2d-80.1833!3d25.7617!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z${encoded}!5e0!3m2!1sen!2sus!4v1234567890`;
}

export default function MissionDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const volunteerId = useAuthStore((s) => s.userId);
  const [isUpdating, setIsUpdating] = useState(false);
  const [notice, setNotice] = useState("");
  const [nextAction, setNextAction] = useState(null);

  const mission = useMemo(() => {
    const localMissions = getLocalMissions();
    const byRouteState = location.state?.mission;
    if (byRouteState && String(byRouteState.id) === String(id)) {
      return byRouteState;
    }

    return localMissions.find((item) => String(item.id) === String(id)) ?? null;
  }, [id, location.state]);

  if (!mission) {
    return (
      <main className="volunteer-page">
        <section className="volunteer-card">
          <p className="volunteer-kicker">Mission detail</p>
          <h1 className="volunteer-title">Mission not found</h1>
          <p className="volunteer-text">This mission is not available in your current list.</p>
          <Link to="/volunteer/missions" className="volunteer-secondary-action">
            Back to my missions
          </Link>
        </section>
      </main>
    );
  }

  const statusLabel = normalizeStatus(mission.status);
  const currentStepIndex = STATUS_STEPS.findIndex((step) => step === statusLabel);
  const donorName = mission.donorName || mission.donor?.name || "Unknown donor";
  const charityName = mission.charityName || mission.charity?.name || "Not assigned";
  const pickupAddress = mission.pickupLocation || "No address provided";

  const handleStatusUpdate = async (newStatusLabel) => {
    if (isUpdating) return;
    setIsUpdating(true);
    setNotice("");
    setNextAction(null);

    const newStatusCode = getStatusCode(newStatusLabel);

    try {
      // Call backend endpoint to update status
      const res = await api.put(`/api/donation/${id}/status`, {
        Status: newStatusCode
      });

      const updatedMission = res.data?.value ?? res.data ?? mission;
      const updatedLabel = normalizeStatus(updatedMission.status ?? newStatusCode);

      // Update local cache
      const allMissions = getLocalMissions();
      const updated = allMissions.map((m) =>
        String(m.id) === String(id) ? { ...m, status: newStatusCode } : m
      );
      setLocalMissions(updated);

      setNotice(`Status updated to "${updatedLabel}" successfully.`);
      setNextAction(updatedLabel);

      // Redirect after 2 seconds
      setTimeout(() => navigate("/volunteer/missions"), 2000);
    } catch (err) {
      const status = err?.response?.status;

      if (status === 404 || status === 405) {
        // Fallback: update locally and show message
        const allMissions = getLocalMissions();
        const updated = allMissions.map((m) =>
          String(m.id) === String(id) ? { ...m, status: newStatusCode } : m
        );
        setLocalMissions(updated);

        setNotice(
          `Backend update failed, but local status was marked as "${newStatusLabel}".`
        );
        setNextAction(newStatusLabel);

        setTimeout(() => navigate("/volunteer/missions"), 2000);
      } else {
        const apiMessage = err?.response?.data?.message || err?.response?.data;
        setNotice(
          typeof apiMessage === "string" && apiMessage.trim()
            ? apiMessage
            : "Could not update status. Please try again."
        );
      }
    } finally {
      setIsUpdating(false);
    }
  };

  const canPickUp = statusLabel === "Assigned";
  const canDeliver = statusLabel === "Picked Up";

  return (
    <main className="volunteer-page">
      <section className="volunteer-card">
        <p className="volunteer-kicker">Mission detail</p>
        <h1 className="volunteer-title">{mission.foodType || "Donation"}</h1>

        <div className="volunteer-meta-grid">
          <p className="volunteer-row">
            <span className="volunteer-label">Quantity:</span> {mission.quantity || "-"}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Expiry date:</span> {formatDate(mission.expiryDate)}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Pickup location:</span> {pickupAddress}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Created:</span> {formatDate(mission.createdAt)}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Current status:</span> {statusLabel}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Donor:</span> {donorName}
          </p>
          <p className="volunteer-row">
            <span className="volunteer-label">Receiving charity:</span> {charityName}
          </p>
        </div>

        <section className="volunteer-maps-section">
          <h2 className="volunteer-section-title">Pickup location</h2>
          <div className="volunteer-map-container">
            <iframe
              title="Pickup location map"
              width="100%"
              height="300"
              style={{ border: 0, borderRadius: "8px" }}
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(pickupAddress)}&output=embed&z=15`}
              allowFullScreen=""
              referrerPolicy="no-referrer-when-downgrade"
            />
            <p className="volunteer-map-note">
              <a
                href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(pickupAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#F4A623", fontWeight: 600 }}
              >
                Open in OpenStreetMap ↗
              </a>
            </p>
          </div>
        </section>

        {/* Status Timeline */}
        <section className="volunteer-timeline-section">
          <h2 className="volunteer-section-title">Status timeline</h2>
          <ol className="volunteer-timeline">
            {STATUS_STEPS.map((step, index) => {
              const isDone = currentStepIndex >= 0 && index <= currentStepIndex;
              const isCurrent = currentStepIndex === index;

              return (
                <li key={step} className="volunteer-timeline-item">
                  <span
                    className={`volunteer-timeline-dot${isDone ? " volunteer-timeline-dot-done" : ""}${isCurrent ? " volunteer-timeline-dot-current" : ""}`}
                  />
                  <span
                    className={`volunteer-timeline-text${isDone ? " volunteer-timeline-text-done" : ""}`}
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {notice && (
          <p className={`volunteer-notice${nextAction ? " volunteer-notice-success" : ""}`}>
            {notice}
          </p>
        )}

        {/* Action Buttons */}
        <div className="volunteer-actions">
          <Link to="/volunteer/missions" className="volunteer-secondary-action">
            Back to my missions
          </Link>
          {canPickUp && (
            <button
              type="button"
              className="volunteer-primary-action"
              onClick={() => handleStatusUpdate("Picked Up")}
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Mark as picked up"}
            </button>
          )}
          {canDeliver && (
            <button
              type="button"
              className="volunteer-primary-action"
              onClick={() => handleStatusUpdate("Delivered")}
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Mark as delivered"}
            </button>
          )}
          {!canPickUp && !canDeliver && (
            <p className="volunteer-muted">
              No actions available for {statusLabel.toLowerCase()} donations.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

