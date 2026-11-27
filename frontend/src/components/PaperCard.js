import React, { useState } from "react";
import API from "../services/api";

function PaperCard({
  paper,
  refreshPapers
}) {

  const user =
    JSON.parse(
      localStorage.getItem("user")
    );

  const [downloading, setDownloading] =
    useState(false);

  const [error, setError] =
    useState("");


  // ==========================================
  // VIEW PDF
  // ==========================================

  const viewPaper = () => {

    setError("");

    if (!paper.pdf) {

      setError(
        "PDF file not available."
      );

      return;
    }


    const pdfUrl =
      `http://localhost:5000/uploads/${paper.pdf}`;


    window.open(
      pdfUrl,
      "_blank"
    );

  };


  // ==========================================
  // DOWNLOAD PDF
  // ==========================================

  const downloadPaper =
    async () => {

      try {

        setError("");

        setDownloading(true);


        // --------------------------------------
        // RECORD DOWNLOAD
        // --------------------------------------

        const response =
          await API.post(
            `/papers/${paper._id}/download`
          );


        console.log(
          "Download API Response:",
          response.data
        );


        // --------------------------------------
        // CHECK PDF
        // --------------------------------------

        if (!paper.pdf) {

          throw new Error(
            "PDF file not available"
          );

        }


        // --------------------------------------
        // PDF URL
        // --------------------------------------

        const pdfUrl =
          `http://localhost:5000/uploads/${paper.pdf}`;


        console.log(
          "PDF URL:",
          pdfUrl
        );


        // --------------------------------------
        // CREATE LINK
        // --------------------------------------

        const link =
          document.createElement("a");


        link.href =
          pdfUrl;


        link.download =
          paper.pdf;


        link.target =
          "_blank";


        link.rel =
          "noopener noreferrer";


        document.body.appendChild(
          link
        );


        link.click();


        document.body.removeChild(
          link
        );


      } catch (error) {

        console.error(
          "Download Error:",
          error
        );


        console.error(
          "Download Response:",
          error.response
        );


        setError(

          error.response?.data?.message ||

          error.message ||

          "Download failed"

        );

      } finally {

        setDownloading(false);

      }

    };


  // ==========================================
  // DELETE PAPER
  // ==========================================

  const deletePaper =
    async () => {

      const confirmDelete =
        window.confirm(
          "Are you sure you want to delete this paper?"
        );


      if (!confirmDelete) {
        return;
      }


      try {

        setError("");


        await API.delete(
          `/papers/${paper._id}`
        );


        alert(
          "Paper deleted successfully"
        );


        if (refreshPapers) {

          refreshPapers();

        }


      } catch (error) {

        console.error(
          "Delete Error:",
          error
        );


        setError(

          error.response?.data?.message ||

          "Delete failed"

        );

      }

    };


  // ==========================================
  // UI
  // ==========================================

  return (

    <div className="paper-card">

      <div className="paper-icon">
        📄
      </div>


      <h3>
        {paper.title}
      </h3>


      <p>
        <b>Subject:</b>{" "}
        {paper.subject || "-"}
      </p>


      <p>
        <b>Semester:</b>{" "}
        {paper.semester
          ? `Semester ${paper.semester}`
          : "-"
        }
      </p>


      <p>
        <b>Year:</b>{" "}
        {paper.year || "-"}
      </p>


      {paper.description && (

        <p>
          {paper.description}
        </p>

      )}


      {error && (

        <div className="paper-error">

          {error}

        </div>

      )}


      <div className="paper-actions">


        {/* VIEW */}

        <button
          type="button"
          className="view-btn"
          onClick={viewPaper}
        >

          👁 View

        </button>


        {/* DOWNLOAD */}

        <button
          type="button"
          className="download-btn"
          onClick={downloadPaper}
          disabled={downloading}
        >

          {downloading
            ? "Downloading..."
            : "⬇ Download"
          }

        </button>


        {/* DELETE */}

        {user?.role === "admin" && (

          <button
            type="button"
            className="delete-btn"
            onClick={deletePaper}
          >

            🗑 Delete

          </button>

        )}

      </div>

    </div>

  );

}

export default PaperCard;