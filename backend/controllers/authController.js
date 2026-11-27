const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const Activity = require("../models/Activity");

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d"
    }
  );
};

const generateStudentId = async () => {
  const lastStudent = await User.findOne({
    role: "student"
  }).sort({ createdAt: -1 });

  if (!lastStudent || !lastStudent.userId) {
    return "PW1001";
  }

  const number = parseInt(
    lastStudent.userId.replace("PW", ""),
    10
  );

  return `PW${number + 1}`;
};

exports.register = async (req, res) => {
  try {
    const {
      name,
      email,
      countryCode,
      mobile,
      dob,
      password,
      college,
      course,
      year,
      semester
    } = req.body;

    if (
      !name ||
      !email ||
      !mobile ||
      !dob ||
      !password
    ) {
      return res.status(400).json({
        message: "Please fill all required fields"
      });
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: "Please enter a valid email"
      });
    }

    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        message: "Mobile number must contain exactly 10 digits"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const userId = await generateStudentId();

    const username = userId.toLowerCase();

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const user = await User.create({
      userId,
      username,
      name,
      email: email.toLowerCase(),
      countryCode: countryCode || "+91",
      mobile,
      dob,
      password: hashedPassword,
      role: "student",
      college: college || "",
      course: course || "TYBCA",
      year: year || "",
      semester: semester || ""
    });

    await Activity.create({
      user: user._id,
      action: "Registration",
      description: "Student account created"
    });

    res.status(201).json({
      message: "Account created successfully",
      userId: user.userId,
      username: user.username
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Registration failed"
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    if (user.status === "blocked") {
      return res.status(403).json({
        message: "Your account has been blocked"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    user.lastLogin = new Date();

    await user.save();

    await Activity.create({
      user: user._id,
      action: "Login",
      description: `${user.role} logged in`
    });

    const token = generateToken(user);

    const safeUser = {
      id: user._id,
      userId: user.userId,
      username: user.username,
      name: user.name,
      email: user.email,
      role: user.role,
      mobile: user.mobile,
      countryCode: user.countryCode,
      dob: user.dob,
      college: user.college,
      course: user.course,
      year: user.year,
      semester: user.semester
    };

    res.json({
      message: "Login successful",
      token,
      user: safeUser
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Login failed"
    });
  }
};

exports.getCaptcha = async (req, res) => {
  const characters =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let captcha = "";

  for (let i = 0; i < 5; i++) {
    captcha +=
      characters[
        Math.floor(
          Math.random() * characters.length
        )
      ];
  }

  const captchaId = crypto.randomBytes(16).toString("hex");

  global.captchaStore =
    global.captchaStore || new Map();

  global.captchaStore.set(captchaId, {
    answer: captcha,
    expires: Date.now() + 5 * 60 * 1000
  });

  res.json({
    captchaId,
    captcha
  });
};

exports.forgotPassword = async (req, res) => {
  try {
    const {
      email,
      captchaId,
      captchaAnswer
    } = req.body;

    global.captchaStore =
      global.captchaStore || new Map();

    const captcha =
      global.captchaStore.get(captchaId);

    if (
      !captcha ||
      captcha.expires < Date.now() ||
      captcha.answer !== captchaAnswer.toUpperCase()
    ) {
      return res.status(400).json({
        message: "Invalid CAPTCHA"
      });
    }

    global.captchaStore.delete(captchaId);

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    if (!user) {
      return res.status(404).json({
        message: "Email not registered"
      });
    }

    const resetToken = crypto
      .randomBytes(32)
      .toString("hex");

    user.resetPasswordToken = resetToken;

    user.resetPasswordExpires =
      Date.now() + 15 * 60 * 1000;

    await user.save();

    await Activity.create({
      user: user._id,
      action: "Forgot Password",
      description: "Password reset requested"
    });

    res.json({
      message: "Verification successful",
      resetToken
    });
  } catch (error) {
    res.status(500).json({
      message: "Forgot password failed"
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { token } = req.params;

    const {
      password,
      confirmPassword
    } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Passwords do not match"
      });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: {
        $gt: Date.now()
      }
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired reset token"
      });
    }

    user.password = await bcrypt.hash(
      password,
      10
    );

    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    await user.save();

    await Activity.create({
      user: user._id,
      action: "Password Reset",
      description: "Password changed successfully"
    });

    res.json({
      message: "Password reset successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Password reset failed"
    });
  }
};


/* =====================================================
   GET PROFILE
   Added for Edit Profile page
   ===================================================== */

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "-password -resetPasswordToken -resetPasswordExpires"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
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
    console.error("Get Profile Error:", error);

    res.status(500).json({
      message: "Failed to load profile"
    });
  }
};