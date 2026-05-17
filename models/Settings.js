const mongoose = require("mongoose")

const settingsSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      default: "SkillzUp",
    },
    razorpayKeyId: {
      type: String,
      default: "",
    },
    razorpayKeySecret: {
      type: String,
      default: "",
    },
    supportEmail: {
      type: String,
      default: "",
    },
    supportPhone: {
      type: String,
      default: "",
    },
  },
  { timestamps: true },
)

module.exports = mongoose.model("Settings", settingsSchema)
