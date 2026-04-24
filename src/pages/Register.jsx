import { useState } from "react";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getApiErrorMessage, getRolePath } from "../services/authSession";

export default function Register() {
  const navigate = useNavigate();
  const loginStore = useAuthStore((s) => s.login);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    roleId: 2
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      const res = await api.post("/Auth/register", {
        FullName: form.fullName.trim(),
        Email: form.email.trim(),
        Phone: form.phone.trim(),
        Password: form.password.trim(),
        RoleId: form.roleId
      });

      const session = loginStore(res.data);
      if (session?.roleId) {
        navigate(getRolePath(session.roleId), { replace: true });
        return;
      }

      navigate("/login", { replace: true });
    } catch (err) {
      alert(getApiErrorMessage(err, "Registration failed."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main style={styles.page}>
      <section style={styles.shell} aria-labelledby="register-title">
        <div style={styles.badge}>EcoBridge</div>
        <h1 id="register-title" style={styles.title}>Create your account</h1>
        <p style={styles.subtitle}>Join the platform as a donor, charity, or volunteer and start using the system right away.</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label} htmlFor="register-fullName">Full name</label>
          <input
            id="register-fullName"
            aria-label="Full name"
            autoComplete="name"
            placeholder="Your full name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            style={styles.input}
          />

          <label style={styles.label} htmlFor="register-email">Email</label>
          <input
            id="register-email"
            aria-label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={styles.input}
          />

          <label style={styles.label} htmlFor="register-phone">Phone</label>
          <input
            id="register-phone"
            aria-label="Phone"
            autoComplete="tel"
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            style={styles.input}
          />

          <label style={styles.label} htmlFor="register-password">Password</label>
          <input
            id="register-password"
            aria-label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            style={styles.input}
          />

          <label style={styles.label} htmlFor="register-role">Account type</label>
          <select
            id="register-role"
            aria-label="Account type"
            value={form.roleId}
            onChange={(e) => setForm({ ...form, roleId: Number(e.target.value) })}
            style={styles.select}
          >
            <option value={2}>Donor</option>
            <option value={3}>Charity</option>
            <option value={4}>Volunteer</option>
          </select>

          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? "Registering..." : "Register"}
          </button>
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
      "radial-gradient(circle at top right, rgba(82, 184, 136, 0.22), transparent 34%), linear-gradient(135deg, #D8F3DC 0%, #F8FAFC 52%, #CDEFD8 100%)"
  },
  shell: {
    width: "100%",
    maxWidth: "520px",
    background: "rgba(255, 255, 255, 0.96)",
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
  select: {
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
    background: "#2D6A4F",
    color: "#fff",
    fontSize: "15px",
    fontWeight: 700,
    cursor: "pointer"
  }
};