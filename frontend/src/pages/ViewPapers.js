import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

const YEARS = [
  "2020-2021",
  "2021-2022",
  "2022-2023",
  "2023-2024",
  "2024-2025",
  "2025-2026",
];

function ViewPapers() {
  const navigate = useNavigate();

  const [papers, setPapers] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [semester, setSemester] = useState("All");
  const [year, setYear] = useState("All");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  // ==========================================
  // LOAD PAPERS
  // ==========================================

  const loadPapers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/papers");

      const data = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.papers)
        ? response.data.papers
        : [];

      setPapers(data);
    } catch (err) {
      console.error("Load Papers Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load papers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPapers();
  }, []);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  // ==========================================
  // GET PDF URL
  // ==========================================

  const getPdfUrl = (paper) => {
    const fileName =
      paper.pdf ||
      paper.filePath ||
      paper.fileName;

    if (!fileName) {
      return "";
    }

    if (
      fileName.startsWith("http://") ||
      fileName.startsWith("https://")
    ) {
      return fileName;
    }

    const cleanFileName = fileName
      .replace(/\\/g, "/")
      .split("/")
      .pop();

    return `http://localhost:5000/uploads/${encodeURIComponent(
      cleanFileName
    )}`;
  };

  // ==========================================
  // DOWNLOAD PAPER
  // ==========================================

  const handleDownload = async (paper) => {
    try {
      setDownloadingId(paper._id);
      setMessage("");
      setError("");

      // Download through authenticated backend API.
      const response = await API.get(
        `/papers/${paper._id}/download`,
        {
          responseType: "blob",
        }
      );

      // Check whether the server returned an error as a blob.
      if (
        response.data.type &&
        response.data.type.includes("application/json")
      ) {
        const errorText = await response.data.text();
        const errorData = JSON.parse(errorText);

        throw new Error(
          errorData.message || "Unable to download PDF."
        );
      }

      const blob = new Blob(
        [response.data],
        {
          type: "application/pdf",
        }
      );

      if (blob.size === 0) {
        throw new Error("The PDF file is empty.");
      }

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      const fileName =
        paper.fileName ||
        paper.pdf ||
        paper.filePath ||
        `${paper.title || "paper"}.pdf`;

      link.href = url;
      link.download = fileName
        .replace(/\\/g, "/")
        .split("/")
        .pop();

      document.body.appendChild(link);
      link.click();
      link.remove();

      // Delay URL cleanup to allow the browser to start the download.
      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      setMessage(
        `"${paper.title}" download started successfully.`
      );
    } catch (err) {
      console.error("Download Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Paper download failed."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  // ==========================================
  // VIEW PAPER
  // ==========================================

  const handleView = (paper) => {
    const fileUrl = getPdfUrl(paper);

    if (!fileUrl) {
      setError("PDF file is not available.");
      return;
    }

    setError("");
    window.open(
      fileUrl,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // ==========================================
  // FILTER PAPERS
  // ==========================================

  const filteredPapers = papers.filter((paper) => {
    const searchText = search.toLowerCase().trim();

    const title = String(paper.title || "").toLowerCase();
    const subject = String(paper.subject || "").toLowerCase();
    const description = String(
      paper.description || ""
    ).toLowerCase();

    const matchesSearch =
      !searchText ||
      title.includes(searchText) ||
      subject.includes(searchText) ||
      description.includes(searchText);

    const paperCategory = String(
      paper.category || paper.type || ""
    ).toLowerCase();

    const matchesCategory =
      category === "All" ||
      paperCategory === category.toLowerCase();

    const matchesSemester =
      semester === "All" ||
      String(paper.semester) === semester;

    const matchesYear =
      year === "All" ||
      String(paper.year) === year;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesSemester &&
      matchesYear
    );
  });

  // ==========================================
  // CLEAR FILTERS
  // ==========================================

  const clearFilters = () => {
    setSearch("");
    setCategory("All");
    setSemester("All");
    setYear("All");
    setMessage("");
    setError("");
  };

  // ==========================================
  // UI
  // ==========================================

  return (
    <div className="student-page">
      {/* HEADER */}

      <header className="student-header">
        <div className="student-logo">
          <span>PaperWallet</span>
          <small> • Online Paper Management System</small>
        </div>

        <nav className="student-nav">
          <Link to="/student-dashboard">
            Home
          </Link>

          <Link to="/papers" className="active">
            Browse Papers
          </Link>

          <Link to="/my-downloads">
            My Downloads
          </Link>

          <Link to="/profile">
            Profile
          </Link>

          <button
            type="button"
            className="logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </nav>
      </header>

      {/* MAIN */}

      <main className="papers-page">
        <div className="papers-page-header">
          <div>
            <span className="welcome-badge">
              PAPER LIBRARY
            </span>

            <h1>Browse Papers</h1>

            <p>
              Search, view and download academic papers
              uploaded by the admin.
            </p>
          </div>
        </div>

        {/* MESSAGES */}

        {message && (
          <div className="success-message">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* SEARCH AND FILTER */}

        <section className="paper-filter-card">
          <div className="paper-search-box">
            <label htmlFor="search-paper">
              Search Paper
            </label>

            <input
              id="search-paper"
              type="text"
              placeholder="Search by title, subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="paper-filter-item">
            <label htmlFor="filter-category">
              Category
            </label>

            <select
              id="filter-category"
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
            >
              <option value="All">All Categories</option>
              <option value="Internal">Internal</option>
              <option value="External">External</option>
              <option value="Practical">Practical</option>
            </select>
          </div>

          <div className="paper-filter-item">
            <label htmlFor="filter-semester">
              Semester
            </label>

            <select
              id="filter-semester"
              value={semester}
              onChange={(e) =>
                setSemester(e.target.value)
              }
            >
              <option value="All">All Semesters</option>

              {[1, 2, 3, 4, 5, 6].map((sem) => (
                <option key={sem} value={String(sem)}>
                  Semester {sem}
                </option>
              ))}
            </select>
          </div>

          <div className="paper-filter-item">
            <label htmlFor="filter-year">
              Academic Year
            </label>

            <select
              id="filter-year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
            >
              <option value="All">All Years</option>

              {YEARS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="clear-filter-btn"
            onClick={clearFilters}
          >
            Clear
          </button>
        </section>

        {/* PAPER COUNT */}

        <div className="paper-result-info">
          <strong>{filteredPapers.length}</strong>
          <span> paper(s) found</span>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="papers-loading">
            Loading papers...
          </div>
        )}

        {/* NO PAPERS */}

        {!loading && filteredPapers.length === 0 && (
          <div className="no-papers-card">
            <div className="no-papers-icon">
              📄
            </div>

            <h2>No Papers Found</h2>

            <p>
              No paper matches your current search or
              filter.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="clear-filter-btn"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* PAPERS GRID */}

        {!loading && filteredPapers.length > 0 && (
          <div className="papers-grid">
            {filteredPapers.map((paper) => (
              <div
                className="paper-card"
                key={paper._id}
              >
                <div className="paper-card-top">
                  <div className="paper-icon">
                    📄
                  </div>

                  <span
                    className={`paper-category ${String(
                      paper.category || paper.type || "paper"
                    ).toLowerCase()}`}
                  >
                    {paper.category ||
                      paper.type ||
                      "Paper"}
                  </span>
                </div>

                <h3>
                  {paper.title || "Untitled Paper"}
                </h3>

                <p className="paper-subject">
                  {paper.subject ||
                    "Subject not available"}
                </p>

                <div className="paper-meta">
                  <span>
                    Semester: {paper.semester || "N/A"}
                  </span>

                  <span>
                    Year: {paper.year || "N/A"}
                  </span>
                </div>

                {paper.description && (
                  <p className="paper-description">
                    {paper.description}
                  </p>
                )}

                <div className="paper-actions">
                  <button
                    type="button"
                    className="view-paper-btn"
                    onClick={() => handleView(paper)}
                  >
                    👁 View
                  </button>

                  <button
                    type="button"
                    className="download-paper-btn"
                    onClick={() => handleDownload(paper)}
                    disabled={
                      downloadingId === paper._id
                    }
                  >
                    {downloadingId === paper._id
                      ? "Downloading..."
                      : "⬇ Download"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* FOOTER */}

      <footer className="student-footer">
        <div>
          PaperWallet • Online Paper Management System
        </div>

        <div>
          © {new Date().getFullYear()} PaperWallet
        </div>
      </footer>
    </div>
  );
}

export default ViewPapers;