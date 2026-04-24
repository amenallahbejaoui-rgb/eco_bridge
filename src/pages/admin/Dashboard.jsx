import { useEffect, useState } from "react";
import { api } from "../../services/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data?.value ?? res.data ?? null);
      } catch (err) {
        const msg = err?.response?.data?.message || err?.response?.data;
        setError(typeof msg === "string" && msg.trim() ? msg : "Could not load admin statistics.");
      }
    };

    fetchStats();
  }, []);

  if (error) return <p style={{ padding: 20, color: "#EF4444" }}>{error}</p>;
  if (!stats) return <p style={{ padding: 20 }}>Loading...</p>;

  const totalDonations = Number(stats.totalDonations ?? stats.total ?? 0);
  const completedDeliveries = Number(stats.completedDeliveries ?? stats.completed ?? 0);
  const activeVolunteers = Number(stats.activeVolunteers ?? stats.totalVolunteers ?? stats.volunteers ?? 0);

  return (
    <div style={{ padding: 20 }}>
      <h2>Admin Dashboard</h2>

      <div style={box}>Total Donations: {totalDonations}</div>
      <div style={box}>Completed Deliveries: {completedDeliveries}</div>
      <div style={box}>Active Volunteers: {activeVolunteers}</div>
    </div>
  );
}

const box = {
  padding: 15,
  margin: 10,
  background: "#D8F3DC"
};