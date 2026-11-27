const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const User = require("../models/User");
const Activity = require("../models/Activity");

const router = express.Router();

const JWT_SECRET =
  process.env.JWT_SECRET || "paperwallet_secret";


/* =========================================================
   ACTIVITY HELPER
========================================================= */

const recordActivity = async (
  userId,
  action,
  description
) => {
  try {
    const Activity = require("../models/Activity");

    const now = new Date();

    await Activity.create({
      user: userId,
      action: action,
      description: description,
      createdAt: now,
      updatedAt: now
    });

  } catch (error) {

    console.log(
      "Activity record skipped:",
      error.message
    );

  }
};


/* =========================================================
   CAPTCHA STORAGE
========================================================= */

const captchaStore = new Map();


/* =========================================================
   GENERATE CAPTCHA
   ONLY UPPERCASE + NUMBERS
========================================================= */

const generateCaptcha = () => {

  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  let captcha = "";

  for (let i = 0; i < 5; i++) {

    captcha +=
      chars.charAt(
        Math.floor(
          Math.random() * chars.length
        )
      );

  }

  return captcha;
};


/* =========================================================
   GET CAPTCHA
========================================================= */

router.get(
  "/captcha",
  (req, res) => {

    try {

      const captchaId =
        crypto.randomUUID();

      const captchaText =
        generateCaptcha();

      captchaStore.set(
        captchaId,
        {
          text: captchaText,
          expiresAt:
            Date.now() +
            5 * 60 * 1000
        }
      );

      return res.json({

        success: true,

        captchaId: captchaId,

        captcha: captchaText,

        captchaText: captchaText

      });

    } catch (error) {

      console.error(
        "CAPTCHA Error:",
        error
      );

      return res.status(500).json({

        success: false,

        message:
          "Unable to generate CAPTCHA"

      });

    }

  }
);


/* =========================================================
   REGISTER STUDENT
========================================================= */

router.post(
  "/register",
  async (req, res) => {

    try {

      const {
        name,
        email,
        countryCode,
        mobile,
        dob,
        password,
        confirmPassword,
        college,
        course,
        year,
        semester
      } = req.body;


      /* -----------------------------------------
         REQUIRED FIELDS
      ----------------------------------------- */

      if (
        !name ||
        !email ||
        !password
      ) {

        return res.status(400).json({

          message:
            "Name, email and password are required"

        });

      }


      /* -----------------------------------------
         PASSWORD
      ----------------------------------------- */

      if (
        confirmPassword !== undefined &&
        password !== confirmPassword
      ) {

        return res.status(400).json({

          message:
            "Password and Confirm Password do not match"

        });

      }


      if (password.length < 6) {

        return res.status(400).json({

          message:
            "Password must be at least 6 characters"

        });

      }


      /* -----------------------------------------
         EMAIL VALIDATION
      ----------------------------------------- */

      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {

        return res.status(400).json({

          message:
            "Please enter a valid email address"

        });

      }


      /* -----------------------------------------
         MOBILE VALIDATION
      ----------------------------------------- */

      if (
        mobile &&
        !/^\d{10}$/.test(mobile)
      ) {

        return res.status(400).json({

          message:
            "Mobile number must contain exactly 10 digits"

        });

      }


      /* -----------------------------------------
         CHECK EMAIL
      ----------------------------------------- */

      const existingEmail =
        await User.findOne({
          email: email.toLowerCase().trim()
        });

      if (existingEmail) {

        return res.status(400).json({

          message:
            "Email already registered"

        });

      }


      /* -----------------------------------------
         GET LAST STUDENT ID
      ----------------------------------------- */

      const lastStudent =
        await User.findOne({
          role: "student",
          userId: /^PW[0-9]+$/
        })
        .sort({
          userId: -1
        });


      let nextNumber = 1001;


      if (
        lastStudent &&
        lastStudent.userId
      ) {

        const number =
          parseInt(
            lastStudent.userId.replace(
              "PW",
              ""
            )
          );

        if (!isNaN(number)) {

          nextNumber =
            number + 1;

        }

      }


      const generatedUserId =
        `PW${nextNumber}`;


      /* -----------------------------------------
         GENERATE USERNAME
      ----------------------------------------- */

      const generatedUsername =
        `pw${nextNumber}`;


      /* -----------------------------------------
         HASH PASSWORD
      ----------------------------------------- */

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );


      /* -----------------------------------------
         CREATE STUDENT
      ----------------------------------------- */

      const student =
        await User.create({

          userId:
            generatedUserId,

          username:
            generatedUsername,

          name:
            name.trim(),

          email:
            email.toLowerCase().trim(),

          countryCode:
            countryCode || "+91",

          mobile:
            mobile || "",

          dob:
            dob || "",

          password:
            hashedPassword,

          role:
            "student",

          college:
            college || "",

          course:
            course || "",

          year:
            year || "",

          semester:
            semester || "",

          status:
            "active"

        });


      /* -----------------------------------------
         ACTIVITY
      ----------------------------------------- */

      await recordActivity(
        student._id,
        "Registration",
        "Student account created"
      );


      /* -----------------------------------------
         RESPONSE
      ----------------------------------------- */

      return res.status(201).json({

        success: true,

        message:
          "Account created successfully",

        userId:
          student.userId,

        username:
          student.username,

        user: {

          _id:
            student._id,

          userId:
            student.userId,

          username:
            student.username,

          name:
            student.name,

          email:
            student.email,

          countryCode:
            student.countryCode,

          mobile:
            student.mobile,

          dob:
            student.dob,

          college:
            student.college,

          course:
            student.course,

          year:
            student.year,

          semester:
            student.semester,

          role:
            student.role,

          status:
            student.status

        }

      });

    } catch (error) {

      console.error(
        "Registration Error:",
        error
      );

      return res.status(500).json({

        message:
          error.message ||
          "Registration failed"

      });

    }

  }
);


