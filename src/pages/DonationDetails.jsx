import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { api } from "../services/api";

const LOCAL_DONATIONS_KEY = "donor.localDonations";

const STATUS_STEPS = ["Pending", "Accepted", "Assigned", "Picked Up", "Delivered"];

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
    if (byRouteState && String(byRouteState.id) === String(id)) {
      return byRouteState;
    }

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

      await api.put(`/Donation/${id}`, payload, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      const updated = getLocalDonations().map((item) =>
        String(item.id) === String(id)
          ? { ...item, ...editForm }
          : item
      );
      setLocalDonations(updated);

      setNotice("Donation updated successfully.");
      setIsEditing(false);
    } catch (err) {
      const localItems = getLocalDonations();
      const existsLocally = localItems.some((item) => String(item.id) === String(id));

      if (existsLocally) {
        const updated = localItems.map((item) =>
          String(item.id) === String(id)
            ? { ...item, ...editForm }
            : item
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

  if (!donation) {
    return (
      <main style={styles.page}>
        <section style={styles.card}>
          <p style={styles.kicker}>Donation detail</p>
          <h1 style={styles.title}>Donation not found</h1>
          <p style={styles.text}>This donation is not available in your current history list.</p>
          <Link to="/donor/donations" style={styles.secondaryAction}>Back to my donations</Link>
        </section>
      </main>
    );
  }

  const statusLabel = normalizeStatus(donation.status);
  const currentStepIndex = STATUS_STEPS.findIndex((step) => step === statusLabel);
  const volunteerLabel =
    donation.volunteerName || donation.assignedVolunteerName || donation.volunteer?.name || "Not assigned yet";

  const handleCancel = async () => {
    if (isCancelling) return;
    setIsCancelling(true);
    setNotice("");

    try {
      await api.delete(`/Donation/${id}`);

      const next = getLocalDonations().map((item) =>
        String(item.id) === String(id)
          ? {
              ...item,
              status: "Cancelled"
            }
          : item
      );
      setLocalDonations(next);
      setNotice("Donation cancelled successfully.");
    } catch (err) {
      const localItems = getLocalDonations();
      const existsLocally = localItems.some((item) => String(item.id) === String(id));

      if (existsLocally) {
        const next = localItems.map((item) =>
          String(item.id) === String(id)
            ? {
                ...item,
                status: "Cancelled"
              }
            : item
        );
        setLocalDonations(next);
        setNotice("Backend cancellation failed, but local status was marked as Cancelled.");
      } else {
        setNotice(err?.response?.data?.message || err?.response?.data || "Could not cancel this donation.");
      }
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>Donation detail</p>
        <h1 style={styles.title}>{donation.foodType || "Donation"}</h1>

        <div style={styles.metaGrid}>
          <p style={styles.row}><span style={styles.label}>Quantity:</span> {donation.quantity || "-"}</p>
          <p style={styles.row}><span style={styles.label}>Expiry date:</span> {formatDate(donation.expiryDate)}</p>
          <p style={styles.row}><span style={styles.label}>Pickup location:</span> {donation.pickupLocation || "-"}</p>
          <p style={styles.row}><span style={styles.label}>Created:</span> {formatDate(donation.createdAt)}</p>
          <p style={styles.row}><span style={styles.label}>Current status:</span> {statusLabel}</p>
          <p style={styles.row}><span style={styles.label}>Assigned volunteer:</span> {volunteerLabel}</p>
        </div>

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
                  <span style={{ ...styles.timelineText, ...(isDone ? styles.timelineTextDone : {}) }}>{step}</span>
                </li>
              );
            })}
          </ol>
        </section>

        {notice && <p style={styles.notice}>{notice}</p>}

        <div style={styles.actions}>
          <Link to="/donor/donations" style={styles.secondaryAction}>Back to my donations</Link>
          {statusLabel === "Pending" && (
            <button
              type="button"
              style={styles.editAction}
              onClick={handleEditStart}
            >
              Edit donation
            </button>
          )}
          <button
            type="button"
            style={styles.cancelAction}
            onClick={handleCancel}
            disabled={isCancelling || statusLabel === "Cancelled" || statusLabel === "Delivered"}
          >
            {isCancelling ? "Cancelling..." : "Cancel donation"}
          </button>
        </div>

        {/* Edit Modal */}
        {isEditing && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>Edit Donation</h2>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Food Type</label>
                <input
                  type="text"
                  value={editForm.foodType}
                  onChange={(e) => setEditForm({ ...editForm, foodType: e.target.value })}
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Quantity</label>
                <input
                  type="text"
                  value={editForm.quantity}
                  onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })}
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Expiry Date</label>
                <input
                  type="date"
                  value={editForm.expiryDate}
                  onChange={(e) => setEditForm({ ...editForm, expiryDate: e.target.value })}
                  style={styles.formInput}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Pickup Location</label>
                <input
                  type="text"
                  value={editForm.pickupLocation}
                  onChange={(e) => setEditForm({ ...editForm, pickupLocation: e.target.value })}
                  style={styles.formInput}
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  style={styles.modalSecondaryAction}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEdit}
                  style={styles.modalPrimaryAction}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        )}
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
    margin: "10px 0 14px",
    fontSize: "32px",
    color: "#1B4332"
  },
  text: {
    margin: "0 0 18px",
    color: "#374151"
  },
  metaGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
    gap: "10px",
    marginBottom: "18px"
  },
  row: {
    margin: 0,
    fontSize: "14px",
    color: "#374151",
    lineHeight: 1.55
  },
  label: {
    fontWeight: 700,
    color: "#1B4332"
  },
  timelineSection: {
    marginTop: "10px",
    padding: "16px",
    borderRadius: "14px",
    border: "1px solid rgba(45, 106, 79, 0.16)",
    background: "#F7FCF8"
  },
  sectionTitle: {
    margin: "0 0 10px",
    fontSize: "20px",
    color: "#1B4332"
  },
  timeline: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    gap: "10px"
  },
  timelineItem: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  timelineDot: {
    width: "12px",
    height: "12px",
    borderRadius: "50%",
    border: "2px solid #9CA3AF",
    background: "#fff"
  },
  timelineDotDone: {
    borderColor: "#2D6A4F",
    background: "#2D6A4F"
  },
  timelineDotCurrent: {
    boxShadow: "0 0 0 4px rgba(82, 184, 136, 0.26)"
  },
  timelineText: {
    color: "#6B7280",
    fontSize: "14px",
    fontWeight: 600
  },
  timelineTextDone: {
    color: "#1B4332"
  },
  notice: {
    marginTop: "14px",
    color: "#1B4332",
    background: "#D8F3DC",
    border: "1px solid rgba(45, 106, 79, 0.2)",
    borderRadius: "10px",
    padding: "10px 12px",
    fontSize: "14px"
  },
  actions: {
    marginTop: "18px",
    display: "flex",
    flexWrap: "wrap",
    gap: "10px"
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
  cancelAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#EF4444",
    color: "#fff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer"
  },
  editAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "42px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#3B82F6",
    color: "#fff",
    border: "none",
    fontWeight: 700,
    cursor: "pointer"
  },
  modal: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0, 0, 0, 0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000
  },
  modalContent: {
    background: "#fff",
    padding: "28px",
    borderRadius: "12px",
    maxWidth: "400px",
    width: "90%"
  },
  modalTitle: {
    margin: "0 0 20px 0",
    fontSize: "20px",
    fontWeight: 700,
    color: "#1B4332"
  },
  formGroup: {
    marginBottom: "16px"
  },
  formLabel: {
    display: "block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#1B4332",
    marginBottom: "6px"
  },
  formInput: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "14px",
    border: "1px solid #D8F3DC",
    borderRadius: "8px",
    boxSizing: "border-box"
  },
  modalActions: {
    display: "flex",
    gap: "12px",
    marginTop: "24px"
  },
  modalSecondaryAction: {
    flex: 1,
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "1px solid #2D6A4F",
    borderRadius: "8px",
    background: "#fff",
    color: "#2D6A4F",
    cursor: "pointer"
  },
  modalPrimaryAction: {
    flex: 1,
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "none",
    borderRadius: "8px",
    background: "#52B788",
    color: "#fff",
    cursor: "pointer"
  }
};
