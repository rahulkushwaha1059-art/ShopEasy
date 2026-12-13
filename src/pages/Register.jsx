
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../styles/Register.css";

function ShopEasyLogo() {
  return (
    <Link to="/" className="register-logo" aria-label="ShopEasy Home">
      <svg
        viewBox="0 0 64 64"
        className="register-logo-icon"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7 10h8l7 31h29l8-23H19"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M23 24h30l-5 12H26z" fill="#F97316" />
        <circle cx="27" cy="50" r="4.5" fill="currentColor" />
        <circle cx="48" cy="50" r="4.5" fill="currentColor" />
      </svg>

      <span className="register-logo-name">
        Shop<span>Easy</span>
      </span>
    </Link>
  );
}

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  // Password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { score: 0, label: "" };

    let score = 0;

    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { score, label: "Weak" };
    if (score <= 3) return { score, label: "Medium" };

    return { score, label: "Strong" };
  };

  const strength = getPasswordStrength();

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setMessage("Please fill in all fields.");
      setMessageType("error");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      setMessageType("error");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/auth/register", {
        name: cleanName,
        email: cleanEmail,
        password
      });

      setMessage(
        response.data.message || "Account created successfully!"
      );
      setMessageType("success");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Registration failed. Please try again."
      );
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">

      {/* LEFT HERO SECTION */}
      <section className="register-hero">

        <ShopEasyLogo />

        <div className="register-hero-content">

          <span className="register-hero-tag">
            JOIN THE SHOPEASY FAMILY
          </span>

          <h1>
            Create Your Account.
            <br />
            <span>Start Shopping Smarter.</span>
          </h1>

          <p>
            Discover amazing products, enjoy exciting deals
            and make every shopping experience easier with ShopEasy.
          </p>

          <div className="register-shopping-art">

            <div className="register-art-circle"></div>

            <div className="register-art-bag bag-orange">
              🛍️
            </div>

            <div className="register-art-bag bag-blue">
              🎁
            </div>

            <div className="register-art-cart">
              <span>🛒</span>
              <strong>ShopEasy</strong>
              <small>Shop Smart. Live Easy.</small>
            </div>

            <div className="register-art-offer">
              Happy Shopping!
            </div>

          </div>

        </div>

        <div className="register-hero-footer">
          <span>✓ Easy Shopping</span>
          <span>🚚 Fast Delivery</span>
          <span>★ Great Deals</span>
        </div>

      </section>

      {/* RIGHT REGISTRATION SECTION */}
      <section className="register-form-section">

        <div className="register-box">

          <div className="register-mobile-logo">
            <ShopEasyLogo />
          </div>

          <div className="register-heading">

            <span className="register-small-heading">
              WELCOME TO SHOPEASY
            </span>

            <h2>Create Your Account</h2>

            <p>
              Get started with your free ShopEasy account.
            </p>

          </div>

          <form onSubmit={handleRegister}>

            {/* FULL NAME */}
            <div className="register-form-group">

              <label htmlFor="register-name">
                Full Name
              </label>

              <div className="register-input-wrapper">
                <span className="register-input-icon">♙</span>

                <input
                  id="register-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

            </div>

            {/* EMAIL */}
            <div className="register-form-group">

              <label htmlFor="register-email">
                Email Address
              </label>

              <div className="register-input-wrapper">
                <span className="register-input-icon">✉</span>

                <input
                  id="register-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            {/* PASSWORD */}
            <div className="register-form-group">

              <label htmlFor="register-password">
                Password
              </label>

              <div className="register-input-wrapper">

                <span className="register-input-icon">🔒</span>

                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>

              </div>

              {/* PASSWORD STRENGTH */}
              {password && (
                <div className="password-strength">

                  <div className="strength-info">
                    <span>Password Strength</span>
                    <strong className={`strength-${strength.label.toLowerCase()}`}>
                      {strength.label}
                    </strong>
                  </div>

                  <div className="strength-bars">
                    {[1, 2, 3, 4, 5].map((bar) => (
                      <span
                        key={bar}
                        className={
                          bar <= strength.score
                            ? `active ${strength.label.toLowerCase()}`
                            : ""
                        }
                      ></span>
                    ))}
                  </div>

                </div>
              )}

            </div>

            {/* CONFIRM PASSWORD */}
            <div className="register-form-group">

              <label htmlFor="register-confirm-password">
                Confirm Password
              </label>

              <div className="register-input-wrapper">

                <span className="register-input-icon">🔒</span>

                <input
                  id="register-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>

              </div>

            </div>

            {/* MESSAGE */}
            {message && (
              <div
                className={`register-message ${messageType}`}
                role={messageType === "error" ? "alert" : "status"}
              >
                {message}
              </div>
            )}

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              className="register-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="register-spinner"></span>
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account <span>→</span>
                </>
              )}
            </button>

          </form>

          <div className="register-divider">
            <span>START YOUR SHOPPING JOURNEY</span>
          </div>

          <p className="login-link">
            Already have an account?
            <Link to="/login"> Login</Link>
          </p>

          <p className="register-security">
            🔒 Your information is securely protected.
          </p>

        </div>

      </section>

    </div>
  );
}

export default Register;
