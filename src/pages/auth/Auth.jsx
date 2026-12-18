import { useState } from "react";
import {
  Eye,
  EyeOff,
  Utensils,
  ArrowRight,
  UserRound,
  LockKeyhole,
  Mail
} from "lucide-react";
import { motion } from "framer-motion";
import { loginStudent, registerStudent } from "../../services/authService";

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    fullName: "",
    registerNumber: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  };

  const switchMode = (mode) => {
    setIsLogin(mode);
    setError("");
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        await loginStudent(formData.registerNumber, formData.password);
        setMessage("Welcome back! Login successful.");
      } else {
        await registerStudent(formData);
        setMessage("Registration successful! Please login.");
        setIsLogin(true);
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-container">

        <section className="auth-visual">
          <img
            src="/miteatra-hero.jpg"
            alt="Snacks served at a college canteen"
            className="auth-food-image"
          />

          <div className="auth-image-overlay" />

          <div className="auth-brand">
            <Utensils size={32} strokeWidth={2.2} />
            <span>MITEATRA</span>
          </div>

          <div className="auth-visual-content">
            <span className="auth-eyebrow">YOUR CAMPUS. YOUR CANTEEN.</span>

            <h1>
              Good food.
              <br />
              No long queues.
            </h1>

            <p>
              Your favourite campus snacks are just a few clicks away.
              Order ahead and make every break count.
            </p>

            <div className="auth-visual-line">
              <span />
              ORDER · PICK · ENJOY
            </div>
          </div>

          <div className="auth-image-decoration" />
        </section>

        <section className="auth-form-section">
          <motion.div
            key={isLogin ? "login" : "register"}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="auth-form-wrapper"
          >
            <div className="auth-mobile-brand">
              <Utensils size={27} />
              <span>MITEATRA</span>
            </div>

            <div className="auth-heading">
              <span>WELCOME {isLogin ? "BACK" : "ABOARD"}</span>

              <h2>
                {isLogin ? "Let's eat." : "Join the table."}
              </h2>

              <p>
                {isLogin
                  ? "Your favourite campus food is just a login away."
                  : "Create your account and enjoy a better campus food experience."}
              </p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={isLogin ? "active" : ""}
                onClick={() => switchMode(true)}
              >
                Login
              </button>

              <button
                type="button"
                className={!isLogin ? "active" : ""}
                onClick={() => switchMode(false)}
              >
                Create account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">

              {!isLogin && (
                <>
                  <div className="auth-field">
                    <label>Full name</label>

                    <div className="auth-input-wrapper">
                      <UserRound size={19} />

                      <input
                        type="text"
                        name="fullName"
                        placeholder="Enter your full name"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label>Email address</label>

                    <div className="auth-input-wrapper">
                      <Mail size={19} />

                      <input
                        type="email"
                        name="email"
                        placeholder="Enter your college email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="auth-field">
                <label>Register number</label>

                <div className="auth-input-wrapper">
                  <UserRound size={19} />

                  <input
                    type="text"
                    name="registerNumber"
                    placeholder="Enter your register number"
                    value={formData.registerNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label>Password</label>

                <div className="auth-input-wrapper">
                  <LockKeyhole size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {!isLogin && (
                <div className="auth-field">
                  <label>Confirm password</label>

                  <div className="auth-input-wrapper">
                    <LockKeyhole size={19} />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      minLength={8}
                      required
                    />

                    <button
                      type="button"
                      className="auth-eye"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword
                        ? <EyeOff size={20} />
                        : <Eye size={20} />}
                    </button>
                  </div>
                </div>
              )}

              {error && <div className="auth-error">{error}</div>}

              {message && <div className="auth-success">{message}</div>}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? "Please wait..."
                    : isLogin
                    ? "Sign in"
                    : "Create account"}
                </span>

                {!loading && <ArrowRight size={20} />}
              </button>
            </form>

            <p className="auth-switch">
              {isLogin ? "New to MITEATRA?" : "Already have an account?"}

              <button
                type="button"
                onClick={() => switchMode(!isLogin)}
              >
                {isLogin ? "Register here" : "Login here"}
              </button>
            </p>

            <div className="auth-footer">
              <Utensils size={16} />
              <p>GOOD FOOD. GOOD MOOD.</p>
              <span>© 2026 MITEATRA · Made for better campus dining.</span>
            </div>
          </motion.div>
        </section>

      </div>
    </main>
  );
}

export default Auth;