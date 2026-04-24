import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import { api } from "../../services/api";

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
      <main style={styles.page}>
        <section style={styles.card}>
          <p style={styles.kicker}>Mission detail</p>
          <h1 style={styles.title}>Mission not found</h1>
          <p style={styles.text}>This mission is not available in your current list.</p>
          <Link to="/volunteer/missions" style={styles.secondaryAction}>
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
      const res = await api.put(`/Donation/${id}/status`, {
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
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>Mission detail</p>
        <h1 style={styles.title}>{mission.foodType || "Donation"}</h1>

        <div style={styles.metaGrid}>
          <p style={styles.row}>
            <span style={styles.label}>Quantity:</span> {mission.quantity || "-"}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Expiry date:</span> {formatDate(mission.expiryDate)}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Pickup location:</span> {pickupAddress}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Created:</span> {formatDate(mission.createdAt)}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Current status:</span> {statusLabel}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Donor:</span> {donorName}
          </p>
          <p style={styles.row}>
            <span style={styles.label}>Receiving charity:</span> {charityName}
          </p>
        </div>

        {/* Maps Section */}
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
              Note: Map is for reference. Please verify the exact address and contact details.
            </p>
          </div>
        </section>

        {/* Status Timeline */}
        <section style={styles.timelineSection}>
          <h2 style={styles.sectionTitle}>Status timeline</h2>
          <ol style={styles.timeline}>
            {STATUS_STEPS.map((step, index) => {
              const isDone = currentStepIndex >= 0 && index <= currentStepIndex;
              const isCurrent = currentStepIndex === index;

              return (
                <li key={step} style={styles.timelineItem}>
                  <span
                    style={{
                      ...styles.timelineDot,
                      ...(isDone ? styles.timelineDotDone : {}),
                      ...(isCurrent ? styles.timelineDotCurrent : {})
                    }}
                  />
                  <span
                    style={{
                      ...styles.timelineText,
                      ...(isDone ? styles.timelineTextDone : {})
                    }}
                  >
                    {step}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {notice && (
          <p style={{ ...styles.notice, ...(nextAction ? styles.noticeSuccess : {}) }}>
            {notice}
          </p>
        )}

        {/* Action Buttons */}
        <div style={styles.actions}>
          <Link to="/volunteer/missions" style={styles.secondaryAction}>
            Back to my missions
          </Link>
          {canPickUp && (
            <button
              type="button"
              style={styles.primaryAction}
              onClick={() => handleStatusUpdate("Picked Up")}
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Mark as picked up"}
            </button>
          )}
          {canDeliver && (
            <button
              type="button"
              style={styles.primaryAction}
              onClick={() => handleStatusUpdate("Delivered")}
              disabled={isUpdating}
            >
              {isUpdating ? "Updating..." : "Mark as delivered"}
            </button>
          )}
          {!canPickUp && !canDeliver && (
            <p style={styles.muted}>
              No actions available for {statusLabel.toLowerCase()} donations.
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
  timelineSection: {
    marginBottom: "28px"
  },
  timeline: {
    listStyle: "none",
    padding: 0,
    margin: 0
  },
  timelineItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "12px",
    position: "relative"
  },
  timelineDot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    background: "#E5E7EB",
    border: "2px solid #D1D5DB",
    flexShrink: 0
  },
  timelineDotDone: {
    background: "#52B788",
    borderColor: "#2D6A4F"
  },
  timelineDotCurrent: {
    background: "#FBBF24",
    borderColor: "#F59E0B",
    width: "16px",
    height: "16px"
  },
  timelineText: {
    fontSize: "14px",
    color: "#999"
  },
  timelineTextDone: {
    color: "#374151",
    fontWeight: 500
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
