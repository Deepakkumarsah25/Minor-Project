const User = require("../models/User")
const Course = require("../models/Course")
const Banner = require("../models/Banner")
const Settings = require("../models/Settings")

// Get home page
exports.getHome = async (req, res) => {
  try {
    const settings = await Settings.findOne()
    const banners = await Banner.find({ isActive: true }).sort({ order: 1 })
    const latestCourses = await Course.find({ isActive: true }).sort({ createdAt: -1 }).limit(10)

    res.render("user/index", {
      title: settings?.appName || "SkillzUp",
      banners,
      latestCourses,
      settings,
    })
  } catch (error) {
    console.error("Home page error:", error)
    res.status(500).render("common/error", { title: "Error", message: "Server error" })
  }
}

// Get profile page
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id)
    const settings = await Settings.findOne()

    res.render("user/profile", {
      title: "My Profile",
      user,
      settings,
    })
  } catch (error) {
    console.error("Profile page error:", error)
    res.status(500).render("common/error", { title: "Error", message: "Server error" })
  }
}

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone, currentPassword, newPassword } = req.body
    const user = await User.findById(req.session.user._id)

    // Update basic info
    user.name = name || user.name
    user.email = email || user.email
    user.phone = phone || user.phone

    // Update password if provided
    if (currentPassword && newPassword) {
      const isMatch = await user.comparePassword(currentPassword)
      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Current password is incorrect" })
      }
      user.password = newPassword
    }

    await user.save()

    // Update session
    req.session.user = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
    }

    res.json({ success: true, message: "Profile updated successfully" })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

// Get my courses
exports.getMyCourses = async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id).populate("purchasedCourses")
    const settings = await Settings.findOne()

    res.render("user/mycourses", {
      title: "My Courses",
      courses: user.purchasedCourses,
      settings,
    })
  } catch (error) {
    console.error("My courses error:", error)
    res.status(500).render("common/error", { title: "Error", message: "Server error" })
  }
}

// Get help page
exports.getHelp = async (req, res) => {
  try {
    const settings = await Settings.findOne()

    res.render("user/help", {
      title: "Help & Support",
      settings,
    })
  } catch (error) {
    console.error("Help page error:", error)
    res.status(500).render("common/error", { title: "Error", message: "Server error" })
  }
}
