import React from "react";
import { Link, useNavigate } from "react-router-dom";

function AdminHeader() {

  const navigate = useNavigate();

  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", {
      replace: true,
    });

  };


  return (

    <header className="admin-header">

      <div className="admin-header-inner">

        <Link
          to="/admin-dashboard"
          className="admin-logo"
        >
          🛡️ PaperWallet Admin
        </Link>


        <nav className="admin-nav">

          <Link to="/admin-dashboard">
            Dashboard
          </Link>

          <Link to="/manage-papers">
            Manage Papers
          </Link>

          <Link to="/students">
            Students
          </Link>

          <Link to="/activities">
            Activity
          </Link>

          <button
            onClick={logout}
            className="admin-logout"
          >
            Logout
          </button>

        </nav>

      </div>

    </header>

  );

}

export default AdminHeader;