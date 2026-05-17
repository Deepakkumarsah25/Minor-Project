// User authentication middleware
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next()
  }

  // Check if it's an AJAX request
  if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
    return res.status(401).json({ success: false, message: "Please login to continue" })
  }

  req.session.returnTo = req.originalUrl
  return res.redirect("/login")
}

// Admin authentication middleware
const isAdmin = (req, res, next) => {
  if (req.session && req.session.admin) {
    return next()
  }
 

  // Check if it's an AJAX request
  if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
    return res.status(401).json({ success: false, message: "Admin access required" })
  }

  return res.redirect("/admin/login")
}

// Check if user has purchased a course
const hasPurchased = async (req, res, next) => {
  try {
    const User = require("../models/User")
    const courseId = req.params.courseId || req.params.id

    if (!req.session.user) {
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(401).json({ success: false, message: "Please login to continue" })
      }
      return res.redirect("/login")
    }

    const user = await User.findById(req.session.user._id)

    if (!user) {
      req.session.destroy()
      return res.redirect("/login")
    }

    const purchased = user.purchasedCourses.some((c) => c.toString() === courseId)

    if (!purchased) {
      if (req.xhr || req.headers.accept?.indexOf("json") > -1) {
        return res.status(403).json({ success: false, message: "Please purchase this course first" })
      }
      return res.redirect(`/course/${courseId}`)
    }

    next()
  } catch (error) {
    console.error("hasPurchased middleware error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
}

// Guest only middleware (for login/signup pages)
const isGuest = (req, res, next) => {
  if (req.session && req.session.user) {
    return res.redirect("/user")
  }
  next()
}

// Admin guest middleware
const isAdminGuest = (req, res, next) => {
  if (req.session && req.session.admin) {
    return res.redirect("/admin")
  }
  next()
}

module.exports = {
  isAuthenticated,
  isAdmin,
  hasPurchased,
  isGuest,
  isAdminGuest,
}
