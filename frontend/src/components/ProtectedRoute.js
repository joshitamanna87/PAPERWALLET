import React from "react";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, role }) {

  const token = localStorage.getItem("token");
  const userString = localStorage.getItem("user");

  // Token nathi
  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  let user = null;

  try {
    user = userString
      ? JSON.parse(userString)
      : null;
  } catch (error) {
    console.error("User data error:", error);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // User data missing
  if (!user) {
    localStorage.removeItem("token");

    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  // Role check
  if (role && user.role !== role) {

    if (user.role === "admin") {
      return (
        <Navigate
          to="/admin-dashboard"
          replace
        />
      );
    }

    return (
      <Navigate
        to="/student-dashboard"
        replace
      />
    );
  }

  return children;
}

export default ProtectedRoute;