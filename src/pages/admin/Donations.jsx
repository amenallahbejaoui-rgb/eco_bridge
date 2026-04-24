import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "../../services/api";

const cardStyle = {
  background: "#fff",
  border: "1px solid #d8f3dc",
  borderRadius: 12,
  padding: 16
};

const actionButtonStyle = {
  background: "#2d6a4f",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "10px 16px",
  fontWeight: 700,
  cursor: "pointer"
};

export default function AdminDonations() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const statItems = useMemo(() => {
    if (!stats) return [];

    return [
      { label: "Total Donations", value: stats.totalDonations ?? 0 },
      { label: "Pending", value: stats.pendingDonations ?? 0 },
      { label: "Accepted", value: stats.acceptedDonations ?? 0 },
      { label: "Picked Up", value: stats.pickedUpDonations ?? 0 },
      { label: "Delivered", value: stats.deliveredDonations ?? 0 },
      { label: "Cancelled", value: stats.cancelledDonations ?? 0 },
      { label: "Completed Deliveries", value: stats.completedDeliveries ?? 0 }
    ];
  }, [stats]);

  const loadDonations = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await api.get("/admin/stats");
      setStats(res.data?.value ?? res.data ?? null);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setError(typeof msg === "string" && msg.trim() ? msg : "Could not load donation overview.");
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  return (
    <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 8 }}>Donation Management</h2>
      <p style={{ marginTop: 0, color: "#4b5563" }}>
        The current backend deployment exposes donation KPIs through <code>/api/admin/stats</code>.
        A global donation list endpoint (<code>/api/admin/donations</code>) is not available yet.
      </p>

      <button type="button" onClick={loadDonations} style={{ ...actionButtonStyle, marginBottom: 14 }}>
        Refresh
      </button>

      {loading && <p>Loading donation overview...</p>}
      {error && <p style={{ color: "#ef4444" }}>{error}</p>}

      {!loading && !error && stats && (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          {statItems.map((item) => (
            <div key={item.label} style={cardStyle}>
              <div style={{ fontSize: 12, letterSpacing: 0.4, textTransform: "uppercase", color: "#6b7280" }}>
                {item.label}
              </div>
              <div style={{ marginTop: 6, fontSize: 28, fontWeight: 700, color: "#1b4332" }}>{item.value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
