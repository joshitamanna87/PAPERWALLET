const express = require("express");
const router = express.Router();

const Activity = require("../models/Activity");
const User = require("../models/User");
const Paper = require("../models/Paper");

const { protect, adminOnly } = require("../middleware/authMiddleware");


// ======================================================
// ACTIVITIES
// ======================================================

router.get(
  "/activities",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const activities = await Activity.find({})
        .sort({ createdAt: -1, _id: -1 })
        .limit(200)
        .populate("user", "name userId email");

      const result = activities.map((activity) => {

        // Get date from createdAt
        let activityDate = activity.createdAt;

        // Fallback: get date from MongoDB ObjectId
        if (!activityDate && activity._id) {
          activityDate = activity._id.getTimestamp();
        }

        return {
          _id: activity._id,

          student: {
            name:
              activity.user?.name ||
              activity.studentName ||
              "Student",

            userId:
              activity.user?.userId ||
              activity.studentId ||
              "N/A",

            email:
              activity.user?.email ||
              ""
          },

          action:
            activity.action ||
            "Activity",

          description:
            activity.description ||
            activity.details ||
            "",

          date: activityDate
            ? new Date(activityDate).toISOString()
            : null,

          createdAt: activityDate
            ? new Date(activityDate).toISOString()
            : null,

          updatedAt: activity.updatedAt
            ? new Date(activity.updatedAt).toISOString()
            : null,

          timestamp: activityDate
            ? new Date(activityDate).toISOString()
            : null
        };
      });

      console.log(
        "ACTIVITIES API:",
        result.length
      );

      console.log(
        "FIRST ACTIVITY DATE:",
        result[0]?.date || "NO DATE"
      );

      res.status(200).json(result);

    } catch (error) {
      console.error(
        "GET ACTIVITIES ERROR:",
        error
      );

      res.status(500).json({
        message: "Unable to load student activities",
        error: error.message
      });
    }
  }
);


// ======================================================
// DASHBOARD STATISTICS
// ======================================================

router.get(
  "/stats",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const totalStudents = await User.countDocuments({
        role: "student"
      });

      const activeStudents = await User.countDocuments({
        role: "student",
        status: {
          $ne: "inactive"
        }
      });

      const totalPapers = await Paper.countDocuments();

      const totalActivities = await Activity.countDocuments();

      res.status(200).json({
        totalStudents,
        activeStudents,
        totalPapers,
        totalActivities
      });
    } catch (error) {
      console.error("GET STATS ERROR:", error);

      res.status(500).json({
        message: "Unable to load dashboard statistics"
      });
    }
  }
);


// ======================================================
// RECENT ACTIVITIES
// ======================================================

router.get(
  "/recent-activities",
  protect,
  adminOnly,
  async (req, res) => {
    try {
      const activities = await Activity.find({})
        .sort({ createdAt: -1 })
        .limit(10)
        .populate("user", "name userId email");

      const result = activities.map((activity) => ({
        _id: activity._id,

        student:
          activity.user?.name ||
          activity.studentName ||
          "Student",

        studentId:
          activity.user?.userId ||
          activity.studentId ||
          "N/A",

        action:
          activity.action ||
          "Activity",

        description:
          activity.description ||
          activity.details ||
          "",

        date:
          activity.createdAt
      }));

      res.status(200).json(result);
    } catch (error) {
      console.error(
        "GET RECENT ACTIVITIES ERROR:",
        error
      );

      res.status(500).json({
        message: "Unable to load recent activities"
      });
    }
  }
);


module.exports = router;