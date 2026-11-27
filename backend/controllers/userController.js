const User = require("../models/User");
const Activity = require("../models/Activity");

exports.getStudents = async (req, res) => {
  try {
    const students = await User.find({
      role: "student"
    })
      .select("-password -resetPasswordToken -resetPasswordExpires")
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({
      message: "Failed to load students"
    });
  }
};

exports.updateStudentStatus = async (
  req,
  res
) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: "student"
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    student.status =
      student.status === "active"
        ? "blocked"
        : "active";

    await student.save();

    await Activity.create({
      user: req.user._id,
      action: "Student Status Updated",
      description: `${student.userId} changed to ${student.status}`
    });

    res.json({
      message: "Student status updated",
      status: student.status
    });
  } catch (error) {
    res.status(500).json({
      message: "Status update failed"
    });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findOne({
      _id: req.params.id,
      role: "student"
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    await Activity.create({
      user: req.user._id,
      action: "Student Deleted",
      description: `${student.userId} deleted`
    });

    await student.deleteOne();

    res.json({
      message: "Student deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Student deletion failed"
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const {
      name,
      countryCode,
      mobile,
      college,
      course,
      year,
      semester
    } = req.body;

    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        message: "Mobile must contain 10 digits"
      });
    }

    const user = await User.findById(
      req.user._id
    );

    user.name = name;
    user.countryCode =
      countryCode || "+91";
    user.mobile = mobile;
    user.college = college;
    user.course = course;
    user.year = year;
    user.semester = semester;

    await user.save();

    await Activity.create({
      user: user._id,
      action: "Profile Updated",
      description: "Student profile updated"
    });

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        userId: user.userId,
        username: user.username,
        name: user.name,
        email: user.email,
        countryCode: user.countryCode,
        mobile: user.mobile,
        dob: user.dob,
        college: user.college,
        course: user.course,
        year: user.year,
        semester: user.semester,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      message: "Profile update failed"
    });
  }
};