/* =========================================================
   LOGIN
========================================================= */

router.post(
  "/login",
  async (req, res) => {

    try {

      const {
        email,
        password
      } = req.body;


      if (
        !email ||
        !password
      ) {

        return res.status(400).json({

          message:
            "Email and password are required"

        });

      }


      /* -----------------------------------------
         ADMIN LOGIN
      ----------------------------------------- */

      if (
        email.toLowerCase().trim() ===
        "admin@paperwallet.com" &&
        password ===
        "admin123"
      ) {

        const adminUser = {

          id: "admin",

          userId:
            "ADMIN001",

          username:
            "admin",

          name:
            "PaperWallet Admin",

          email:
            "admin@paperwallet.com",

          countryCode:
            "+91",

          mobile:
            "",

          dob:
            "",

          college:
            "",

          course:
            "",

          year:
            "",

          semester:
            "",

          role:
            "admin",

          status:
            "active"

        };


        const token =
          jwt.sign(
            {
              id:
                adminUser.id,

              userId:
                adminUser.userId,

              username:
                adminUser.username,

              name:
                adminUser.name,

              email:
                adminUser.email,

              role:
                adminUser.role
            },

            JWT_SECRET,

            {
              expiresIn:
                "1d"
            }
          );


        return res.json({

          success: true,

          token,

          user:
            adminUser

        });

      }


      /* -----------------------------------------
         FIND STUDENT
      ----------------------------------------- */

      const user =
        await User.findOne({
          email:
            email.toLowerCase().trim()
        });


      if (!user) {

        return res.status(401).json({

          message:
            "Invalid email or password"

        });

      }


      /* -----------------------------------------
         ADMIN DATABASE ACCOUNT BLOCK
      ----------------------------------------- */

      if (
        user.role === "admin"
      ) {

        return res.status(401).json({

          message:
            "Invalid email or password"

        });

      }


      /* -----------------------------------------
         PASSWORD CHECK
      ----------------------------------------- */

      const validPassword =
        await bcrypt.compare(
          password,
          user.password
        );


      if (!validPassword) {

        return res.status(401).json({

          message:
            "Invalid email or password"

        });

      }


      /* -----------------------------------------
         TOKEN
      ----------------------------------------- */

      const token =
        jwt.sign(

          {
            id:
              user._id,

            userId:
              user.userId,

            username:
              user.username,

            name:
              user.name,

            email:
              user.email,

            role:
              user.role

          },

          JWT_SECRET,

          {
            expiresIn:
              "1d"
          }

        );


      /* -----------------------------------------
         ACTIVITY
      ----------------------------------------- */

      await recordActivity(
        user._id,
        "Login",
        "Student logged in"
      );


      /* -----------------------------------------
         RESPONSE
      ----------------------------------------- */

      return res.json({

        success: true,

        token,

        user: {

          _id:
            user._id,

          userId:
            user.userId,

          username:
            user.username,

          name:
            user.name,

          email:
            user.email,

          countryCode:
            user.countryCode || "+91",

          mobile:
            user.mobile || "",

          dob:
            user.dob || "",

          college:
            user.college || "",

          course:
            user.course || "",

          year:
            user.year || "",

          semester:
            user.semester || "",

          role:
            user.role,

          status:
            user.status || "active",

          createdAt:
            user.createdAt,

          updatedAt:
            user.updatedAt

        }

      });

    } catch (error) {

      console.error(
        "Login Error:",
        error
      );

      return res.status(500).json({

        message:
          "Login failed"

      });

    }

  }
);


