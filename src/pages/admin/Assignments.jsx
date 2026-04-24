import { useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";

const card = {
  background: "#ffffff",
  border: "1px solid #d8f3dc",
  borderRadius: 12,
  padding: 16
};

const actionButton = {
  background: "#2d6a4f",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "10px 14px",
  fontWeight: 600,
  cursor: "pointer"
};

const mutedButton = {
  ...actionButton,
  background: "#6b7280"
};

export default function Assignments() {
  const [volunteers, setVolunteers] = useState([]);
  const [volunteersLoading, setVolunteersLoading] = useState(false);
  const [volunteersError, setVolunteersError] = useState("");
  const [selectedVolunteerId, setSelectedVolunteerId] = useState("");
  const [donationId, setDonationId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [message, setMessage] = useState("");

  const canSubmit = useMemo(() => {
    return donationId.trim() !== "" && selectedVolunteerId.trim() !== "" && !isAssigning;
  }, [donationId, selectedVolunteerId, isAssigning]);

  const loadVolunteers = async () => {
    setVolunteersLoading(true);
    setLoading(true);
    setError("");
    setVolunteersError("");

    try {
      const res = await api.get("/Volunteer");
      const raw = Array.isArray(res.data) ? res.data : res.data?.value;
      const normalized = Array.isArray(raw)
        ? raw.map((v) => ({
            id: Number(v.accountId ?? v.id),
            fullName: v.fullName || "Unknown volunteer",
            vehicleDetails: v.vehicleDetails || ""
          }))
        : [];

      setVolunteers(normalized);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      const messageText = typeof msg === "string" && msg.trim() ? msg : "Failed to load volunteers.";
      setError(messageText);
      setVolunteersError(messageText);
      setVolunteers([]);
    } finally {
      setVolunteersLoading(false);
      setLoading(false);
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
      await api.post(`/Donation/${Number(donationId)}/assign-volunteer`, {
        VolunteerId: Number(selectedVolunteerId)
      });

      setMessage("Volunteer assigned successfully.");
      setDonationId("");
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setMessage(typeof msg === "string" && msg.trim() ? msg : "Assignment failed.");
    } finally {
      setIsAssigning(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 900, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 8 }}>Volunteer Assignments</h2>
      <p style={{ marginTop: 0, color: "#4b5563" }}>
        Assign volunteers manually using existing backend endpoints.
      </p>

      <div style={card}>
        <div style={{ display: "grid", gap: 12 }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontWeight: 600 }}>Donation ID</span>
            <input
              type="number"
              min="1"
              value={donationId}
              onChange={(e) => setDonationId(e.target.value)}
              placeholder="Example: 12"
              style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 10 }}
            />
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span style={{ fontWeight: 600 }}>Volunteer</span>
            <select
              value={selectedVolunteerId}
              onChange={(e) => setSelectedVolunteerId(e.target.value)}
              style={{ border: "1px solid #cbd5e1", borderRadius: 8, padding: 10 }}
            >
              <option value="">Select volunteer</option>
              {volunteers.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.fullName} {v.vehicleDetails ? `(${v.vehicleDetails})` : ""}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" style={actionButton} onClick={assign} disabled={!canSubmit}>
              {isAssigning ? "Assigning..." : "Assign Volunteer"}
            </button>
            <button type="button" style={mutedButton} onClick={loadVolunteers} disabled={volunteersLoading}>
              {volunteersLoading ? "Refreshing..." : "Refresh Volunteers"}
            </button>
          </div>

          {volunteersError && <p style={{ margin: 0, color: "#ef4444" }}>{volunteersError}</p>}
          {error && <p style={{ margin: 0, color: "#ef4444" }}>{error}</p>}
          {message && <p style={{ margin: 0, color: message.includes("success") ? "#2d6a4f" : "#ef4444" }}>{message}</p>}
          {loading && <p style={{ margin: 0 }}>Loading volunteers...</p>}
        </div>
      </div>
    </div>
  );
}