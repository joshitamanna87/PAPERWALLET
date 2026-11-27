const express = require("express");

const {
  protect,
  adminOnly
} = require("../middleware/authMiddleware");

const {
  getActivities
} = require("../controllers/activityController");

const router = express.Router();

router.get(
  "/",
  protect,
  adminOnly,
  getActivities
);

module.exports = router;