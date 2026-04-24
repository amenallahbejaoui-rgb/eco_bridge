import { Link } from "react-router-dom";

export default function CharityDashboard() {
  return (
    <main style={styles.page}>
      <section style={styles.cardWrap}>
        <p style={styles.kicker}>Welcome back</p>
        <h1 style={styles.title}>Charity dashboard</h1>
        <p style={styles.subtitle}>Browse available donations and track your accepted requests.</p>

        <div style={styles.grid}>
          <article style={styles.card}>
            <div style={styles.cardIcon}>🔍</div>
            <h2 style={styles.cardTitle}>Browse donations</h2>
            <p style={styles.cardText}>Search open donations by type, quantity, and distance.</p>
            <Link to="/charity/browse" style={styles.cardLink}>
              Browse catalog →
            </Link>
          </article>

          <article style={styles.card}>
            <div style={styles.cardIcon}>📦</div>
            <h2 style={styles.cardTitle}>My accepted</h2>
            <p style={styles.cardText}>Track donations your charity has accepted and their delivery status.</p>
            <Link to="/charity/donations" style={styles.cardLink}>
              View accepted →
            </Link>
          </article>

          <article style={styles.card}>
            <div style={styles.cardIcon}>⚙️</div>
            <h2 style={styles.cardTitle}>Profile</h2>
            <p style={styles.cardText}>Update your charity information and contact details.</p>
            <Link to="/profile" style={styles.cardLink}>
              Go to profile →
            </Link>
          </article>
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
  cardWrap: {
    maxWidth: "980px",
    margin: "0 auto"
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
    margin: "8px 0 28px 0",
    fontSize: "16px",
    fontWeight: 400,
    color: "#666"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px"
  },
  card: {
    padding: "24px",
    background: "#fff",
    borderRadius: "20px",
    border: "1px solid rgba(45, 106, 79, 0.12)",
    boxShadow: "0 4px 12px rgba(27, 67, 50, 0.08)",
    transition: "all 0.2s"
  },
  cardIcon: {
    fontSize: "32px",
    marginBottom: "12px"
  },
  cardTitle: {
    margin: "0 0 8px 0",
    fontSize: "18px",
    fontWeight: 600,
    color: "#1B4332"
  },
  cardText: {
    margin: "0 0 16px 0",
    fontSize: "14px",
    color: "#666",
    lineHeight: 1.5
  },
  cardLink: {
    display: "inline-block",
    fontSize: "14px",
    fontWeight: 600,
    color: "#52B788",
    textDecoration: "none",
    transition: "all 0.2s"
  }
};
