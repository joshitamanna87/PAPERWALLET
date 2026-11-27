import React, {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import API from "../services/api";

function ForgotPassword() {
  const navigate = useNavigate();

  const [captcha, setCaptcha] =
    useState("");

  const [captchaId, setCaptchaId] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [answer, setAnswer] =
    useState("");

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const loadCaptcha = async () => {
    try {
      const response =
        await API.get(
          "/auth/captcha"
        );

      setCaptcha(
        response.data.captcha
      );

      setCaptchaId(
        response.data.captchaId
      );
    } catch {
      setError(
        "Unable to generate CAPTCHA"
      );
    }
  };

  useEffect(() => {
    loadCaptcha();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    try {
      const response =
        await API.post(
          "/auth/forgot-password",
          {
            email,
            captchaId,
            captchaAnswer:
              answer
          }
        );

      setMessage(
        response.data.message
      );

      setTimeout(() => {
        navigate(
          `/reset-password/${response.data.resetToken}`
        );
      }, 1200);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Request failed"
      );

      loadCaptcha();
      setAnswer("");
    }
  };

  return (
    <div className="auth-page single-auth">
      <form
        className="auth-card"
        onSubmit={submit}
      >
        <div className="auth-logo">
          🔐
        </div>

        <h2>
          Forgot Password
        </h2>

        <p className="form-subtitle">
          Verify your email and CAPTCHA
        </p>

        {error && (
          <div className="error-box">
            {error}
          </div>
        )}

        {message && (
          <div className="success-box">
            {message}
          </div>
        )}

        <label>Email</label>

        <input
          type="email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
          placeholder="Registered email"
        />

        <label>
          CAPTCHA
        </label>

        <div className="captcha-row">
          <div className="captcha-code">
            {captcha}
          </div>

          <button
            type="button"
            className="secondary-btn"
            onClick={loadCaptcha}
          >
            ↻
          </button>
        </div>

        <input
          value={answer}
          onChange={(e) =>
            setAnswer(e.target.value)
          }
          required
          placeholder="Enter CAPTCHA"
        />

        <button className="primary-btn full-btn">
          Verify & Continue
        </button>

        <Link
          to="/login"
          className="back-link"
        >
          ← Back to Login
        </Link>
      </form>
    </div>
  );
}

export default ForgotPassword;