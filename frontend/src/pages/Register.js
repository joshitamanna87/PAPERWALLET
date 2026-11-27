import React, {
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import API from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] =
    useState({
      name: "",
      email: "",
      countryCode: "+91",
      mobile: "",
      dob: "",
      password: "",
      confirmPassword: "",
      college: "",
      course: "TYBCA",
      year: "",
      semester: ""
    });

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [generated, setGenerated] =
    useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const submit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (
      form.password !==
      form.confirmPassword
    ) {
      setError(
        "Password and Confirm Password do not match"
      );
      return;
    }

    if (!/^\d{10}$/.test(form.mobile)) {
      setError(
        "Mobile number must contain exactly 10 digits"
      );
      return;
    }

    try {
      const response =
        await API.post(
          "/auth/register",
          form
        );

      setMessage(
        response.data.message
      );

      setGenerated({
        userId:
          response.data.userId,
        username:
          response.data.username
      });

      setTimeout(() => {
        navigate("/login");
      }, 5000);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Registration failed"
      );
    }
  };

  return (
    <div className="form-page">
      <div className="form-container wide-form">
        <div className="page-heading">
          <span className="hero-badge">
            STUDENT REGISTRATION
          </span>

          <h1>
            Create Your Account
          </h1>

          <p>
            Student ID and username will
            be generated automatically.
          </p>
        </div>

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

        {generated && (
          <div className="generated-box">
            <h3>
              Your Account Details
            </h3>

            <p>
              <strong>
                Student ID:
              </strong>{" "}
              {generated.userId}
            </p>

            <p>
              <strong>
                Username:
              </strong>{" "}
              {generated.username}
            </p>
          </div>
        )}

        <form
          onSubmit={submit}
          className="form-grid"
        >
          <div className="input-group">
            <label>
              Full Name *
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              placeholder="Enter full name"
            />
          </div>

          <div className="input-group">
            <label>
              Birth Date *
            </label>

            <input
              type="date"
              name="dob"
              value={form.dob}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <label>
              Email *
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="example@gmail.com"
            />
          </div>

          <div className="input-group">
            <label>
              Mobile Number *
            </label>

            <div className="mobile-input">
              <select
                name="countryCode"
                value={
                  form.countryCode
                }
                onChange={
                  handleChange
                }
              >
                <option value="+91">
                  +91 India
                </option>
                <option value="+1">
                  +1 USA
                </option>
                <option value="+44">
                  +44 UK
                </option>
              </select>

              <input
                name="mobile"
                value={form.mobile}
                onChange={handleChange}
                maxLength="10"
                inputMode="numeric"
                placeholder="10 digit mobile"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label>
              College
            </label>

            <input
              name="college"
              value={form.college}
              onChange={handleChange}
              placeholder="College name"
            />
          </div>

          <div className="input-group">
            <label>
              Course
            </label>

            <select
              name="course"
              value={form.course}
              onChange={handleChange}
            >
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

          <div className="input-group">
            <label>
              Year
            </label>

            <select
              name="year"
              value={form.year}
              onChange={handleChange}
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

          <div className="input-group">
            <label>
              Semester
            </label>

            <select
              name="semester"
              value={form.semester}
              onChange={handleChange}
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

          <div className="input-group">
            <label>
              Password *
            </label>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              minLength="6"
              required
              placeholder="Minimum 6 characters"
            />
          </div>

          <div className="input-group">
            <label>
              Confirm Password *
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={
                form.confirmPassword
              }
              onChange={handleChange}
              required
              placeholder="Confirm password"
            />
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="primary-btn"
            >
              Create Account
            </button>

            <Link
              to="/login"
              className="secondary-btn"
            >
              Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;