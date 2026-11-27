import React, {
  useEffect,
  useState
} from "react";

import {
  Link,
  useNavigate
} from "react-router-dom";

import API from "../services/api";


function MyDownloads() {

  const navigate = useNavigate();


  const [downloads, setDownloads] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [downloadingId, setDownloadingId] =
    useState(null);


  // ==========================================
  // LOAD MY DOWNLOADS
  // ==========================================

  const loadDownloads = async () => {

    try {

      setLoading(true);
      setError("");


      const response =
        await API.get(
          "/papers/my-downloads"
        );


      const data =
        response.data;


      if (Array.isArray(data)) {

        setDownloads(data);

      } else if (
        Array.isArray(data.downloads)
      ) {

        setDownloads(
          data.downloads
        );

      } else {

        setDownloads([]);

      }


    } catch (err) {

      console.error(
        "My Downloads Error:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to load downloaded papers."
      );


    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadDownloads();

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
  // GET PAPER FROM DOWNLOAD OBJECT
  // ==========================================

  const getPaper = (download) => {

    return (
      download.paperId ||
      download.paper ||
      download
    );

  };


  // ==========================================
  // VIEW PAPER
  // ==========================================

  const handleView = (download) => {

    const paper =
      getPaper(download);


    const fileName =
      paper?.pdf ||
      paper?.filePath;


    if (!fileName) {

      setError(
        "PDF file is not available."
      );

      return;

    }


    const fileUrl =
      `http://localhost:5000/uploads/${fileName}`;


    window.open(
      fileUrl,
      "_blank",
      "noopener,noreferrer"
    );

  };


  // ==========================================
  // DOWNLOAD AGAIN
  // ==========================================

  const handleDownload = async (
    download
  ) => {

    const paper =
      getPaper(download);


    if (!paper?._id) {

      setError(
        "Paper information is not available."
      );

      return;

    }


    try {

      setDownloadingId(
        paper._id
      );

      setError("");


      const response =
        await API.get(
          `/papers/${paper._id}/download`,
          {
            responseType: "blob"
          }
        );


      const blob =
        new Blob(
          [response.data],
          {
            type: "application/pdf"
          }
        );


      const url =
        window.URL.createObjectURL(
          blob
        );


      const link =
        document.createElement("a");


      link.href = url;


      link.download =
        paper.fileName ||
        paper.pdf ||
        `${paper.title}.pdf`;


      document.body.appendChild(
        link
      );


      link.click();


      link.remove();


      window.URL.revokeObjectURL(
        url
      );


    } catch (err) {

      console.error(
        "Download Again Error:",
        err
      );


      setError(
        err.response?.data?.message ||
        "Unable to download paper."
      );


    } finally {

      setDownloadingId(null);

    }

  };


  return (

    <div className="student-page">


      {/* ===================================== */}
      {/* HEADER */}
      {/* ===================================== */}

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


          <Link
            to="/my-downloads"
            className="active"
          >
            My Downloads
          </Link>


          <Link to="/profile">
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


      {/* ===================================== */}
      {/* MAIN */}
      {/* ===================================== */}

      <main className="downloads-page">


        <div className="downloads-page-header">

          <div>

            <span className="welcome-badge">
              MY LIBRARY
            </span>

            <h1>
              My Downloads
            </h1>

            <p>
              All papers you have downloaded
              are available here.
            </p>

          </div>


          <Link
            to="/papers"
            className="browse-more-btn"
          >
            + Browse More Papers
          </Link>

        </div>


        {/* ERROR */}

        {error && (

          <div className="error-message">
            {error}
          </div>

        )}


        {/* COUNT */}

        {!loading && (

          <div className="download-count">

            <strong>
              {downloads.length}
            </strong>

            <span>
              {" "}Downloaded Paper(s)
            </span>

          </div>

        )}


        {/* LOADING */}

        {loading && (

          <div className="papers-loading">
            Loading your downloads...
          </div>

        )}


        {/* NO DOWNLOADS */}

        {!loading &&
          downloads.length === 0 && (

            <div className="no-downloads-card">

              <div className="no-downloads-icon">
                📥
              </div>

              <h2>
                No Downloads Yet
              </h2>

              <p>
                Papers that you download will
                appear here automatically.
              </p>


              <Link
                to="/papers"
                className="browse-paper-btn"
              >
                Browse Papers
              </Link>

            </div>

          )}


        {/* DOWNLOADS */}

        {!loading &&
          downloads.length > 0 && (

            <div className="downloads-list">

              {downloads.map(
                (download, index) => {

                  const paper =
                    getPaper(download);


                  return (

                    <div
                      className="download-card"
                      key={
                        download._id ||
                        `${paper?._id}-${index}`
                      }
                    >

                      {/* ICON */}

                      <div className="download-paper-icon">
                        📄
                      </div>


                      {/* INFORMATION */}

                      <div className="download-paper-info">

                        <h3>
                          {paper?.title ||
                            "Untitled Paper"}
                        </h3>


                        <p>
                          {paper?.subject ||
                            "Subject not available"}
                        </p>


                        <div className="download-paper-meta">

                          <span>
                            Category:{" "}
                            {paper?.category ||
                              "N/A"}
                          </span>


                          <span>
                            Semester:{" "}
                            {paper?.semester ||
                              "N/A"}
                          </span>


                          <span>
                            Year:{" "}
                            {paper?.year ||
                              "N/A"}
                          </span>

                        </div>


                        {/* DOWNLOAD DATE */}

                        {download.createdAt && (

                          <small>
                            Downloaded on:{" "}
                            {new Date(
                              download.createdAt
                            ).toLocaleString()}
                          </small>

                        )}

                      </div>


                      {/* ACTIONS */}

                      <div className="download-paper-actions">

                        <button
                          className="view-paper-btn"
                          onClick={() =>
                            handleView(
                              download
                            )
                          }
                        >
                          👁 View
                        </button>


                        <button
                          className="download-paper-btn"
                          onClick={() =>
                            handleDownload(
                              download
                            )
                          }
                          disabled={
                            downloadingId ===
                            paper?._id
                          }
                        >

                          {downloadingId ===
                          paper?._id
                            ? "Downloading..."
                            : "⬇ Download"}

                        </button>

                      </div>

                    </div>

                  );

                }
              )}

            </div>

          )}

      </main>


      {/* ===================================== */}
      {/* FOOTER */}
      {/* ===================================== */}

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


export default MyDownloads;