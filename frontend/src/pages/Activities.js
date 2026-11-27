import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function Activities() {
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==============================
  // LOAD ACTIVITIES
  // ==============================
  const loadActivities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/activities");

      setActivities(response.data.activities || response.data || []);
    } catch (err) {
      console.error("Activity Error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
        return;
      }

      setError(
        err.response?.data?.message ||
          "Unable to load student activities"
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadActivities();
  }, [loadActivities]);

  // ==============================
  // LOGOUT
  // ==============================
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  // ==============================
  // FORMAT DATE
  // ==============================
  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ==============================
  // GET INITIAL
  // ==============================
  const getInitial = (name) => {
    if (!name) return "S";

    return name.charAt(0).toUpperCase();
  };

  // ==============================
  // ACTION CLASS
  // ==============================
  const getActionClass = (action) => {
    if (!action) return "activity-action";

    const value = action.toLowerCase();

    if (value.includes("login")) {
      return "activity-action login";
    }

    if (value.includes("download")) {
      return "activity-action download";
    }

    if (value.includes("update")) {
      return "activity-action update";
    }

    if (value.includes("registration")) {
      return "activity-action registration";
    }

    if (value.includes("view")) {
      return "activity-action view";
    }

    return "activity-action";
  };

  return (
    <div className="admin-page">
      {/* =====================================
          ADMIN HEADER
      ====================================== */}
      <header className="admin-header">
        <div className="admin-header-inner">

          {/* Logo */}
          <Link to="/admin-dashboard" className="admin-logo">
            <span className="admin-logo-icon">🛡️</span>
            <span>PaperWallet Admin</span>
          </Link>

          {/* Navigation */}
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

            <Link
              to="/activities"
              className="active"
            >
              Activity
            </Link>

            <button
              type="button"
              className="admin-logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>

          </nav>
        </div>
      </header>

      {/* =====================================
          MAIN CONTENT
      ====================================== */}
      <main className="activity-main">

        {/* Page Heading */}
        <div className="activity-page-top">

          <div>
            <div className="activity-badge">
              STUDENT ACTIVITY
            </div>

            <h1>Student Activity</h1>

            <p>
              Monitor student login, profile updates,
              paper views and downloads.
            </p>
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            className="activity-refresh-btn"
            onClick={loadActivities}
            disabled={loading}
          >
            {loading ? "Loading..." : "↻ Refresh"}
          </button>

        </div>

        {/* =====================================
            ERROR
        ====================================== */}
        {error && (
          <div className="activity-error">
            {error}
          </div>
        )}

        {/* =====================================
            LOADING
        ====================================== */}
        {loading ? (
          <div className="activity-empty-box">
            <div className="activity-loader">
              Loading activities...
            </div>
          </div>
        ) : activities.length === 0 ? (

          /* =====================================
             NO ACTIVITY
          ====================================== */
          <div className="activity-empty-box">

            <div className="activity-empty-icon">
              📊
            </div>

            <h2>No Activity Found</h2>

            <p>
              Student activity will appear here after
              login, profile update or paper download.
            </p>

          </div>

        ) : (

          /* =====================================
             ACTIVITY TABLE
          ====================================== */
          <section className="activity-section">

            <div className="activity-count">
              {activities.length}{" "}
              {activities.length === 1
                ? "Activity"
                : "Activities"}{" "}
              Found
            </div>

            <div className="activity-table-wrapper">

              <table className="activity-table">

                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Student ID</th>
                    <th>Action</th>
                    <th>Description</th>
                    <th>Date & Time</th>
                  </tr>
                </thead>

                <tbody>

                  {activities.map((activity, index) => {

                    const student =
                      activity.user ||
                      activity.student ||
                      {};

                    const studentName =
                      student.name ||
                      activity.studentName ||
                      "Unknown Student";

                    const studentEmail =
                      student.email ||
                      activity.email ||
                      "";

                    const studentId =
                      student.userId ||
                      activity.userId ||
                      activity.studentId ||
                      "-";

                    const action =
                      activity.action ||
                      "Activity";

                    const description =
                      activity.description ||
                      activity.details ||
                      "-";

                    const date =
                      activity.createdAt ||
                      activity.timestamp ||
                      activity.updatedAt;

                    return (
                      <tr key={activity._id || index}>

                        {/* Student */}
                        <td>
                          <div className="activity-student">

                            <div className="activity-avatar">
                              {getInitial(studentName)}
                            </div>

                            <div className="activity-student-info">

                              <strong>
                                {studentName}
                              </strong>

                              {studentEmail && (
                                <span>
                                  {studentEmail}
                                </span>
                              )}

                            </div>

                          </div>
                        </td>

                        {/* Student ID */}
                        <td>
                          <span className="student-id-badge">
                            {studentId}
                          </span>
                        </td>

                        {/* Action */}
                        <td>
                          <span
                            className={getActionClass(action)}
                          >
                            {action}
                          </span>
                        </td>

                        {/* Description */}
                        <td>
                          <span className="activity-description">
                            {description}
                          </span>
                        </td>

                        {/* DATE */}

                       <td>

                       <span className="activity-date">

                          {formatDate(date)}

                         </span>

                       </td>

                      </tr>
                    );
                  })}

                </tbody>

              </table>

            </div>

          </section>
        )}

      </main>

      {/* =====================================
          FOOTER
      ====================================== */}
      <footer className="admin-footer">

        <div>
          <strong>PaperWallet</strong>
          {" • "}Online Paper Management System
        </div>

        <div>
          © 2026 PaperWallet
        </div>

      </footer>

    </div>
  );
}

export default Activities;