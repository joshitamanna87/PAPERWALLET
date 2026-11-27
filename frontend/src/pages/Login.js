import React, {
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import API from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!form.email || !form.password) {
      setError(
        "Please enter email and password"
      );
      return;
    }

    try {
      setLoading(true);

      const response =
        await API.post(
          "/auth/login",
          form
        );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(
          response.data.user
        )
      );

      if (
        response.data.user.role ===
        "admin"
      ) {
        navigate("/admin-dashboard");
      } else {
        navigate("/student-dashboard");
      }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Invalid email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="hero-content">
          <span className="hero-badge">
            ONLINE PAPER MANAGEMENT
          </span>

          <h1>
            Your Papers.
            <br />
            Your Wallet.
          </h1>

          <p>
            Store, manage and access
            academic papers easily
            with PaperWallet.
          </p>
        </div>
      </div>

      <div className="auth-right">
        <form
          className="auth-card"
          onSubmit={handleSubmit}
        >
          <div className="auth-logo">
            📚
          </div>

          <h2>Welcome Back</h2>

          <p className="form-subtitle">
            Login to your PaperWallet
            account
          </p>

          {error && (
            <div className="error-box">
              {error}
            </div>
          )}

          <label>Email</label>

          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />

          <label>Password</label>

          <div className="password-box">
            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }
            >
              {showPassword
                ? "Hide"
                : "Show"}
            </button>
          </div>

          <div className="form-row">
            <span></span>

            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          <button
            className="primary-btn full-btn"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <p className="register-text">
            Don't have an account?
            {" "}
            <Link to="/register">
              Create New Account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;