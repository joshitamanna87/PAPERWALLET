import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {

  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">

      <Link to="/" className="logo">
        📚 OPMS
      </Link>

      <div className="nav-links">

        <Link to="/">
          Home
        </Link>

        {!user && (
          <>
            <Link to="/login">
              Login
            </Link>

            <Link to="/register">
              Register
            </Link>
          </>
        )}

        {user && user.role === "student" && (
          <>
            <Link to="/student-dashboard">
              Dashboard
            </Link>

            <Link to="/papers">
              View Papers
            </Link>

            <button onClick={logout}>
              Logout
            </button>
          </>
        )}

        {user && user.role === "admin" && (
          <>
            <Link to="/admin-dashboard">
              Admin Dashboard
            </Link>

            <Link to="/upload-paper">
              Upload Paper
            </Link>

            <Link to="/papers">
              All Papers
            </Link>

            <button onClick={logout}>
              Logout
            </button>
          </>
        )}

      </div>

    </nav>
  );
}

export default Navbar;