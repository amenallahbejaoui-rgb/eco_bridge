import { useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";
import "./Dashboard.css";

export default function Assignments() {
  const [volunteers, setVolunteers] = useState([]);
  const [volunteersLoading, setVolunteersLoading] = useState(false);
  const [selectedVolunteerId, setSelectedVolunteerId] = useState("");
  const [donationId, setDonationId] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState(""); // "success" | "error"

  const canSubmit = useMemo(
    () => donationId.trim() !== "" && selectedVolunteerId.trim() !== "" && !isAssigning,
    [donationId, selectedVolunteerId, isAssigning]
  );

  const loadVolunteers = async () => {
    setVolunteersLoading(true);
    try {
      const res = await api.get("/api/volunteer");
      const raw = Array.isArray(res.data) ? res.data : res.data?.value;
      const normalized = Array.isArray(raw)
        ? raw.map((v) => ({
          id: Number(v.accountId ?? v.id),
          fullName: v.fullName || v.name || "Unknown volunteer",
          vehicleDetails: v.vehicleDetails || "",
        }))
        : [];
      setVolunteers(normalized);
    } catch {
      setVolunteers([]);
    } finally {
      setVolunteersLoading(false);
    }
  };

  useEffect(() => {
    loadVolunteers();
  }, []);

  const assign = async () => {
    if (!canSubmit) return;
    setIsAssigning(true);
    setMessage("");
    try {
      await api.post(`/api/donation/${Number(donationId)}/assign-volunteer`, {
        VolunteerId: Number(selectedVolunteerId),
      });
      setMessage("Volunteer assigned successfully.");
      setMessageType("success");
      setDonationId("");
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setMessage(typeof msg === "string" && msg.trim() ? msg : "Assignment failed.");
      setMessageType("error");
    } finally {
      setIsAssigning(false);
    }
  };

  const selectedVol = volunteers.find((v) => String(v.id) === String(selectedVolunteerId));

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1>Volunteer <em>Assignments</em></h1>
          <p>Manually assign volunteers to accepted donations awaiting pickup.</p>
        </div>
      </div>

      {/* Summary pills */}
      <div className="summary-row">
        <div className="summary-pill">
          <div className="icon" style={{ background: "#EDE9FE", color: "#7C3AED" }}>🙋</div>
          <div>
            <div className="num">{volunteers.length}</div>
            <div className="lbl">Volunteers</div>
          </div>
        </div>
      </div>

      <div className="two-col">
        <div>
          {/* Assignment form */}
          <div className="section-card">
            <div className="section-title">
              <i className="fas fa-link" style={{ color: "var(--admin, #7C3AED)" }}></i> Assign Volunteer
            </div>

            <div style={{ display: "grid", gap: "1.2rem" }}>
              <label style={{ display: "grid", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#2c2c2a" }}>Donation ID</span>
                <input
                  type="number"
                  min="1"
                  value={donationId}
                  onChange={(e) => setDonationId(e.target.value)}
                  placeholder="Example: 12"
                  style={{ padding: "0.75rem 1rem", fontSize: "0.95rem", border: "1.5px solid rgba(44,44,42,0.12)", borderRadius: "12px", background: "#f9f9f9", outline: "none", fontFamily: "inherit" }}
                />
              </label>

              <label style={{ display: "grid", gap: "0.4rem" }}>
                <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em", color: "#2c2c2a" }}>
                  Volunteer {volunteersLoading ? "(loading…)" : ""}
                </span>
                <select
                  value={selectedVolunteerId}
                  onChange={(e) => setSelectedVolunteerId(e.target.value)}
                  style={{ padding: "0.75rem 1rem", fontSize: "0.9rem", border: "1.5px solid rgba(44,44,42,0.12)", borderRadius: "12px", background: "#f9f9f9", outline: "none", fontFamily: "inherit", cursor: "pointer" }}
                >
                  <option value="">Select a volunteer…</option>
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.fullName}{v.vehicleDetails ? ` (${v.vehicleDetails})` : ""}
                    </option>
                  ))}
                </select>
              </label>

              {message && (
                <div style={{ padding: "0.85rem 1.1rem", borderRadius: "12px", fontSize: "0.9rem", fontWeight: 600, background: messageType === "success" ? "#d4edda" : "#f8d7da", color: messageType === "success" ? "#155724" : "#721c24", border: `1px solid ${messageType === "success" ? "rgba(21,87,36,0.2)" : "rgba(114,28,36,0.2)"}` }}>
                  {message}
                </div>
              )}

              <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="btn-assign-big"
                  onClick={assign}
                  disabled={!canSubmit}
                  style={{ flex: 1, padding: "0.85rem", borderRadius: "14px", fontWeight: 800, fontSize: "0.95rem", border: "none", background: canSubmit ? "var(--admin, #7C3AED)" : "#ccc", color: "white", cursor: canSubmit ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
                >
                  {isAssigning ? "Assigning…" : "✔ Confirm Assignment"}
                </button>
                <button
                  type="button"
                  onClick={loadVolunteers}
                  disabled={volunteersLoading}
                  style={{ padding: "0.85rem 1.4rem", borderRadius: "14px", border: "1.5px solid rgba(44,44,42,0.18)", background: "transparent", color: "#6c757d", cursor: "pointer", fontWeight: 600, fontFamily: "inherit" }}
                >
                  {volunteersLoading ? "Loading…" : "Refresh Volunteers"}
                </button>
              </div>
            </div>
          </div>

          {/* Volunteer roster */}
          <div className="section-card">
            <div className="section-title">
              <i className="fas fa-motorcycle" style={{ color: "var(--admin, #7C3AED)" }}></i> Available Volunteers
            </div>
            <div className="vol-list">
              {volunteers.length === 0 && !volunteersLoading && (
                <div className="empty-msg">No volunteers available.</div>
              )}
              {volunteers.map((v) => (
                <div
                  key={v.id}
                  className={`vol-item${String(selectedVolunteerId) === String(v.id) ? " selected" : ""}`}
                  onClick={() => setSelectedVolunteerId(String(v.id))}
                >
                  <div className="vol-avatar">{(v.fullName || "V")[0].toUpperCase()}</div>
                  <div>
                    <div className="vol-name">{v.fullName}</div>
                    <div className="vol-meta">{v.vehicleDetails || "No vehicle info"}</div>
                  </div>
                  {v.missionCount != null && (
                    <div className="vol-missions">{v.missionCount} missions</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky assignment preview */}
        <div className="assign-cta">
          <h3>
            <i className="fas fa-link" style={{ color: "var(--admin, #7C3AED)", marginRight: "0.4rem" }}></i>
            Assignment Preview
          </h3>
          <p>Select a donation ID and a volunteer, then confirm.</p>
          <div className="selection-preview">
            <div className="preview-row">
              <span className="preview-label">Donation ID</span>
              <span className="preview-value" style={!donationId ? { color: "#bbb" } : {}}>
                {donationId || "None selected"}
              </span>
            </div>
            <div className="preview-row">
              <span className="preview-label">Volunteer</span>
              <span className="preview-value" style={!selectedVol ? { color: "#bbb" } : {}}>
                {selectedVol ? selectedVol.fullName : "None selected"}
              </span>
            </div>
          </div>
          <button
            type="button"
            className="btn-assign-big"
            onClick={assign}
            disabled={!canSubmit}
          >
            <i className="fas fa-user-check"></i> Confirm Assignment
          </button>
        </div>
      </div>
    </main>
  );
}