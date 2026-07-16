import { useEffect, useState } from "react";
import { api } from "../../services/api";
import "./Dashboard.css";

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

function getRoleClass(role) {
  const r = String(role || "").toLowerCase();
  if (r === "donor") return "role-donor";
  if (r === "volunteer") return "role-volunteer";
  if (r === "charity") return "role-charity";
  if (r === "admin") return "role-admin";
  return "role-volunteer";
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
        setError("Backend endpoint temporarily unavailable. Showing cached data.");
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
        await api.put(`/Volunteer/${editingId}`, { AccountId: parseInt(formData.accountId) });
        const updated = volunteers.map((v) => v.id === editingId ? { ...v, ...formData } : v);
        setVolunteers(updated);
        setLocalVolunteers(updated);
      } else {
        const res = await api.post("/Volunteer", { AccountId: parseInt(formData.accountId) });
        const newVol = res.data?.value ?? res.data;
        const updated = [newVol, ...volunteers];
        setVolunteers(updated);
        setLocalVolunteers(updated);
      }
      setShowForm(false);
      setFormData({ name: "", email: "", phone: "", accountId: "" });
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to save volunteer.");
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
      setError("Failed to delete: " + (err?.response?.data?.message || "Unknown error"));
    }
  };

  const filteredVolunteers = volunteers.filter((v) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return v.name?.toLowerCase().includes(q) || v.email?.toLowerCase().includes(q);
  });

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>User <em>Management</em></h1>
          <p>View, search and manage platform volunteer accounts.</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="stats-row">
        <div className="stat-pill">
          <div className="dot" style={{ background: "#7C3AED" }}></div>
          <span className="num">{volunteers.length}</span>
          <span className="lbl">Total Volunteers</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", alignItems: "center" }}>
          <div className="search-bar">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button type="button" className="btn-xs" onClick={loadVolunteers} disabled={isLoading}>
            {isLoading ? "Loading…" : "Refresh"}
          </button>
          <button type="button" className="btn-xs" style={{ background: "var(--admin, #7C3AED)" }} onClick={handleAddNew}>
            + Add Volunteer
          </button>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: "1rem", padding: "0.85rem 1.1rem", background: "#fff3cd", borderRadius: "12px", fontSize: "0.9rem", color: "#856404", border: "1px solid rgba(244,166,35,0.3)", fontWeight: 600 }}>
          {error}
        </div>
      )}

      {/* Table */}
      <div className="table-card">
        <div className="results-count" style={{ padding: "0.5rem 1.2rem 0" }}>
          {filteredVolunteers.length} volunteer{filteredVolunteers.length !== 1 ? "s" : ""} found
        </div>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Account ID</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#8d9aaa" }}>Loading volunteers…</td></tr>
            )}
            {!isLoading && filteredVolunteers.length === 0 && (
              <tr><td colSpan={5} className="empty-state">No volunteers found.</td></tr>
            )}
            {!isLoading && filteredVolunteers.map((vol) => (
              <tr key={vol.id}>
                <td>
                  <div className="user-cell">
                    <div className="avatar volunteer">{(vol.name || "V")[0].toUpperCase()}</div>
                    <div>
                      <div className="user-name">{vol.name || "Unnamed"}</div>
                      <div className="user-email">{vol.email || "-"}</div>
                    </div>
                  </div>
                </td>
                <td><span className="role-badge role-volunteer">Volunteer</span></td>
                <td style={{ color: "#8d9aaa", fontSize: "0.85rem", fontWeight: 600 }}>{vol.accountId || "-"}</td>
                <td style={{ fontSize: "0.85rem" }}>{vol.phone || "-"}</td>
                <td>
                  <div className="actions-cell">
                    <button type="button" className="btn-view" onClick={() => handleEdit(vol)}>Edit</button>
                    <button type="button" className="btn-toggle-enable disable" onClick={() => handleDelete(vol.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="modal-overlay open">
          <div className="modal">
            <h3>{editingId ? "Edit" : "Add"} Volunteer</h3>
            <p>{editingId ? "Update volunteer account details." : "Create a new volunteer account."}</p>
            <div style={{ display: "grid", gap: "1rem", marginBottom: "1.4rem" }}>
              {[
                { label: "Name *", key: "name", type: "text", placeholder: "Full name" },
                { label: "Account ID *", key: "accountId", type: "text", placeholder: "System account ID" },
                { label: "Email", key: "email", type: "email", placeholder: "Email address" },
                { label: "Phone", key: "phone", type: "tel", placeholder: "Phone number" },
              ].map(({ label, key, type, placeholder }) => (
                <label key={key} style={{ display: "grid", gap: "0.3rem" }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#2c2c2a" }}>{label}</span>
                  <input
                    type={type}
                    value={formData[key]}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    placeholder={placeholder}
                    style={{ padding: "0.7rem 1rem", fontSize: "0.9rem", border: "1.5px solid rgba(44,44,42,0.12)", borderRadius: "10px", background: "#f9f9f9", outline: "none", fontFamily: "inherit" }}
                  />
                </label>
              ))}
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-mc" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="button" className="btn-mconfirm enable" onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}