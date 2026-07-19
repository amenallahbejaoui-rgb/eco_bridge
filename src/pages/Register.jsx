import { useState } from "react";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getApiErrorMessage, getRolePath } from "../services/authSession";
import "./auth.css";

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
      await api.post("/api/auth/register", {
        FullName: form.fullName.trim(),
        Email: form.email.trim(),
        Phone: form.phone.trim(),
        Password: form.password.trim(),
        RoleId: form.roleId
      });

      // On successful registration, redirect to login page instead of auto-login
      alert("Registration successful! Please login.");
      navigate("/login", { replace: true });
    } catch (err) {
      alert(getApiErrorMessage(err, "Registration failed."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="page-auth">
      <section className="auth-panel-shell" aria-labelledby="register-title">
        <div className="auth-panel-badge">EcoBridge</div>
        <h1 id="register-title" className="auth-panel-title">Create your account</h1>
        <p className="auth-panel-subtitle">Join the platform as a donor, charity, or volunteer and start using the system right away.</p>

        <form onSubmit={handleSubmit} className="auth-panel-form">
          <label className="auth-panel-label" htmlFor="register-fullName">Full name</label>
          <input
            id="register-fullName"
            className="auth-panel-input"
            aria-label="Full name"
            autoComplete="name"
            placeholder="Your full name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />

          <label className="auth-panel-label" htmlFor="register-email">Email</label>
          <input
            id="register-email"
            className="auth-panel-input"
            aria-label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />

          <label className="auth-panel-label" htmlFor="register-phone">Phone</label>
          <input
            id="register-phone"
            className="auth-panel-input"
            aria-label="Phone"
            autoComplete="tel"
            placeholder="Phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />

          <label className="auth-panel-label" htmlFor="register-password">Password</label>
          <input
            id="register-password"
            className="auth-panel-input"
            aria-label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />

          <label className="auth-panel-label" htmlFor="register-role">Account type</label>
          <select
            id="register-role"
            className="auth-panel-select"
            aria-label="Account type"
            value={form.roleId}
            onChange={(e) => setForm({ ...form, roleId: Number(e.target.value) })}
          >
            <option value={2}>Donor</option>
            <option value={3}>Charity</option>
            <option value={4}>Volunteer</option>
          </select>

          <button type="submit" disabled={isSubmitting} className="auth-panel-button">
            {isSubmitting ? "Registering..." : "Register"}
          </button>
        </form>
      </section>
    </main>
  );
}