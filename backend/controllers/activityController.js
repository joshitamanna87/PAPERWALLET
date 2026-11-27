const Activity = require("../models/Activity");

exports.getActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate("user", "userId username name email role")
      .sort({ createdAt: -1, _id: -1 })
      .limit(100)
      .lean();

    const formattedActivities = activities.map((activity) => {
      // Get date from MongoDB
      let date =
        activity.createdAt ||
        activity.updatedAt ||
        null;

      // Fallback: get date from MongoDB ObjectId
      if (!date && activity._id) {
        try {
          date = activity._id.getTimestamp();
        } catch (error) {
          console.log("ObjectId timestamp error:", error.message);
        }
      }

      const validDate = date ? new Date(date) : null;

      const finalDate =
        validDate && !isNaN(validDate.getTime())
          ? validDate.toISOString()
          : null;

      console.log("Activity:", {
        id: activity._id,
        action: activity.action,
        createdAt: activity.createdAt,
        updatedAt: activity.updatedAt,
        finalDate
      });

      return {
        ...activity,

        user: activity.user || null,

        student: {
          name:
            activity.user?.name ||
            activity.user?.username ||
            "Unknown Student",

          email: activity.user?.email || "",

          userId: activity.user?.userId || ""
        },

        studentId: activity.user?.userId || "",

        // Date fields
        createdAt: finalDate,
        updatedAt: finalDate,
        timestamp: finalDate,

        // Extra date aliases
        date: finalDate,
        dateTime: finalDate,
        created_at: finalDate
      };
    });

    console.log(
      "Activities sent:",
      formattedActivities.length
    );

    console.log(
      "First activity date:",
      formattedActivities[0]?.createdAt || "NO DATE FOUND"
    );

    res.status(200).json(formattedActivities);

  } catch (error) {
    console.error("Get Activities Error:", error);

    res.status(500).json({
      message: "Failed to load activities",
      error: error.message
    });
  }
};