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

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  marginTop: 20
};

const thStyle = {
  background: "#1b4332",
  color: "#fff",
  padding: 12,
  textAlign: "left",
  fontWeight: 700
};

const tdStyle = {
  padding: 12,
  borderBottom: "1px solid #d8f3dc"
};

const rowStyle = {
  borderBottom: "1px solid #e5e7eb"
};

export default function AdminDonations() {
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingDonations, setLoadingDonations] = useState(false);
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

  const loadStats = useCallback(async () => {
    setLoadingStats(true);
    setError("");

    try {
      const res = await api.get("/admin/stats");
      setStats(res.data?.value ?? res.data ?? null);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data;
      setError(typeof msg === "string" && msg.trim() ? msg : "Could not load donation overview.");
      setStats(null);
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const loadDonations = useCallback(async () => {
    setLoadingDonations(true);

    try {
      const res = await api.get("/admin/donations");
      setDonations(Array.isArray(res.data) ? res.data : res.data?.value ?? []);
    } catch (err) {
      console.warn("Donation list not available:", err.response?.status);
      setDonations([]);
    } finally {
      setLoadingDonations(false);
    }
  }, []);

  const handleRefresh = async () => {
    await loadStats();
    await loadDonations();
  };

  useEffect(() => {
    loadStats();
    loadDonations();
  }, [loadStats, loadDonations]);

  return (
    <div style={{ padding: 20, maxWidth: 1100, margin: "0 auto" }}>
      <h2 style={{ marginBottom: 8 }}>Donation Management</h2>
      <p style={{ marginTop: 0, color: "#4b5563" }}>
        Overview of all donations and their status.
      </p>

      <button type="button" onClick={handleRefresh} style={{ ...actionButtonStyle, marginBottom: 14 }}>
        Refresh
      </button>

      {error && <p style={{ color: "#ef4444" }}>{error}</p>}

      {/* Stats Section */}
      {loadingStats && <p>Loading donation overview...</p>}
      {!loadingStats && stats && (
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", marginBottom: 30 }}>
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

      {/* Donations List Section */}
      <div style={{ marginTop: 40 }}>
        <h3 style={{ marginBottom: 12 }}>All Donations</h3>
        {loadingDonations && <p>Loading donations...</p>}
        {!loadingDonations && donations.length === 0 && (
          <p style={{ color: "#6b7280" }}>No donations available yet.</p>
        )}
        {!loadingDonations && donations.length > 0 && (
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: "#1b4332" }}>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Food Type</th>
                <th style={thStyle}>Quantity</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Donor</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle}>Created</th>
              </tr>
            </thead>
            <tbody>
              {donations.map((donation) => (
                <tr key={donation.id} style={rowStyle}>
                  <td style={tdStyle}>{donation.id}</td>
                  <td style={tdStyle}>{donation.foodType}</td>
                  <td style={tdStyle}>{donation.quantity}</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        padding: "4px 8px",
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 600,
                        background: donation.status === "Pending" ? "#fef3c7" : donation.status === "Accepted" ? "#dbeafe" : "#dcfce7",
                        color: donation.status === "Pending" ? "#92400e" : donation.status === "Accepted" ? "#1e40af" : "#166534"
                      }}
                    >
                      {donation.status}
                    </span>
                  </td>
                  <td style={tdStyle}>{donation.donorName || `ID: ${donation.donorId}`}</td>
                  <td style={tdStyle}>{donation.pickupLocation}</td>
                  <td style={tdStyle}>{new Date(donation.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
