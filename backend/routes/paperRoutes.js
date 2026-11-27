const express = require("express");
const router = express.Router();

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  createPaper,
  getPapers,
  getPaperById,
  updatePaper,
  deletePaper,
  downloadPaper,
  recordDownload,
  getMyDownloads
} = require("../controllers/paperController");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

/* =========================================================
   UPLOAD DIRECTORY
========================================================= */

const uploadDir = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/* =========================================================
   MULTER STORAGE
========================================================= */

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const safeName = path
      .basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9_-]/g, "_");

    const uniqueName =
      `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}${extension}`;

    cb(null, uniqueName);
  }
});

/* =========================================================
   PDF-ONLY VALIDATION
========================================================= */

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();

  if (
    extension !== ".pdf" ||
    file.mimetype !== "application/pdf"
  ) {
    return cb(new Error("Only PDF files are allowed"));
  }

  cb(null, true);
};

/* =========================================================
   MULTER CONFIGURATION
========================================================= */

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  }
});

/* =========================================================
   FILE UPLOAD COMPATIBILITY
   Accepts frontend file field names:
   file, pdf, pdfFile
========================================================= */

const uploadPDF = (req, res, next) => {
  upload.any()(req, res, (error) => {
    if (error) {
      console.error("Multer Upload Error:", error);

      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "PDF file size must be 10 MB or less"
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message || "File upload failed"
      });
    }

    const uploadedFiles = req.files || [];

    if (uploadedFiles.length > 1) {
      return res.status(400).json({
        success: false,
        message: "Please upload only one PDF file"
      });
    }

    if (uploadedFiles.length === 1) {
      req.file = uploadedFiles[0];
    }

    next();
  });
};

/* =========================================================
   VALIDATE PAPER FORM FIELDS
========================================================= */

const validatePaperFields = (req, res, next) => {
  const { title, subject, semester, year, category } = req.body;

  if (
    !title ||
    !subject ||
    !semester ||
    !year ||
    !category
  ) {
    return res.status(400).json({
      success: false,
      message: "Title, subject, semester, year and paper type are required"
    });
  }

  if (!["1", "2", "3", "4", "5", "6"].includes(String(semester))) {
    return res.status(400).json({
      success: false,
      message: "Semester must be between 1 and 6"
    });
  }

  const allowedYears = [
    "2020-2021",
    "2021-2022",
    "2022-2023",
    "2023-2024",
    "2024-2025",
    "2025-2026"
  ];

  if (!allowedYears.includes(String(year))) {
    return res.status(400).json({
      success: false,
      message: "Please select an academic year from 2020-2021 to 2025-2026"
    });
  }

  if (!["Internal", "External", "Practical"].includes(category)) {
    return res.status(400).json({
      success: false,
      message: "Invalid paper type"
    });
  }

  next();
};

/* =========================================================
   UPLOAD PAPER
   POST /api/papers
========================================================= */

router.post(
  "/",
  protect,
  adminOnly,
  uploadPDF,
  validatePaperFields,
  (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF file"
      });
    }

    next();
  },
  createPaper
);

/* =========================================================
   COMPATIBILITY UPLOAD ROUTE
   POST /api/papers/upload
========================================================= */

router.post(
  "/upload",
  protect,
  adminOnly,
  uploadPDF,
  validatePaperFields,
  (req, res, next) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF file"
      });
    }

    next();
  },
  createPaper
);

/* =========================================================
   GET ALL PAPERS
========================================================= */

router.get(
  "/",
  protect,
  getPapers
);

/* =========================================================
   MY DOWNLOADS
========================================================= */

router.get(
  "/my-downloads",
  protect,
  getMyDownloads
);

/* =========================================================
   RECORD DOWNLOAD
   POST /api/papers/:id/download
========================================================= */

router.post(
  "/:id/download",
  protect,
  recordDownload
);

/* =========================================================
   DOWNLOAD PDF AS ATTACHMENT
   GET /api/papers/:id/download
========================================================= */

router.get(
  "/:id/download",
  protect,
  downloadPaper
);

/* =========================================================
   DIRECT PDF DOWNLOAD ENDPOINT
   GET /api/papers/:id/file

   Used by frontend Axios with responseType: "blob".
========================================================= */

router.get(
  "/:id/file",
  protect,
  async (req, res) => {
    try {
      const Paper = require("../models/Paper");

      const paper = await Paper.findById(req.params.id);

      if (!paper) {
        return res.status(404).json({
          success: false,
          message: "Paper not found"
        });
      }

      if (!paper.pdf) {
        return res.status(404).json({
          success: false,
          message: "PDF file is not available"
        });
      }

      const filePath = path.join(uploadDir, path.basename(paper.pdf));

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message: "PDF file not found on server"
        });
      }

      res.setHeader("Content-Type", "application/pdf");

      return res.download(
        filePath,
        path.basename(paper.pdf),
        (error) => {
          if (error) {
            console.error("PDF Download Error:", error);

            if (!res.headersSent) {
              res.status(500).json({
                success: false,
                message: "Unable to download PDF"
              });
            }
          }
        }
      );
    } catch (error) {
      console.error("Get PDF File Error:", error);

      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: error.message || "Unable to download PDF"
        });
      }
    }
  }
);

/* =========================================================
   GET SINGLE PAPER
========================================================= */

router.get(
  "/:id",
  protect,
  getPaperById
);

/* =========================================================
   UPDATE PAPER
   PUT /api/papers/:id
========================================================= */

router.put(
  "/:id",
  protect,
  adminOnly,
  uploadPDF,
  validatePaperFields,
  updatePaper
);

/* =========================================================
   DELETE PAPER
========================================================= */

router.delete(
  "/:id",
  protect,
  adminOnly,
  deletePaper
);

/* =========================================================
   UPLOAD / ROUTE ERROR HANDLER
========================================================= */

router.use((error, req, res, next) => {
  console.error("Paper Route Error:", error);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(400).json({
    success: false,
    message: error.message || "Paper operation failed"
  });
});

module.exports = router;
