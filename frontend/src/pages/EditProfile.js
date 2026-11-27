import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

function EditProfile() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    countryCode: "+91",
    mobile: "",
    dob: "",
    college: "",
    course: "",
    year: "",
    semester: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user")) || {};

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);

      const response = await API.get("/auth/profile");

      const profile = response.data.user || response.data;

      setFormData({
        email: profile.email || "",
        countryCode: profile.countryCode || "+91",
        mobile: profile.mobile || "",
        dob: profile.dob
          ? profile.dob.substring(0, 10)
          : "",
        college: profile.college || "",
        course: profile.course || "",
        year: profile.year || "",
        semester: profile.semester || ""
      });

    } catch (err) {
      console.error("Profile Load Error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load profile"
      );

    } finally {
      setLoading(false);
    }
  };


  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    // Email validation
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Mobile validation
    if (!/^\d{10}$/.test(formData.mobile)) {
      setError(
        "Mobile number must contain exactly 10 digits."
      );
      return;
    }

    try {
      setSaving(true);

      const response = await API.put(
        "/auth/profile",
        formData
      );

      const updatedUser =
        response.data.user;

      // Update localStorage
      localStorage.setItem(
        "user",
        JSON.stringify(updatedUser)
      );

      setMessage(
        "Profile updated successfully."
      );

      // Small delay so user can see success
      setTimeout(() => {
        navigate("/profile");
      }, 1000);

    } catch (err) {
      console.error(
        "Profile Update Error:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Profile update failed."
      );

    } finally {
      setSaving(false);
    }
  };


  if (loading) {
    return (
      <div className="profile-loading">
        Loading profile...
      </div>
    );
  }


  return (
    <div className="student-page">

      {/* HEADER */}
      <header className="student-header">

        <div className="student-logo">
          <span>PaperWallet</span>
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
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/login");
            }}
          >
            Logout
          </button>

        </nav>

      </header>


      {/* MAIN */}
      <main className="edit-profile-page">

        <div className="edit-profile-header">

          <div>
            <span className="welcome-badge">
              PROFILE SETTINGS
            </span>

            <h1>
              Edit Profile
            </h1>

            <p>
              Update your personal and academic information.
            </p>
          </div>

          <Link
            to="/profile"
            className="back-profile-btn"
          >
            ← Back to Profile
          </Link>

        </div>


        {/* ERROR */}
        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}


        {/* SUCCESS */}
        {message && (
          <div className="profile-success">
            {message}
          </div>
        )}


        {/* FORM */}
        <form
          className="edit-profile-form"
          onSubmit={handleSubmit}
        >

          {/* READ ONLY INFORMATION */}

          <div className="form-section">

            <h2>
              Account Information
            </h2>

            <p className="form-section-info">
              These details are generated by the system
              and cannot be changed.
            </p>


            <div className="form-grid">

              <div className="form-group">

                <label>
                  Student ID
                </label>

                <input
                  type="text"
                  value={user.userId || ""}
                  disabled
                />

                <small>
                  Student ID cannot be changed.
                </small>

              </div>


              <div className="form-group">

                <label>
                  Username
                </label>

                <input
                  type="text"
                  value={user.username || ""}
                  disabled
                />

                <small>
                  Username cannot be changed.
                </small>

              </div>


              <div className="form-group">

                <label>
                  Full Name
                </label>

                <input
                  type="text"
                  value={user.name || ""}
                  disabled
                />

                <small>
                  Name cannot be changed.
                </small>

              </div>

            </div>

          </div>


          {/* EDITABLE INFORMATION */}

          <div className="form-section">

            <h2>
              Personal Information
            </h2>

            <div className="form-grid">

              <div className="form-group">

                <label>
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  Mobile Number
                </label>

                <div className="mobile-input-group">

                  <select
                    name="countryCode"
                    value={formData.countryCode}
                    onChange={handleChange}
                  >

                    <option value="+91">
                      +91
                    </option>

                    <option value="+1">
                      +1
                    </option>

                    <option value="+44">
                      +44
                    </option>

                    <option value="+61">
                      +61
                    </option>

                  </select>

                  <input
                    type="tel"
                    name="mobile"
                    value={formData.mobile}
                    onChange={handleChange}
                    maxLength="10"
                    placeholder="10 digit mobile number"
                    required
                  />

                </div>

              </div>


              <div className="form-group">

                <label>
                  Date of Birth
                </label>

                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleChange}
                  required
                />

              </div>


              <div className="form-group">

                <label>
                  College
                </label>

                <input
                  type="text"
                  name="college"
                  value={formData.college}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>

          </div>


          {/* ACADEMIC INFORMATION */}

          <div className="form-section">

            <h2>
              Academic Information
            </h2>

            <div className="form-grid">

              <div className="form-group">

                <label>
                  Course
                </label>

                <select
                  name="course"
                  value={formData.course}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Course
                  </option>

                  <option value="TYBCA">
                    TYBCA
                  </option>

                  <option value="SYBCA">
                    SYBCA
                  </option>

                  <option value="FYBCA">
                    FYBCA
                  </option>

                  <option value="BCA">
                    BCA
                  </option>

                </select>

              </div>


              <div className="form-group">

                <label>
                  Year
                </label>

                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Year
                  </option>

                  <option value="First Year">
                    First Year
                  </option>

                  <option value="Second Year">
                    Second Year
                  </option>

                  <option value="Third Year">
                    Third Year
                  </option>

                </select>

              </div>


              <div className="form-group">

                <label>
                  Semester
                </label>

                <select
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  required
                >

                  <option value="">
                    Select Semester
                  </option>

                  <option value="1">
                    Semester 1
                  </option>

                  <option value="2">
                    Semester 2
                  </option>

                  <option value="3">
                    Semester 3
                  </option>

                  <option value="4">
                    Semester 4
                  </option>

                  <option value="5">
                    Semester 5
                  </option>

                  <option value="6">
                    Semester 6
                  </option>

                </select>

              </div>

            </div>

          </div>


          {/* BUTTONS */}

          <div className="edit-profile-actions">

            <Link
              to="/profile"
              className="cancel-profile-btn"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="save-profile-btn"
              disabled={saving}
            >
              {saving
                ? "Updating..."
                : "✓ Update Profile"}
            </button>

          </div>

        </form>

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

export default EditProfile;