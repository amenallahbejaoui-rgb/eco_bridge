import { useEffect, useState } from "react";
import { api } from "../../services/api";

const LOCAL_VOLUNTEERS_KEY = "admin.volunteersList";

function getLocalVolunteers() {
  try {
    const raw = localStorage.getItem(LOCAL_VOLUNTEERS_KEY);
    return Array.isArray(raw ? JSON.parse(raw) : []) ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalVolunteers(volunteers) {
  localStorage.setItem(LOCAL_VOLUNTEERS_KEY, JSON.stringify(volunteers));
}

export default function Users() {
  const [volunteers, setVolunteers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", accountId: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadVolunteers();
  }, []);

  const loadVolunteers = async () => {
    setIsLoading(true);
    setError("");

    try {
      const res = await api.get("/Volunteer");
      const vols = Array.isArray(res.data?.value ?? res.data) ? res.data?.value ?? res.data : [];
      setVolunteers(vols);
      setLocalVolunteers(vols);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        const cached = getLocalVolunteers();
        setVolunteers(cached);
        setError("Backend endpoint temporarily unavailable. Showing cached volunteers.");
      } else {
        setError("Could not load volunteers. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", phone: "", accountId: "" });
    setShowForm(true);
  };

  const handleEdit = (vol) => {
    setEditingId(vol.id);
    setFormData({ name: vol.name || "", email: vol.email || "", phone: vol.phone || "", accountId: vol.accountId || "" });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.accountId.trim()) {
      setError("Name and Account ID are required.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      if (editingId) {
        // Update: PUT /Volunteer/{id}
        await api.put(`/Volunteer/${editingId}`, { AccountId: parseInt(formData.accountId) });
        const updated = volunteers.map((v) =>
          v.id === editingId ? { ...v, ...formData } : v
        );
        setVolunteers(updated);
        setLocalVolunteers(updated);
      } else {
        // Create: POST /Volunteer
        const res = await api.post("/Volunteer", { AccountId: parseInt(formData.accountId) });
        const newVol = res.data?.value ?? res.data;
        const updated = [newVol, ...volunteers];
        setVolunteers(updated);
        setLocalVolunteers(updated);
      }
      setShowForm(false);
      setFormData({ name: "", email: "", phone: "", accountId: "" });
      setError("");
    } catch (err) {
      const msg = err?.response?.data?.message || "Failed to save volunteer.";
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (volId) => {
    if (!window.confirm("Are you sure you want to delete this volunteer?")) return;

    try {
      await api.delete(`/Volunteer/${volId}`);
      const updated = volunteers.filter((v) => v.id !== volId);
      setVolunteers(updated);
      setLocalVolunteers(updated);
    } catch (err) {
      setError("Failed to delete volunteer: " + (err?.response?.data?.message || "Unknown error"));
    }
  };

  const filteredVolunteers = volunteers.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      v.name?.toLowerCase().includes(q) ||
      v.email?.toLowerCase().includes(q) ||
      v.phone?.toLowerCase().includes(q)
    );
  });

  return (
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Admin</p>
        <h1 style={styles.title}>User Management</h1>
        <p style={styles.subtitle}>Manage volunteers and user accounts</p>

        <div style={styles.actions}>
          <button
            type="button"
            onClick={loadVolunteers}
            style={styles.refreshAction}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Refresh"}
          </button>
          <button
            type="button"
            onClick={handleAddNew}
            style={styles.primaryAction}
          >
            Add Volunteer
          </button>
        </div>

        {error && <p style={styles.errorBanner}>{error}</p>}

        {/* Form Modal */}
        {showForm && (
          <div style={styles.modal}>
            <div style={styles.modalContent}>
              <h2 style={styles.modalTitle}>{editingId ? "Edit" : "Add"} Volunteer</h2>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={styles.input}
                  placeholder="Volunteer name"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Account ID *</label>
                <input
                  type="text"
                  value={formData.accountId}
                  onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
                  style={styles.input}
                  placeholder="Account ID from system"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={styles.input}
                  placeholder="Email address"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Phone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={styles.input}
                  placeholder="Phone number"
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={styles.secondaryAction}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  style={styles.saveAction}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search */}
        <div style={styles.filterSection}>
          <input
            type="text"
            placeholder="Search volunteers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        {isLoading && <p style={styles.info}>Loading volunteers...</p>}
        {!isLoading && volunteers.length === 0 && <p style={styles.info}>No volunteers found.</p>}
        {!isLoading && filteredVolunteers.length === 0 && volunteers.length > 0 && (
          <p style={styles.info}>No volunteers match your search.</p>
        )}

        {/* Volunteers List */}
        {!isLoading && filteredVolunteers.length > 0 && (
          <div style={styles.grid}>
            {filteredVolunteers.map((vol) => (
              <div key={vol.id} style={styles.card}>
                <h3 style={styles.cardTitle}>{vol.name || "Unnamed"}</h3>
                <p style={styles.cardRow}>
                  <span style={styles.cardLabel}>Account ID:</span> {vol.accountId || "-"}
                </p>
                <p style={styles.cardRow}>
                  <span style={styles.cardLabel}>Email:</span> {vol.email || "-"}
                </p>
                <p style={styles.cardRow}>
                  <span style={styles.cardLabel}>Phone:</span> {vol.phone || "-"}
                </p>
                <div style={styles.cardActions}>
                  <button
                    type="button"
                    onClick={() => handleEdit(vol)}
                    style={styles.editButton}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(vol.id)}
                    style={styles.deleteButton}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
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
    color: "#666"
  },
  actions: {
    display: "flex",
    gap: "12px",
    marginBottom: "20px",
    flexWrap: "wrap"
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
  refreshAction: {
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "1px solid #2D6A4F",
    borderRadius: "8px",
    background: "#fff",
    color: "#2D6A4F",
    cursor: "pointer",
    transition: "all 0.2s"
  },
  errorBanner: {
    padding: "12px 16px",
    background: "#FEE2E2",
    border: "1px solid #FECACA",
    borderRadius: "8px",
    color: "#991B1B",
    marginBottom: "16px"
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
  label: {
    display: "block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#1B4332",
    marginBottom: "6px"
  },
  input: {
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
  secondaryAction: {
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
  saveAction: {
    flex: 1,
    padding: "10px 16px",
    fontSize: "14px",
    fontWeight: 600,
    border: "none",
    borderRadius: "8px",
    background: "#52B788",
    color: "#fff",
    cursor: "pointer"
  },
  filterSection: {
    marginBottom: "20px"
  },
  searchInput: {
    width: "100%",
    padding: "10px 12px",
    fontSize: "14px",
    border: "1px solid #D8F3DC",
    borderRadius: "8px",
    maxWidth: "300px"
  },
  info: {
    padding: "16px",
    color: "#666",
    textAlign: "center"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
    gap: "16px"
  },
  card: {
    padding: "16px",
    border: "1px solid #E5E7EB",
    borderRadius: "12px",
    background: "#fafafa"
  },
  cardTitle: {
    margin: "0 0 12px 0",
    fontSize: "16px",
    fontWeight: 600,
    color: "#1B4332"
  },
  cardRow: {
    margin: "8px 0",
    fontSize: "14px",
    color: "#666"
  },
  cardLabel: {
    fontWeight: 600,
    color: "#374151"
  },
  cardActions: {
    display: "flex",
    gap: "8px",
    marginTop: "12px"
  },
  editButton: {
    flex: 1,
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#DBEAFE",
    color: "#1E40AF",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  deleteButton: {
    flex: 1,
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: 600,
    background: "#FEE2E2",
    color: "#991B1B",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  }
};