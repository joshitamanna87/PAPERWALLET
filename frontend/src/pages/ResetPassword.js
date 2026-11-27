import React, {
  useState
} from "react";

import {
  useNavigate,
  useParams
} from "react-router-dom";

import API from "../services/api";

function ResetPassword() {
  const { token } = useParams();

  const navigate = useNavigate();

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword
  ] = useState("");

  const [error, setError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const submit = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters"
      );
      return;
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        "Passwords do not match"
      );
      return;
    }

    try {
      const response =
        await API.post(
          `/auth/reset-password/${token}`,
          {
            password,
            confirmPassword
          }
        );

      setMessage(
        response.data.message
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Password reset failed"
      );
    }
  };

  return (
    <div className="auth-page single-auth">
      <form
        className="auth-card"
        onSubmit={submit}
      >
        <div className="auth-logo">
          🔑
        </div>

        <h2>
          Reset Password
        </h2>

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

        <label>
          New Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          required
        />

        <label>
          Confirm Password
        </label>

        <input
          type="password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          required
        />

        <button className="primary-btn full-btn">
          Reset Password
        </button>
      </form>
    </div>
  );
}

export default ResetPassword;