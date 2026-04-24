import { useState } from "react";
import { api } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getApiErrorMessage, getRolePath } from "../services/authSession";

export default function Login() {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const res = await api.post("/Auth/login", {
        Email: email.trim(),
        Password: password
      });

      const session = loginStore(res.data);
      const targetPath = getRolePath(session?.roleId);

      navigate(targetPath, { replace: true });

    } catch (err) {
      alert(getApiErrorMessage(err, "Login failed."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.shell} aria-labelledby="login-title">
        <div style={styles.badge}>EcoBridge</div>
        <h1 id="login-title" style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Sign in to manage donations, charities, and volunteer activity in one place.</p>

        <form onSubmit={handleLogin} style={styles.form}>
          <label style={styles.label} htmlFor="login-email">Email</label>
          <input
            id="login-email"
            aria-label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label} htmlFor="login-password">Password</label>
          <input
            id="login-password"
            aria-label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          <p style={styles.footerText}>
            If you don’t have an account, <Link to="/register" style={styles.footerLink}>register</Link>.
          </p>
        </form>
      </section>
    </main>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: "24px",
    background:
      "radial-gradient(circle at top left, rgba(82, 184, 136, 0.24), transparent 38%), linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 50%, #B7E4C7 100%)"
  },
  shell: {
    width: "100%",
    maxWidth: "460px",
    background: "rgba(255, 255, 255, 0.94)",
    border: "1px solid rgba(45, 106, 79, 0.14)",
    borderRadius: "24px",
    boxShadow: "0 24px 70px rgba(27, 67, 50, 0.14)",
    padding: "32px"
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    padding: "6px 10px",
    borderRadius: "999px",
    background: "#D8F3DC",
    color: "#1B4332",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.12em",
    textTransform: "uppercase",
    marginBottom: "16px"
  },
  title: {
    margin: 0,
    fontSize: "32px",
    lineHeight: 1.1,
    color: "#1B4332",
    fontWeight: 700
  },
  subtitle: {
    margin: "10px 0 0",
    color: "#374151",
    fontSize: "15px",
    lineHeight: 1.6
  },
  form: {
    display: "grid",
    gap: "12px",
    marginTop: "24px"
  },
  label: {
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: "#2D6A4F",
    marginTop: "6px"
  },
  input: {
    width: "100%",
    borderRadius: "14px",
    border: "1px solid rgba(55, 65, 81, 0.2)",
    background: "#fff",
    padding: "14px 16px",
    fontSize: "15px",
    color: "#111827",
    outline: "none",
    boxSizing: "border-box"
  },
  button: {
    marginTop: "8px",
    width: "100%",
    border: "none",
    borderRadius: "14px",
    padding: "14px 16px",
    background: "#1B4332",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer"
  },
  footerText: {
    margin: "8px 0 0",
    color: "#374151",
    fontSize: "14px",
    lineHeight: 1.5,
    textAlign: "center"
  },
  footerLink: {
    color: "#2D6A4F",
    fontWeight: 700,
    textDecoration: "none"
  }
};