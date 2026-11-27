import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Profile() {

  const navigate = useNavigate();

  const user =
    JSON.parse(
      localStorage.getItem("user")
    ) || {};


  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");

  };


  const formatDate = (date) => {

    if (!date) {
      return "Not available";
    }

    return new Date(date).toLocaleDateString(
      "en-GB"
    );

  };


  return (
    <div className="student-page">

      {/* HEADER */}
      <header className="student-header">

        <div className="student-logo">

          <span>
            PaperWallet
          </span>

          <small>
            {" "}• Online Paper Management System
          </small>

        </div>


        <nav className="student-nav">

          <Link to="/student-dashboard">
            Home
          </Link>

          <Link to="/papers">
            Browse Papers
          </Link>

          <Link to="/my-downloads">
            My Downloads
          </Link>

          <Link
            to="/profile"
            className="active"
          >
            Profile
          </Link>

          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>

        </nav>

      </header>


      {/* MAIN */}
      <main className="profile-page">

        {/* PROFILE TOP */}
        <section className="profile-top-card">

          <div className="profile-avatar">

            {user.name
              ? user.name
                  .charAt(0)
                  .toUpperCase()
              : "S"}

          </div>


          <div className="profile-main-info">

            <h1>
              {user.name || "Student"}
            </h1>

            <p>
              {user.email || "No email"}
            </p>

          </div>


          <Link
            to="/profile/edit"
            className="edit-profile-btn"
          >
            ✎ Edit Profile
          </Link>

        </section>


        {/* ACCOUNT INFORMATION */}
        <section className="profile-section">

          <div className="profile-section-heading">

            <div>

              <h2>
                Account Information
              </h2>

              <p>
                System generated account details
              </p>

            </div>

          </div>


          <div className="profile-grid">

            <div className="profile-info-card">

              <span>
                Student ID
              </span>

              <strong>
                {user.userId || "N/A"}
              </strong>

              <small>
                This ID cannot be changed.
              </small>

            </div>


            <div className="profile-info-card">

              <span>
                Username
              </span>

              <strong>
                {user.username || "N/A"}
              </strong>

              <small>
                Username cannot be changed.
              </small>

            </div>


            <div className="profile-info-card">

              <span>
                Full Name
              </span>

              <strong>
                {user.name || "N/A"}
              </strong>

              <small>
                Name cannot be changed.
              </small>

            </div>

          </div>

        </section>


        {/* PERSONAL INFORMATION */}
        <section className="profile-section">

          <div className="profile-section-heading">

            <div>

              <h2>
                Personal Information
              </h2>

              <p>
                Your current personal details
              </p>

            </div>

          </div>


          <div className="profile-grid">

            <div className="profile-info-card">

              <span>
                Email
              </span>

              <strong>
                {user.email || "N/A"}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                Mobile
              </span>

              <strong>
                {user.countryCode || "+91"}{" "}
                {user.mobile || "N/A"}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                Date of Birth
              </span>

              <strong>
                {formatDate(user.dob)}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                College
              </span>

              <strong>
                {user.college || "N/A"}
              </strong>

            </div>

          </div>

        </section>


        {/* ACADEMIC INFORMATION */}
        <section className="profile-section">

          <div className="profile-section-heading">

            <div>

              <h2>
                Academic Information
              </h2>

              <p>
                Your current academic details
              </p>

            </div>

          </div>


          <div className="profile-grid">

            <div className="profile-info-card">

              <span>
                Course
              </span>

              <strong>
                {user.course || "N/A"}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                Year
              </span>

              <strong>
                {user.year || "N/A"}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                Semester
              </span>

              <strong>
                {user.semester || "N/A"}
              </strong>

            </div>


            <div className="profile-info-card">

              <span>
                Last Profile Update
              </span>

              <strong>
                {user.updatedAt
                  ? new Date(
                      user.updatedAt
                    ).toLocaleString()
                  : "Not available"}
              </strong>

            </div>

          </div>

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

export default Profile;