import React from "react";
import { Link, useNavigate } from "react-router-dom";

function StudentDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user")) || {};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="student-page">

      {/* HEADER */}
      <header className="student-header">
        <div className="student-logo">
          <span>PaperWallet</span>
          <small> • Online Paper Management System</small>
        </div>

        <nav className="student-nav">
          <Link to="/student-dashboard">Home</Link>

          <Link to="/papers">Browse Papers</Link>

          <Link to="/my-downloads">My Downloads</Link>

          <Link to="/profile">Profile</Link>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="student-main">

        {/* WELCOME SECTION */}
        <section className="student-welcome">

          <div className="welcome-left">

            <span className="welcome-badge">
              STUDENT DASHBOARD
            </span>

            <h1>
              Welcome, {user.name || "Student"} 👋
            </h1>

            <p>
              Access your academic papers and manage your
              student profile from one place.
            </p>

          </div>

          <div className="student-id-box">

            <span>Student ID</span>

            <strong>
              {user.userId || "PW1001"}
            </strong>

          </div>

        </section>

        {/* STUDENT INFORMATION */}
        <section className="student-info-grid">

          <div className="info-card">
            <span>Course</span>
            <strong>{user.course || "TYBCA"}</strong>
          </div>

          <div className="info-card">
            <span>Year</span>
            <strong>{user.year || "Third Year"}</strong>
          </div>

          <div className="info-card">
            <span>Semester</span>
            <strong>{user.semester || "5"}</strong>
          </div>

          <div className="info-card">
            <span>College</span>
            <strong>{user.college || "Your College"}</strong>
          </div>

        </section>

        {/* PAPER SECTION */}
        <section className="dashboard-section">

          <div className="section-heading">

            <div>
              <h2>Browse Papers</h2>

              <p>
                Find papers according to your academic requirement.
              </p>
            </div>

            <Link
              to="/papers"
              className="view-all-btn"
            >
              View All Papers →
            </Link>

          </div>

          <div className="paper-category-grid">

            <Link
              to="/papers?category=Internal"
              className="paper-category-card"
            >
              <div className="category-icon">
                📝
              </div>

              <h3>Internal Papers</h3>

              <p>
                Internal examination papers
              </p>
            </Link>


            <Link
              to="/papers?category=External"
              className="paper-category-card"
            >
              <div className="category-icon">
                📄
              </div>

              <h3>External Papers</h3>

              <p>
                University examination papers
              </p>
            </Link>


            <Link
              to="/papers?category=Practical"
              className="paper-category-card"
            >
              <div className="category-icon">
                💻
              </div>

              <h3>Practical Papers</h3>

              <p>
                Practical examination papers
              </p>
            </Link>

          </div>

        </section>


        {/* MY DOWNLOADS SECTION */}
        <section className="my-downloads-box">

          <div className="downloads-icon">
            📥
          </div>

          <div className="downloads-content">

            <h2>My Downloads</h2>

            <p>
              View all papers that you have downloaded.
            </p>

          </div>

          <Link
            to="/my-downloads"
            className="downloads-btn"
          >
            View My Downloads →
          </Link>

        </section>

      </main>


      {/* FOOTER */}
      <footer className="student-footer">

        <div>
          PaperWallet • Online Paper Management System
        </div>

        <div>
          © 2026 PaperWallet
        </div>

      </footer>

    </div>
  );
}

export default StudentDashboard;