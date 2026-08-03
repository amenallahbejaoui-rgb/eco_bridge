import { useEffect, useState } from "react";
import { api } from "../../services/api";
import "./Dashboard.css";

const LOCAL_VOLUNTEERS_KEY = "admin.volunteersList";
const LOCAL_USERS_KEY = "admin.usersList";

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

function getLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return Array.isArray(raw ? JSON.parse(raw) : []) ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setLocalUsers(users) {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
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
  const [users, setUsers] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingApiId, setEditingApiId] = useState(null); // accountId from backend
  const [formData, setFormData] = useState({ name: "", email: "", role: "volunteer", phone: "", password: "", isActive: true });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadUsers();
    loadVolunteers();
  }, []);

  const loadUsers = () => {
    const localUsers = getLocalUsers();
    setUsers(localUsers);
  };

  const loadVolunteers = async () => {
    setIsLoading(true);
    setError("");
    try {
      const res = await api.get("/api/volunteer");
      const vols = Array.isArray(res.data?.value ?? res.data) ? res.data?.value ?? res.data : [];
      setVolunteers(vols);
      setLocalVolunteers(vols);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 404 || status === 405) {
        const cached = getLocalVolunteers();
        setVolunteers(cached);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingId(null);
    setEditingApiId(null);
    setFormData({ name: "", email: "", role: "volunteer", phone: "", password: "", isActive: true });
    setShowForm(true);
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setEditingApiId(user.accountId ?? null);
    setFormData({ 
      name: user.fullName || user.name || "", 
      email: user.email || "", 
      role: user.role || "volunteer", 
      phone: user.phone || "", 
      password: "",
      isActive: user.isActive !== false 
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!editingId && !formData.password.trim()) {
      setError("Password is required when creating a new user.");
      return;
    }
    setIsSubmitting(true);
    setError("");

    const roleIdMap = { donor: 2, charity: 3, volunteer: 4, admin: 1 };

    try {
      if (editingId) {
        // Try API update if we have the backend accountId
        if (editingApiId) {
          await api.put(`/api/volunteer/${editingApiId}`, {
            FullName: formData.name.trim(),
            Email: formData.email.trim(),
            Phone: formData.phone.trim()
          });
        }
        const updated = users.map((u) => u.id === editingId ? { ...u, ...formData } : u);
        setUsers(updated);
        setLocalUsers(updated);
        // Reload volunteers from backend to reflect changes
        await loadVolunteers();
      } else {
        // Create via register endpoint
        await api.post("/api/auth/register", {
          FullName: formData.name.trim(),
          Email: formData.email.trim(),
          Phone: formData.phone.trim(),
          Password: formData.password.trim(),
          RoleId: roleIdMap[formData.role] ?? 4
        });
        // Reload volunteers to show newly created user
        await loadVolunteers();
      }
      setShowForm(false);
      setFormData({ name: "", email: "", role: "volunteer", phone: "", password: "", isActive: true });
      setEditingApiId(null);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.Message || err?.response?.data || err?.message || "Unknown error";
      setError("Failed to save user: " + (typeof msg === "string" ? msg : JSON.stringify(msg)));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const apiId = user.accountId ?? null;
      if (apiId) {
        await api.delete(`/api/volunteer/${apiId}`);
        await loadVolunteers();
      } else {
        const updated = users.filter((u) => u.id !== user.id);
        setUsers(updated);
        setLocalUsers(updated);
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.Message || err?.response?.data || err?.message;
      setError("Delete failed: " + (typeof msg === "string" ? msg : "Unknown error"));
    }
  };

  const handleToggleStatus = async (userId) => {
    const updated = users.map((u) =>
      u.id === userId ? { ...u, isActive: !u.isActive } : u
    );
    setUsers(updated);
    setLocalUsers(updated);
  };

  const allUsers = [
    ...users,
    ...volunteers.map(v => ({
      ...v,
      id: v.accountId ?? v.id,
      name: v.fullName || v.name || "Unknown",
      role: "volunteer",
      isActive: true
    }))
  ];
  
  const filteredUsers = allUsers.filter((u) => {
    const q = search.trim().toLowerCase();
    const searchMatch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
    const roleMatch = filterRole === "all" || u.role === filterRole;
    return searchMatch && roleMatch;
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
          <span className="num">{allUsers.length}</span>
          <span className="lbl">Total Users</span>
        </div>
        <div className="stat-pill">
          <div className="dot" style={{ background: "#3B82F6" }}></div>
          <span className="num">{allUsers.filter(u => u.role === "donor").length}</span>
          <span className="lbl">Donors</span>
        </div>
        <div className="stat-pill">
          <div className="dot" style={{ background: "#10B981" }}></div>
          <span className="num">{allUsers.filter(u => u.role === "charity").length}</span>
          <span className="lbl">Charities</span>
        </div>
        <div className="stat-pill">
          <div className="dot" style={{ background: "#F59E0B" }}></div>
          <span className="num">{allUsers.filter(u => u.role === "volunteer").length}</span>
          <span className="lbl">Volunteers</span>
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
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{
              padding: "0.6rem 1rem",
              borderRadius: "40px",
              border: "1px solid rgba(44,44,42,0.12)",
              outline: "none",
              fontWeight: 600,
              color: "#6c757d",
              cursor: "pointer"
            }}
          >
            <option value="all">All Roles</option>
            <option value="donor">Donors</option>
            <option value="charity">Charities</option>
            <option value="volunteer">Volunteers</option>
            <option value="admin">Admins</option>
          </select>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button type="button" className="btn-xs" onClick={loadVolunteers} disabled={isLoading}>
            {isLoading ? "Loading…" : "Refresh"}
          </button>
          <button type="button" className="btn-xs" style={{ background: "var(--admin, #7C3AED)" }} onClick={handleAddNew}>
            + Add User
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
          {filteredUsers.length} user{filteredUsers.length !== 1 ? "s" : ""} found
        </div>
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Role</th>
              <th>Status</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={5} style={{ textAlign: "center", padding: "2rem", color: "#8d9aaa" }}>Loading users…</td></tr>
            )}
            {!isLoading && filteredUsers.length === 0 && (
              <tr><td colSpan={5} className="empty-state">No users found.</td></tr>
            )}
            {!isLoading && filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <div className="user-cell">
                    <div className={`avatar ${user.role || "volunteer"}`}>{(user.name || "U")[0].toUpperCase()}</div>
                    <div>
                      <div className="user-name">{user.name || "Unnamed"}</div>
                      <div className="user-email">{user.email || "-"}</div>
                    </div>
                  </div>
                </td>
                <td><span className={`role-badge role-${user.role || "volunteer"}`}>{user.role || "Volunteer"}</span></td>
                <td>
                  <span style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: "20px",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    background: user.isActive !== false ? "#d1fae5" : "#fee2e2",
                    color: user.isActive !== false ? "#065f46" : "#991b1b"
                  }}>
                    {user.isActive !== false ? "Active" : "Disabled"}
                  </span>
                </td>
                <td style={{ fontSize: "0.85rem" }}>{user.phone || "-"}</td>
                <td>
                  <div className="actions-cell">
                    <button type="button" className="btn-view" onClick={() => handleEdit(user)} disabled={isLoading}>Edit</button>
                    <button 
                      type="button" 
                      className={`btn-toggle-enable ${user.isActive !== false ? "enable" : "disable"}`}
                      onClick={() => handleToggleStatus(user.id)}
                    >
                      {user.isActive !== false ? "Disable" : "Enable"}
                    </button>
                    <button type="button" className="btn-toggle-enable disable" onClick={() => handleDelete(user)}>Delete</button>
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
            <h3>{editingId ? "Edit" : "Add"} User</h3>
            <p>{editingId ? "Update user account details." : "Create a new user account."}</p>
            <div style={{ display: "grid", gap: "1rem", marginBottom: "1.4rem" }}>
              {[
                { label: "Name *", key: "name", type: "text", placeholder: "Full name" },
                { label: "Email *", key: "email", type: "email", placeholder: "Email address" },
                { label: "Role", key: "role", type: "select", options: ["donor", "charity", "volunteer", "admin"] },
                { label: "Phone", key: "phone", type: "tel", placeholder: "Phone number" },
                ...(editingId ? [] : [{ label: "Password *", key: "password", type: "password", placeholder: "Initial password" }]),
              ].map(({ label, key, type, placeholder, options }) => (
                <label key={key} style={{ display: "grid", gap: "0.3rem" }}>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#2c2c2a" }}>{label}</span>
                  {type === "select" ? (
                    <select
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      style={{ padding: "0.7rem 1rem", fontSize: "0.9rem", border: "1.5px solid rgba(44,44,42,0.12)", borderRadius: "10px", background: "#f9f9f9", outline: "none", fontFamily: "inherit" }}
                    >
                      {options.map(opt => (
                        <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={type}
                      value={formData[key]}
                      onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                      placeholder={placeholder}
                      style={{ padding: "0.7rem 1rem", fontSize: "0.9rem", border: "1.5px solid rgba(44,44,42,0.12)", borderRadius: "10px", background: "#f9f9f9", outline: "none", fontFamily: "inherit" }}
                    />
                  )}
                </label>
              ))}
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem" }}>
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  style={{ width: "18px", height: "18px", cursor: "pointer" }}
                />
                <span style={{ fontSize: "0.9rem", fontWeight: 600, color: "#2c2c2a" }}>Active account</span>
              </label>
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