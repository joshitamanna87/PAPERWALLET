const mongoose = require("mongoose");

const paperSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    semester: {
      type: String,
      required: true
    },

    year: {
      type: String,
      required: true
    },

    category: {
      type: String,
      enum: ["Internal", "External", "Practical"],
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    pdf: {
      type: String,
      required: true
    },

    uploadedBy: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Paper", paperSchema);