/* =========================================================
   GET PROFILE
   IMPORTANT FOR PROFILE PAGE
========================================================= */

router.get(
  "/profile",
  async (req, res) => {

    try {

      const authHeader =
        req.headers.authorization;


      if (!authHeader) {

        return res.status(401).json({

          message:
            "Token missing"

        });

      }


      const token =
        authHeader.replace(
          "Bearer ",
          ""
        );


      const decoded =
        jwt.verify(
          token,
          JWT_SECRET
        );


      if (
        decoded.role !==
        "student"
      ) {

        return res.status(403).json({

          message:
            "Student access only"

        });

      }


      const user =
        await User.findById(
          decoded.id
        ).select(
          "-password -resetPasswordToken -resetPasswordExpires"
        );


      if (!user) {

        return res.status(404).json({

          message:
            "User not found"

        });

      }


      return res.json({

        success: true,

        user: {

          _id:
            user._id,

          userId:
            user.userId,

          username:
            user.username,

          name:
            user.name,

          email:
            user.email,

          countryCode:
            user.countryCode || "+91",

          mobile:
            user.mobile || "",

          dob:
            user.dob || "",

          college:
            user.college || "",

          course:
            user.course || "",

          year:
            user.year || "",

          semester:
            user.semester || "",

          role:
            user.role,

          status:
            user.status || "active",

          createdAt:
            user.createdAt,

          updatedAt:
            user.updatedAt

        }

      });

    } catch (error) {

      console.error(
        "Profile Error:",
        error.message
      );

      return res.status(401).json({

        message:
          "Invalid or expired token"

      });

    }

  }
);


/* =========================================================
   UPDATE PROFILE
   ADDED FOR EDIT PROFILE PAGE
========================================================= */

router.put(
  "/profile",
  async (req, res) => {

    try {

      const authHeader =
        req.headers.authorization;


      if (!authHeader) {

        return res.status(401).json({

          message:
            "Token missing"

        });

      }


      const token =
        authHeader.replace(
          "Bearer ",
          ""
        );


      const decoded =
        jwt.verify(
          token,
          JWT_SECRET
        );


      if (
        decoded.role !==
        "student"
      ) {

        return res.status(403).json({

          message:
            "Student access only"

        });

      }


      const user =
        await User.findById(
          decoded.id
        );


      if (!user) {

        return res.status(404).json({

          message:
            "User not found"

        });

      }


      const {
        email,
        countryCode,
        mobile,
        dob,
        college,
        course,
        year,
        semester
      } = req.body;


      /* -----------------------------------------
         EMAIL VALIDATION
      ----------------------------------------- */

      if (!email) {

        return res.status(400).json({

          message:
            "Email is required"

        });

      }


      const emailRegex =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {

        return res.status(400).json({

          message:
            "Please enter a valid email"

        });

      }


      /* -----------------------------------------
         CHECK DUPLICATE EMAIL
      ----------------------------------------- */

      const existingEmail =
        await User.findOne({
          email:
            email.toLowerCase().trim(),
          _id: {
            $ne: user._id
          }
        });


      if (existingEmail) {

        return res.status(400).json({

          message:
            "Email already registered"

        });

      }


      /* -----------------------------------------
         MOBILE VALIDATION
      ----------------------------------------- */

      if (
        !mobile ||
        !/^\d{10}$/.test(mobile)
      ) {

        return res.status(400).json({

          message:
            "Mobile number must contain exactly 10 digits"

        });

      }


      /* -----------------------------------------
         UPDATE PROFILE
      ----------------------------------------- */

      user.email =
        email.toLowerCase().trim();

      user.countryCode =
        countryCode || "+91";

      user.mobile =
        mobile;

      user.dob =
        dob || "";

      user.college =
        college || "";

      user.course =
        course || "";

      user.year =
        year || "";

      user.semester =
        semester || "";


      await user.save();


      /* -----------------------------------------
         ACTIVITY
      ----------------------------------------- */

      await recordActivity(
        user._id,
        "Profile Updated",
        "Student profile updated"
      );


      /* -----------------------------------------
         RESPONSE
      ----------------------------------------- */

      return res.json({

        success: true,

        message:
          "Profile updated successfully",

        user: {

          _id:
            user._id,

          userId:
            user.userId,

          username:
            user.username,

          name:
            user.name,

          email:
            user.email,

          countryCode:
            user.countryCode,

          mobile:
            user.mobile,

          dob:
            user.dob,

          college:
            user.college,

          course:
            user.course,

          year:
            user.year,

          semester:
            user.semester,

          role:
            user.role,

          status:
            user.status || "active",

          createdAt:
            user.createdAt,

          updatedAt:
            user.updatedAt

        }

      });

    } catch (error) {

      console.error(
        "Update Profile Error:",
        error
      );

      return res.status(500).json({

        message:
          "Profile update failed"

      });

    }

  }
);


