import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getRoleName } from "../services/authSession";

export default function Navbar() {
  const navigate = useNavigate();

  const token = useAuthStore((s) => s.token);
  const roleId = useAuthStore((s) => s.roleId);
  const fullName = useAuthStore((s) => s.fullName);
  const logout = useAuthStore((s) => s.logout);
  const isLoggedIn = Boolean(token);
  const isAdmin = Number(roleId) === 1;

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const roleName = getRoleName(roleId);

  return (
    <nav style={styles.nav} aria-label="Primary navigation">
      <div style={styles.left}>
        <h3 style={styles.brand}>EcoBridge</h3>
        <span style={styles.meta}>{isLoggedIn ? fullName || roleName || "Member" : "Food rescue network"}</span>
      </div>

      <div style={styles.links}>
        {(!isLoggedIn || !isAdmin) && <a href="/#home" style={styles.linkButton}>Home</a>}
        {(!isLoggedIn || !isAdmin) && <a href="/#about" style={styles.linkButton}>About</a>}
        {(!isLoggedIn || !isAdmin) && <a href="/#services" style={styles.linkButton}>Services</a>}
        {(!isLoggedIn || !isAdmin) && <a href="/#map" style={styles.linkButton}>Map</a>}
        {(!isLoggedIn || !isAdmin) && <a href="/#feedback" style={styles.linkButton}>Feedback</a>}

        {isAdmin && <Link to="/admin/dashboard" style={styles.linkButton}>Admin Dashboard</Link>}
        {isAdmin && <Link to="/admin/donations" style={styles.linkButton}>Donations</Link>}
        {isAdmin && <Link to="/admin/assignments" style={styles.linkButton}>Assignments</Link>}
        {isAdmin && <Link to="/admin/users" style={styles.linkButton}>Users</Link>}
        {isLoggedIn && !isAdmin && <Link to="/profile" style={styles.linkButton}>Profile</Link>}
        {isLoggedIn && !isAdmin && roleId === 2 && <Link to="/donor" style={styles.linkButton}>Donor</Link>}
        {isLoggedIn && !isAdmin && roleId === 3 && <Link to="/charity" style={styles.linkButton}>Charity</Link>}
        {isLoggedIn && !isAdmin && roleId === 4 && <Link to="/volunteer" style={styles.linkButton}>Volunteer</Link>}
      </div>

      <div style={styles.actions}>
        {isLoggedIn ? (
          <button onClick={handleLogout} style={styles.logout} type="button">
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" style={styles.secondaryAction}>Login</Link>
            <Link to="/register" style={styles.logout}>Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    position: "sticky",
    top: 0,
    zIndex: 20,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "16px",
    padding: "14px 20px",
    background: "#1B4332",
    color: "white",
    boxShadow: "0 10px 30px rgba(27, 67, 50, 0.18)",
    flexWrap: "wrap"
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    minWidth: "fit-content"
  },
  brand: {
    margin: 0,
    fontSize: "18px",
    fontWeight: 700
  },
  meta: {
    fontSize: "12px",
    opacity: 0.8,
    whiteSpace: "nowrap"
  },
  links: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap",
    flex: 1,
    justifyContent: "center"
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexWrap: "wrap"
  },
  linkButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#fff",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.02em"
  },
  primaryButton: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#D8F3DC",
    color: "#1B4332",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.02em"
  },
  secondaryAction: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    border: "1px solid rgba(255, 255, 255, 0.18)",
    background: "transparent",
    color: "#fff",
    textDecoration: "none",
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.02em"
  },
  logout: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40px",
    padding: "0 14px",
    borderRadius: "999px",
    background: "#EF4444",
    border: "none",
    color: "white",
    cursor: "pointer",
    fontSize: "13px",
    fontWeight: 700,
    textDecoration: "none"
  }
};