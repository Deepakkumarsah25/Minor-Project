const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined");
    }

    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    const Admin = require("../models/Admin");
    const Settings = require("../models/Settings");

    // Create default admin if not exists
    const existingAdmin = await Admin.findOne({
      username: "admin",
    });

    if (!existingAdmin) {
      await Admin.create({
        username: "admin",
        password: "123456",
        email: "admin@skillzup.com",
      });
      console.log("Default admin created: admin / 123456");
    }

    // Create default settings if not exists
    const existingSettings = await Settings.findOne();

    if (!existingSettings) {
      await Settings.create({
        appName: "SkillzUp",
        supportEmail: "support@skillzup.com",
        supportPhone: "+1234567890",
      });
      console.log("Default settings created");
    }
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;