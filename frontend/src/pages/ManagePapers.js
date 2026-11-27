import React, { useEffect, useMemo, useState } from "react";
import API from "../services/api";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

const YEARS = [
  "2020-2021",
  "2021-2022",
  "2022-2023",
  "2023-2024",
  "2024-2025",
  "2025-2026"
];

const SEMESTERS = ["1", "2", "3", "4", "5", "6"];
const TYPES = ["Internal", "External", "Practical"];

const SUBJECTS = {
  "1": [
    { name: "Communication Skill" },
    { name: "Mathematics" },
    { name: "Introduction to Computer" },
    { name: "Computer Programming & Programming Methodology", both: true },
    { name: "Data Processing Analysis", both: true }
  ],
  "2": [
    { name: "Computerized Financial Accounting" },
    { name: "Operating System", both: true },
    { name: "Programming Skills", both: true },
    { name: "RDBMS" }
  ],
  "3": [
    { name: "Statistical Method and Data Analysis" },
    { name: "Database Handling Using Python", both: true },
    { name: "OOPS", both: true },
    { name: "Web Designing", both: true },
    { name: "Mobile Application Development I", both: true }
  ],
  "4": [
    { name: "Internet of Things" },
    { name: "Java Programming Language", both: true },
    { name: ".NET Programming", both: true },
    { name: "Web Designing 2", both: true },
    { name: "Mobile Application Development II", both: true }
  ],
  "5": [
    { name: "Fundamentals of LOS", both: true },
    { name: "Network Technology" },
    { name: "Advanced Web Designing" },
    { name: "Advanced Mobile Technology" },
    { name: "Web Framework and Services" },
    { name: "ASP.NET Technology", both: true }
  ],
  "6": [
    { name: "E-Commerce and Cyber Security" },
    { name: "Data Analysis Using Python" },
    { name: "Fundamentals of Full Stack Web Development" },
    { name: "Advanced Mobile Applications Real Time Development" }
  ]
};

const EMPTY_FORM = {
  title: "",
  subject: "",
  semester: "",
  year: "",
  category: "",
  description: ""
};

const getSubjects = (semester, category) => {
  if (!semester || !category) return [];

  const subjects = SUBJECTS[semester] || [];

  if (category === "Practical") {
    return subjects.filter((subject) => subject.both);
  }

  return subjects;
};

