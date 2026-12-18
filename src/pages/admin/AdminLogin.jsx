import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginAdmin } from "../../services/adminAuthService";
import { useAuth } from "../../context/AuthContext";
import "./AdminLogin.css";

function AdminLogin({ onLoginSuccess }) {
  const navigate = useNavigate();
  const { refreshAuth } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await loginAdmin(email.trim(), password);
      await refreshAuth();
      if (onLoginSuccess) {
        onLoginSuccess(result);
      }
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="miteatra-login">
      <section className="login-visual">
        <div className="visual-overlay" />

        <div className="visual-top">
          <div className="brand-mark">M.</div>
          <span className="brand-name">MITEATRA</span>
        </div>

        <div className="visual-content">
          <span className="visual-eyebrow">THE ART OF SERVING</span>
          <h1>
            Every great
            <br />
            experience starts
            <br />
            <em>behind the scenes.</em>
          </h1>
          <p>
            Manage your kitchen, bring people together,
            and make every meal memorable.
          </p>
        </div>

        <div className="visual-footer">
          <span>CRAFTED WITH CARE</span>
          <span>EST. MITEATRA</span>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-panel-inner">
          <div className="mobile-brand">
            <div className="brand-mark">M.</div>
            <span className="brand-name">MITEATRA</span>
          </div>

          <div className="login-heading">
            <span className="login-eyebrow">ADMINISTRATION PORTAL</span>
            <h2>Welcome back<span>.</span></h2>
            <p>Sign in to continue managing your workspace.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="admin-email">EMAIL ADDRESS</label>
              <input
                id="admin-email"
                type="email"
                placeholder="Enter your admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="admin-password">PASSWORD</label>
              <div className="password-wrapper">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "HIDE" : "SHOW"}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-message login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner" />
                  Signing you in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <span className="submit-arrow">↗</span>
                </>
              )}
            </button>
          </form>

          <div className="login-security">
            <span className="security-icon">✦</span>
            <span>Secure access for authorized administrators only</span>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-xs font-bold tracking-wider text-[#702632] hover:underline"
            >
              ← Back to Student Login
            </Link>
          </div>

          <div className="login-bottom">
            <span>© 2026 MITEATRA</span>
            <span>MADE FOR BETTER EXPERIENCES</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default AdminLogin;
