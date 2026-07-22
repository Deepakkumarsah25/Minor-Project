


const User = require("../models/User");
const Admin = require("../models/Admin");
const { validationResult } = require("express-validator");

// User signup
exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const {
      name,
      email,
      phone,
      password,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const existingUser =
      await User.findOne({
        email: normalizedEmail,
      });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password,
    });

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };

    res.json({
      success: true,
      message:
        "Account created successfully",
      redirect: "/user",
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// User login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(400).json({
        success: false,
        message:
          "Your account has been deactivated",
      });
    }

    const isMatch =
      await user.comparePassword(password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });
    }

    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    };

    const redirectUrl =
      req.session.returnTo || "/user";
    delete req.session.returnTo;

    res.json({
      success: true,
      message: "Login successful",
      redirect: redirectUrl,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// User logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).send("Logout failed");
    }
    res.redirect("/login");
  });
};

// Admin login
// Admin login
exports.adminLogin = async (req, res) => {

  try {

    const {
      email,
      password
    } = req.body;

    if (!email || !password) {

      return res.status(400).json({
        success: false,
        message:
          "Email and password are required",
      });

    }

    const normalizedEmail =
      email.trim().toLowerCase();

    const admin =
      await Admin.findOne({
        email: normalizedEmail,
      });

    if (!admin) {

      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });

    }

    const isMatch =
      await admin.comparePassword(
        password
      );

    if (!isMatch) {

      return res.status(400).json({
        success: false,
        message:
          "Invalid email or password",
      });

    }

    req.session.admin = {

      _id: admin._id,

      username:
        admin.username,

      email:
        admin.email,

    };

    res.json({

      success: true,

      message:
        "Login successful",

      redirect: "/admin",

    });

  } catch (error) {

    console.error(
      "Admin login error:",
      error
    );

    res.status(500).json({

      success: false,

      message: "Server error",

    });

  }

};

// Create admin directly
// Create admin directly
exports.createAdmin = async (
  req,
  res
) => {

  try {

    // OLD ADMIN DELETE
    await Admin.deleteMany({
      username: "admin"
    });

    // NEW ADMIN CREATE
    await Admin.create({

      username: "admin",

      email:
        "deepak232a@gmail.com",

      password: "123456",

    });

    res.send(`
      <h2>
        Admin Created Successfully
      </h2>

      <p>
        Username: admin
      </p>

      <p>
        Password: 123456
      </p>

      <a href="/admin/login">
        Go To Login
      </a>
    `);

  } catch (error) {

    console.error(
      "Create admin error:",
      error
    );

    res.status(500).send(
      "Server Error"
    );

  }

};
// Admin logout
exports.adminLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Admin logout error:", err);
      return res
        .status(500)
        .send("Logout failed");
    }
    res.redirect("/admin/login");
  });
};