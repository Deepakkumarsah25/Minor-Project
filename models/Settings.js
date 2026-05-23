const mongoose = require("mongoose");

const settingsSchema =
  new mongoose.Schema(
    {
      appName: {
        type: String,

        default: "SkillzUp",

        trim: true,

        maxlength: 100,
      },

      razorpayKeyId: {
        type: String,

        default: "",

        trim: true,
      },

      razorpayKeySecret: {
        type: String,

        default: "",

        trim: true,

        select: false,
      },

      supportEmail: {
        type: String,

        default: "",

        lowercase: true,

        trim: true,
      },

      supportPhone: {
        type: String,

        default: "",

        trim: true,
      },
    },

    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Settings",
    settingsSchema
  );