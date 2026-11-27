const mongoose = require("mongoose");

const downloadSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      trim: true
    },

    paperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Paper",
      required: true
    }
  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model(
  "Download",
  downloadSchema
);