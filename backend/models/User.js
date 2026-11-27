const mongoose = require("mongoose");


const userSchema =
  new mongoose.Schema(

    {

      // ==========================================
      // AUTO GENERATED USER ID
      // ==========================================

      userId: {
        type: String,
        required: true,
        unique: true,
        index: true
      },


      // ==========================================
      // AUTO GENERATED USERNAME
      // ==========================================

      username: {
        type: String,
        required: true,
        unique: true,
        index: true
      },


      // ==========================================
      // NAME
      // ==========================================

      name: {
        type: String,
        required: true,
        trim: true
      },


      // ==========================================
      // EMAIL
      // ==========================================

      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
      },


      // ==========================================
      // COUNTRY CODE
      // ==========================================

      countryCode: {
        type: String,
        default: "+91"
      },


      // ==========================================
      // MOBILE
      // ==========================================

      mobile: {
        type: String,
        default: ""
      },


      // ==========================================
      // DATE OF BIRTH
      // ==========================================

      dob: {
        type: String,
        default: ""
      },


      // ==========================================
      // PASSWORD
      // ==========================================

      password: {
        type: String,
        required: true
      },


      // ==========================================
      // ROLE
      // ==========================================

      role: {
        type: String,
        enum: [
          "admin",
          "student"
        ],
        default: "student"
      },


      // ==========================================
      // COLLEGE
      // ==========================================

      college: {
        type: String,
        default: ""
      },


      // ==========================================
      // COURSE
      // ==========================================

      course: {
        type: String,
        default: ""
      },


      // ==========================================
      // YEAR
      // ==========================================

      year: {
        type: String,
        default: ""
      },


      // ==========================================
      // SEMESTER
      // ==========================================

      semester: {
        type: String,
        default: ""
      },


      // ==========================================
      // ACCOUNT STATUS
      // ==========================================

      status: {
        type: String,
        enum: [
          "active",
          "inactive"
        ],
        default: "active"
      },


      // ==========================================
      // PASSWORD RESET
      // ==========================================

      resetPasswordToken: {
        type: String,
        default: null
      },


      resetPasswordExpires: {
        type: Date,
        default: null
      }

    },

    {
      timestamps: true
    }

  );


module.exports =
  mongoose.model(
    "User",
    userSchema
  );