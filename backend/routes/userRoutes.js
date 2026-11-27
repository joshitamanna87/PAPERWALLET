const express = require("express");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const {
  getStudents,
  updateStudentStatus,
  deleteStudent,
  updateProfile
} = require("../controllers/userController");

const router = express.Router();

router.get(
  "/students",
  protect,
  adminOnly,
  getStudents
);

router.put(
  "/students/:id/status",
  protect,
  adminOnly,
  updateStudentStatus
);

router.delete(
  "/students/:id",
  protect,
  adminOnly,
  deleteStudent
);

router.put(
  "/profile",
  protect,
  updateProfile
);

module.exports = router;