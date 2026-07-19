import { useState } from "react";
import { api } from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getApiErrorMessage, getRolePath } from "../services/authSession";
import "./auth.css";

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
      const res = await api.post("/api/auth/login", {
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
    <main className="page-auth">
      <section className="auth-panel-shell" aria-labelledby="login-title">
        <div className="auth-panel-badge">EcoBridge</div>
        <h1 id="login-title" className="auth-panel-title">Welcome back</h1>
        <p className="auth-panel-subtitle">Sign in to manage donations, charities, and volunteer activity in one place.</p>

        <form onSubmit={handleLogin} className="auth-panel-form">
          <label className="auth-panel-label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="auth-panel-input"
            aria-label="Email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="auth-panel-label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="auth-panel-input"
            aria-label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit" disabled={isSubmitting} className="auth-panel-button">
            {isSubmitting ? "Logging in..." : "Login"}
          </button>

          <p className="auth-panel-footer">
            If you don't have an account, <Link to="/register" className="auth-panel-link">register</Link>.
          </p>
        </form>
      </section>
    </main>
  );
}