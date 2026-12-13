
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../styles/Login.css";

function ShopEasyLogo() {
  return (
    <Link to="/" className="shopeasy-logo" aria-label="ShopEasy Home">
      <svg
        viewBox="0 0 64 64"
        className="shopeasy-logo-icon"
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
        <path
          d="M23 24h30l-5 12H26z"
          fill="#F97316"
        />
        <circle cx="27" cy="50" r="4.5" fill="currentColor" />
        <circle cx="48" cy="50" r="4.5" fill="currentColor" />
      </svg>

      <span className="logo-name">
        Shop<span>Easy</span>
      </span>
    </Link>
  );
}

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    localStorage.getItem("rememberedEmail") || ""
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    Boolean(localStorage.getItem("rememberedEmail"))
  );
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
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

    try {
      setLoading(true);

      const response = await API.post("/auth/login", {
        email: cleanEmail,
        password
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      if (rememberMe) {
        localStorage.setItem("rememberedEmail", cleanEmail);
      } else {
        localStorage.removeItem("rememberedEmail");
      }

      setMessage("Login successful! Redirecting...");
      setMessageType("success");

      const user = response.data.user;

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Login failed. Please check your details and try again."
      );
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* Left Shopping Section */}
      <section className="login-hero">

        <ShopEasyLogo />

        <div className="login-hero-content">
          <span className="hero-tag">YOUR ONE-STOP SHOPPING DESTINATION</span>

          <h1>
            Welcome Back!
            <br />
            <span>Shopping Made Easy.</span>
          </h1>

          <p>
            Sign in to explore amazing products, discover
            great deals and enjoy a smarter shopping experience.
          </p>

          <div className="shopping-illustration">
            <div className="illustration-circle circle-one"></div>
            <div className="illustration-circle circle-two"></div>

            <div className="shopping-bag bag-one">🛍️</div>
            <div className="shopping-bag bag-two">🎁</div>

            <div className="shopping-cart">
              <span>🛒</span>
              <strong>ShopEasy</strong>
              <small>Shop Smart. Live Easy.</small>
            </div>

            <div className="offer-tag">Special Deals!</div>
          </div>
        </div>

        <div className="login-hero-footer">
          <span>✓ Secure Shopping</span>
          <span>🚚 Fast Delivery</span>
          <span>★ Great Deals</span>
        </div>

      </section>

      {/* Right Login Section */}
      <section className="login-form-section">

        <div className="login-box">

          <div className="login-mobile-logo">
            <ShopEasyLogo />
          </div>

          <div className="login-heading">
            <span className="login-small-heading">WELCOME TO SHOPEASY</span>
            <h2>Login to Your Account</h2>
            <p>Welcome back! Please enter your details.</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="login-form-group">
              <label htmlFor="login-email">Email Address</label>

              <div className="login-input-wrapper">
                <span className="input-icon">✉</span>

                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="login-form-group">
              <label htmlFor="login-password">Password</label>

              <div className="login-input-wrapper">
                <span className="input-icon">🔒</span>

                <input
                  id="login-password"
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
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
            </div>

            {message && (
              <div
                className={`login-message ${messageType}`}
                role={messageType === "error" ? "alert" : "status"}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="login-spinner"></span>
                  Logging in...
                </>
              ) : (
                <>
                  Login to ShopEasy <span>→</span>
                </>
              )}
            </button>

          </form>

          <div className="login-divider">
            <span>YOUR SHOPPING JOURNEY STARTS HERE</span>
          </div>

          <p className="register-link">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <p className="login-security">
            🔒 Your account information is securely protected.
          </p>

        </div>

      </section>

    </div>
  );
}

export default Login;