/* =========================================================
   FORGOT PASSWORD
   CASE-SENSITIVE CAPTCHA
========================================================= */

router.post(
  "/forgot-password",
  async (req, res) => {

    try {

      const {
        email,
        captchaId,
        captchaAnswer,
        captcha
      } = req.body;


      const answer =
        captchaAnswer !== undefined
          ? captchaAnswer
          : captcha;


      if (
        !email ||
        !captchaId ||
        answer === undefined
      ) {

        return res.status(400).json({

          message:
            "Email and CAPTCHA are required"

        });

      }


      const savedCaptcha =
        captchaStore.get(
          captchaId
        );


      if (!savedCaptcha) {

        return res.status(400).json({

          message:
            "CAPTCHA expired or invalid. Please refresh CAPTCHA."

        });

      }


      if (
        Date.now() >
        savedCaptcha.expiresAt
      ) {

        captchaStore.delete(
          captchaId
        );

        return res.status(400).json({

          message:
            "CAPTCHA expired. Please refresh CAPTCHA."

        });

      }


      /*
        IMPORTANT:
        CASE-SENSITIVE CHECK

        ABC12 != abc12

        Only accidental spaces are removed.
      */

      if (
        String(answer).trim() !==
        savedCaptcha.text
      ) {

        return res.status(400).json({

          message:
            "Incorrect CAPTCHA"

        });

      }


      captchaStore.delete(
        captchaId
      );


      const user =
        await User.findOne({

          email:
            email.toLowerCase().trim()

        });


      if (!user) {

        return res.status(404).json({

          message:
            "No account found with this email"

        });

      }


      const resetToken =
        jwt.sign(

          {
            id:
              user._id,

            email:
              user.email,

            type:
              "password-reset"

          },

          JWT_SECRET,

          {
            expiresIn:
              "15m"
          }

        );


      await recordActivity(
        user._id,
        "Forgot Password",
        "Password reset requested"
      );


      return res.json({

        success: true,

        message:
          "CAPTCHA verified successfully",

        resetToken

      });

    } catch (error) {

      console.error(
        "Forgot Password Error:",
        error
      );

      return res.status(500).json({

        message:
          "Unable to process forgot password request"

      });

    }

  }
);


/* =========================================================
   RESET PASSWORD
========================================================= */

router.post(
  "/reset-password/:token",
  async (req, res) => {

    try {

      const {
        password,
        confirmPassword
      } = req.body;


      const {
        token
      } = req.params;


      if (
        !password ||
        !confirmPassword
      ) {

        return res.status(400).json({

          message:
            "Password and Confirm Password are required"

        });

      }


      if (
        password !==
        confirmPassword
      ) {

        return res.status(400).json({

          message:
            "Password and Confirm Password do not match"

        });

      }


      if (
        password.length < 6
      ) {

        return res.status(400).json({

          message:
            "Password must be at least 6 characters"

        });

      }


      const decoded =
        jwt.verify(
          token,
          JWT_SECRET
        );


      if (
        decoded.type !==
        "password-reset"
      ) {

        return res.status(400).json({

          message:
            "Invalid reset token"

        });

      }


      const user =
        await User.findById(
          decoded.id
        );


      if (!user) {

        return res.status(404).json({

          message:
            "User not found"

        });

      }


      user.password =
        await bcrypt.hash(
          password,
          10
        );


      user.resetPasswordToken =
        null;

      user.resetPasswordExpires =
        null;


      await user.save();


      await recordActivity(
        user._id,
        "Password Reset",
        "Student password changed"
      );


      return res.json({

        success: true,

        message:
          "Password reset successfully"

      });

    } catch (error) {

      console.error(
        "Reset Password Error:",
        error
      );

      return res.status(400).json({

        message:
          "Invalid or expired reset token"

      });

    }

  }
);


module.exports = router;