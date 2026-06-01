const mongoose = require("mongoose");

const connectDB = async () => {

  try {

    if (!process.env.MONGODB_URI) {

      throw new Error(
        "MONGODB_URI is not defined"
      );

    }

    const conn =
      await mongoose.connect(
        process.env.MONGODB_URI
      );

    console.log(
      `MongoDB Connected: ${conn.connection.host}`
    );

    const Settings =
      require("../models/Settings");

    // Create default settings if not exists
    const existingSettings =
      await Settings.findOne();

    if (!existingSettings) {

      await Settings.create({

        appName: "SkillzUp",

        supportEmail:
          "support@skillzup.com",

        supportPhone:
          "+1234567890",

      });

      console.log(
        "Default settings created"
      );

    }

  } catch (error) {

    console.error(
      "MongoDB connection error:",
      error.message
    );

    process.exit(1);

  }

};

module.exports = connectDB;