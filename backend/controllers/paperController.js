const path = require("path");
const fs = require("fs");

const Paper = require("../models/Paper");
const Download = require("../models/Download");

/* =========================================
   CREATE / UPLOAD PAPER
========================================= */

const createPaper = async (req, res) => {
  try {
    const {
      title,
      subject,
      semester,
      year,
      category,
      description
    } = req.body;

    const uploadedFile = req.file;

    if (!title || !subject || !semester || !year) {
      return res.status(400).json({
        success: false,
        message: "Title, subject, semester and year are required."
      });
    }

    if (!["Internal", "External", "Practical"].includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid Paper Type."
      });
    }

    if (!uploadedFile) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF file."
      });
    }

    const paper = await Paper.create({
      title: title.trim(),
      subject: subject.trim(),
      semester: String(semester),
      year: String(year),
      category: category,
      description: description || "",
      pdf: uploadedFile.filename,
      uploadedBy: req.user.userId || req.user.id
    });

    return res.status(201).json({
      success: true,
      message: "Paper uploaded successfully.",
      paper
    });
  } catch (error) {
    console.error("Create Paper Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to upload paper."
    });
  }
};

/* =========================================
   GET ALL PAPERS
========================================= */

const getPapers = async (req, res) => {
  try {
    const papers = await Paper.find().sort({
      createdAt: -1
    });

    return res.status(200).json(papers);
  } catch (error) {
    console.error("Get Papers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load papers."
    });
  }
};

/* =========================================
   GET SINGLE PAPER
========================================= */

const getPaperById = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found."
      });
    }

    return res.status(200).json(paper);
  } catch (error) {
    console.error("Get Single Paper Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load paper."
    });
  }
};

/* =========================================
   UPDATE PAPER
========================================= */

const updatePaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found."
      });
    }

    const {
      title,
      subject,
      semester,
      year,
      category,
      description
    } = req.body;

    if (title !== undefined) {
      paper.title = title.trim();
    }

    if (subject !== undefined) {
      paper.subject = subject.trim();
    }

    if (semester !== undefined) {
      paper.semester = String(semester);
    }

    if (year !== undefined) {
      paper.year = String(year);
    }

    if (category !== undefined) {
      if (!["Internal", "External", "Practical"].includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid Paper Type."
        });
      }

      paper.category = category;
    }

    if (description !== undefined) {
      paper.description = description;
    }

    if (req.file) {
      const oldFile = paper.pdf;

      paper.pdf = req.file.filename;

      if (oldFile) {
        const oldPath = path.join(
          __dirname,
          "..",
          "uploads",
          path.basename(oldFile)
        );

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
    }

    await paper.save();

    return res.status(200).json({
      success: true,
      message: "Paper updated successfully.",
      paper
    });
  } catch (error) {
    console.error("Update Paper Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update paper."
    });
  }
};

/* =========================================
   DELETE PAPER
========================================= */

const deletePaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found."
      });
    }

    if (paper.pdf) {
      const filePath = path.join(
        __dirname,
        "..",
        "uploads",
        path.basename(paper.pdf)
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await Download.deleteMany({
      paperId: paper._id
    });

    await Paper.findByIdAndDelete(paper._id);

    return res.status(200).json({
      success: true,
      message: "Paper deleted successfully."
    });
  } catch (error) {
    console.error("Delete Paper Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to delete paper."
    });
  }
};

/* =========================================
   RECORD DOWNLOAD
========================================= */

const recordDownload = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found."
      });
    }

    if (req.user.role === "student") {
      await Download.create({
        studentId: req.user.userId,
        paperId: paper._id
      });
    }

    return res.status(200).json({
      success: true,
      message: "Download recorded successfully.",
      file: paper.pdf
    });
  } catch (error) {
    console.error("Record Download Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to record download."
    });
  }
};

/* =========================================
   DOWNLOAD PDF FILE
========================================= */

const downloadPaper = async (req, res) => {
  try {
    const paper = await Paper.findById(req.params.id);

    if (!paper) {
      return res.status(404).json({
        success: false,
        message: "Paper not found."
      });
    }

    if (!paper.pdf) {
      return res.status(404).json({
        success: false,
        message: "PDF filename is missing."
      });
    }

    const filePath = path.join(
      __dirname,
      "..",
      "uploads",
      path.basename(paper.pdf)
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "PDF file not found in uploads folder."
      });
    }

    const safeFilename = `${paper.title || "paper"}-${paper.semester || ""}.pdf`
      .replace(/[<>:"/\\|?*\x00-\x1F]/g, "_");

    return res.download(filePath, safeFilename, (error) => {
      if (error && !res.headersSent) {
        console.error("Download PDF Error:", error);

        res.status(500).json({
          success: false,
          message: "Unable to download PDF."
        });
      }
    });
  } catch (error) {
    console.error("Download Paper Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error.message || "Unable to download paper."
      });
    }
  }
};

/* =========================================
   STUDENT MY DOWNLOADS
========================================= */

const getMyDownloads = async (req, res) => {
  try {
    const downloads = await Download.find({
      studentId: req.user.userId
    })
      .populate("paperId")
      .sort({ createdAt: -1 });

    return res.status(200).json(downloads);
  } catch (error) {
    console.error("Get My Downloads Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to load downloaded papers."
    });
  }
};

/* =========================================
   EXPORT FUNCTIONS
========================================= */

module.exports = {
  createPaper,
  getPapers,
  getPaperById,
  updatePaper,
  deletePaper,
  downloadPaper,
  recordDownload,
  getMyDownloads
};
