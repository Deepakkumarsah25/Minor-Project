const mongoose = require("mongoose")

const videoSchema = new mongoose.Schema(
  {
    chapter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Chapter",
      required: true,
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Video title is required"],
      trim: true,
    },
    filename: {
      type: String,
      required: [true, "Video filename is required"],
    },
    duration: {
      type: String,
      default: "0:00",
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model("Video", videoSchema)