function ManagePapers() {
  const [papers, setPapers] = useState([]);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [filterYear, setFilterYear] = useState("");
  const [filterSemester, setFilterSemester] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadPapers();
  }, []);

  const loadPapers = async () => {
    try {
      const response = await API.get("/papers");
      setPapers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Load papers error:", err);
      setError(err.response?.data?.message || "Unable to load papers.");
    } finally {
      setLoading(false);
    }
  };

  const availableSubjects = useMemo(
    () => getSubjects(form.semester, form.category),
    [form.semester, form.category]
  );

  const filterSubjects = useMemo(
    () => getSubjects(filterSemester, filterType),
    [filterSemester, filterType]
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(["semester", "category"].includes(name) ? { subject: "" } : {})
    }));
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM });
    setFile(null);
    setEditingId(null);

    const fileInput = document.getElementById("paper-pdf-file");
    if (fileInput) fileInput.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.year || !form.semester || !form.category || !form.subject) {
      setError("Please select Academic Year, Semester, Paper Type and Subject.");
      return;
    }

    if (!form.title.trim()) {
      setError("Please enter Paper Title.");
      return;
    }

    if (!editingId && !file) {
      setError("Please select a PDF file.");
      return;
    }

    if (file) {
      const isPdf =
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf");

      if (!isPdf) {
        setError("Only PDF files are allowed.");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("PDF file size must be 10 MB or less.");
        return;
      }
    }

    const data = new FormData();
    data.append("title", form.title.trim());
    data.append("subject", form.subject);
    data.append("semester", form.semester);
    data.append("year", form.year);
    data.append("category", form.category);
    data.append("description", form.description);

    if (file) {
      data.append("file", file);
    }

    try {
      setSaving(true);

      if (editingId) {
        await API.put(`/papers/${editingId}`, data);
        setMessage("Paper updated successfully.");
      } else {
        await API.post("/papers", data);
        setMessage("Paper uploaded successfully.");
      }

      resetForm();
      await loadPapers();
    } catch (err) {
      console.error("Save paper error:", err);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to save paper."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (paper) => {
    setMessage("");
    setError("");
    setEditingId(paper._id);

    const semester = String(paper.semester || "");
    const category = TYPES.includes(paper.category)
      ? paper.category
      : "";

    const subjectOptions = getSubjects(semester, category);
    const subjectExists = subjectOptions.some(
      (item) => item.name === paper.subject
    );

    setForm({
      title: paper.title || "",
      subject: subjectExists ? paper.subject : "",
      semester,
      year: YEARS.includes(String(paper.year)) ? String(paper.year) : "",
      category,
      description: paper.description || ""
    });

    setFile(null);

    const fileInput = document.getElementById("paper-pdf-file");
    if (fileInput) fileInput.value = "";

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this paper?")) {
      return;
    }

    setMessage("");
    setError("");

    try {
      await API.delete(`/papers/${id}`);
      setMessage("Paper deleted successfully.");

      if (editingId === id) resetForm();

      await loadPapers();
    } catch (err) {
      console.error("Delete paper error:", err);
      setError(err.response?.data?.message || "Delete failed.");
    }
  };

  const filteredPapers = papers.filter((paper) => {
    const matchesYear =
      !filterYear || String(paper.year) === filterYear;

    const matchesSemester =
      !filterSemester || String(paper.semester) === filterSemester;

    const matchesType =
      !filterType || paper.category === filterType;

    const matchesSubject =
      !filterSubject || paper.subject === filterSubject;

    const searchTerm = search.trim().toLowerCase();

    const matchesSearch =
      !searchTerm ||
      [
        paper.title,
        paper.subject,
        paper.description,
        paper.pdf,
        paper.category
      ].some((value) =>
        String(value || "").toLowerCase().includes(searchTerm)
      );

    return (
      matchesYear &&
      matchesSemester &&
      matchesType &&
      matchesSubject &&
      matchesSearch
    );
  });

  const clearFilters = () => {
    setFilterYear("");
    setFilterSemester("");
    setFilterType("");
    setFilterSubject("");
    setSearch("");
  };

  return (
    <div className="app-shell">
      <AdminHeader />

      <main className="content-page manage-papers-page">
        <div className="section-heading">
          <div>
            <span className="hero-badge">PAPER MANAGEMENT</span>
            <h1>{editingId ? "Update Paper" : "Add New Paper"}</h1>
            <p>Upload and manage semester-wise academic papers.</p>
          </div>
        </div>

        {message && <div className="success-box">{message}</div>}
        {error && <div className="error-box">{error}</div>}

        <form className="management-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="input-group">
              <label htmlFor="paper-year">Academic Year *</label>
              <select
                id="paper-year"
                name="year"
                value={form.year}
                onChange={handleChange}
                required
              >
                <option value="">Select Academic Year</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="paper-semester">Semester *</label>
              <select
                id="paper-semester"
                name="semester"
                value={form.semester}
                onChange={handleChange}
                required
              >
                <option value="">Select Semester</option>
                {SEMESTERS.map((semester) => (
                  <option key={semester} value={semester}>
                    Semester {semester}
                  </option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="paper-type">Paper Type *</label>
              <select
                id="paper-type"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                <option value="">Select Paper Type</option>
                {TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="paper-subject">Subject *</label>
              <select
                id="paper-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                disabled={!form.semester || !form.category}
                required
              >
                <option value="">
                  {!form.semester
                    ? "Select Semester First"
                    : !form.category
                      ? "Select Paper Type First"
                      : availableSubjects.length
                        ? "Select Subject"
                        : "No subjects available"}
                </option>

                {availableSubjects.map((subject) => (
                  <option key={subject.name} value={subject.name}>
                    {subject.name}
                  </option>
                ))}
              </select>
              {form.category === "Practical" && (
                <small>Practical Papers</small>
              )}
            </div>

            <div className="input-group">
              <label htmlFor="paper-title">Paper Title *</label>
              <input
                id="paper-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter paper title"
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="paper-pdf-file">
                PDF File {editingId ? "(Optional)" : "*"}
              </label>
              <input
                id="paper-pdf-file"
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) =>
                  setFile(event.target.files?.[0] || null)
                }
                required={!editingId}
              />
              <small>PDF only · Maximum 10 MB</small>
            </div>

            <div className="input-group full-width">
              <label htmlFor="paper-description">Description</label>
              <textarea
                id="paper-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows="4"
                placeholder="Optional paper description"
              />
            </div>
          </div>

          <div className="form-actions">
            <button className="primary-btn" type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Paper"
                  : "Upload Paper"}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="section-heading all-papers-heading">
          <div>
            <h2>All Papers</h2>
            <p>Filter papers by year, semester, type and subject.</p>
          </div>
          <span className="paper-count">{filteredPapers.length} paper(s)</span>
        </div>

        <div className="paper-filters">
          <div className="input-group">
            <label htmlFor="filter-year">Academic Year</label>
            <select
              id="filter-year"
              value={filterYear}
              onChange={(event) => setFilterYear(event.target.value)}
            >
              <option value="">All Years</option>
              {YEARS.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="filter-semester">Semester</label>
            <select
              id="filter-semester"
              value={filterSemester}
              onChange={(event) => {
                setFilterSemester(event.target.value);
                setFilterSubject("");
              }}
            >
              <option value="">All Semesters</option>
              {SEMESTERS.map((semester) => (
                <option key={semester} value={semester}>
                  Semester {semester}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="filter-type">Paper Type</label>
            <select
              id="filter-type"
              value={filterType}
              onChange={(event) => {
                setFilterType(event.target.value);
                setFilterSubject("");
              }}
            >
              <option value="">All Types</option>
              {TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="filter-subject">Subject</label>
            <select
              id="filter-subject"
              value={filterSubject}
              onChange={(event) => setFilterSubject(event.target.value)}
              disabled={!filterSemester || !filterType}
            >
              <option value="">
                {!filterSemester
                  ? "Select Semester First"
                  : !filterType
                    ? "Select Type First"
                    : "All Subjects"}
              </option>
              {filterSubjects.map((subject) => (
                <option key={subject.name} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group filter-search">
            <label htmlFor="paper-search">Search</label>
            <input
              id="paper-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search title or subject"
            />
          </div>

          <button
            type="button"
            className="secondary-btn clear-filters-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        <div className="papers-table-wrapper">
          <table className="papers-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Academic Year</th>
                <th>Semester</th>
                <th>Subject</th>
                <th>Paper Type</th>
                <th>Title</th>
                <th>PDF</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="table-empty">Loading papers...</td>
                </tr>
              ) : filteredPapers.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-empty">
                    No papers match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredPapers.map((paper, index) => (
                  <tr key={paper._id}>
                    <td>{index + 1}</td>
                    <td>{paper.year || "-"}</td>
                    <td>Semester {paper.semester || "-"}</td>
                    <td>{paper.subject || "-"}</td>
                    <td>
                      <span className="category-badge">
                        {paper.category || "Type not saved"}
                      </span>
                    </td>
                    <td>{paper.title || "-"}</td>
                    <td>
                      {paper.pdf ? (
                        <a
                          href={`http://localhost:5000/uploads/${encodeURIComponent(paper.pdf)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="table-view-link"
                        >
                          View PDF
                        </a>
                      ) : (
                        "No file"
                      )}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="table-edit-btn"
                          onClick={() => handleEdit(paper)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="table-delete-btn"
                          onClick={() => handleDelete(paper._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default ManagePapers;
