import { Link } from "react-router-dom";

export default function DonorDashboard() {
  return (
    <main style={styles.page}>
      <section style={styles.card}>
        <p style={styles.kicker}>Donor space</p>
        <h1 style={styles.title}>Manage your donations</h1>
        <p style={styles.text}>
          Create new food donations and help route surplus food from restaurants and households to charities.
        </p>

        <div style={styles.actions}>
          <Link to="/donor/create" style={styles.primaryAction}>Create donation</Link>
          <Link to="/donor/donations" style={styles.secondaryAction}>My donations</Link>
          <a href="/#map" style={styles.secondaryAction}>Open map</a>
        </div>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "calc(100vh - 88px)",
    display: "grid",
    placeItems: "center",
    padding: "24px",
    background: "linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 55%, #B7E4C7 100%)"
  },
  card: {
    width: "100%",
    maxWidth: "620px",
    background: "#fff",
    borderRadius: "20px",
    padding: "32px",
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
    margin: "10px 0 12px",
    fontSize: "32px",
    lineHeight: 1.1,
    color: "#1B4332"
  },
  text: {
    margin: 0,
    color: "#374151",
    fontSize: "16px",
    lineHeight: 1.6
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "24px"
  },
  primaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "44px",
    padding: "0 16px",
    borderRadius: "999px",
    background: "#1B4332",
    color: "#fff",
    textDecoration: "none",
    fontWeight: 700
  },
  secondaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "44px",
    padding: "0 16px",
    borderRadius: "999px",
    background: "#D8F3DC",
    color: "#1B4332",
    textDecoration: "none",
    fontWeight: 700
  }
};
