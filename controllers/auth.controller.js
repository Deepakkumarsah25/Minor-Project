const User = require("../models/User")
const Admin = require("../models/Admin")
const { validationResult } = require("express-validator")

// User signup
exports.signup = async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() })
    }

    const { name, email, phone, password } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" })
    }

    // Create new user
    const user = await User.create({ name, email, phone, password })

    // Set session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    }

    res.json({ success: true, message: "Account created successfully", redirect: "/user" })
  } catch (error) {
    console.error("Signup error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

// User login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid email or password" })
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(400).json({ success: false, message: "Your account has been deactivated" })
    }

    // Verify password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid email or password" })
    }

    // Set session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    }

    const redirectUrl = req.session.returnTo || "/user"
    delete req.session.returnTo

    res.json({ success: true, message: "Login successful", redirect: redirectUrl })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

// User logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Logout error:", err)
    }
    res.redirect("/login")
  })
}

// Admin login
exports.adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body

    // Find admin
    const admin = await Admin.findOne({ username })
    if (!admin) {
      return res.status(400).json({ success: false, message: "Invalid username or password" })
    }

    // Verify password
    const isMatch = await admin.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid username or password" })
    }

    // Set session
    req.session.admin = {
      _id: admin._id,
      username: admin.username,
      email: admin.email,
    }

    res.json({ success: true, message: "Login successful", redirect: "/admin" })
  } catch (error) {
    console.error("Admin login error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

// Admin logout
exports.adminLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("Admin logout error:", err)
    }
    res.redirect("/admin/login")
  })
}
