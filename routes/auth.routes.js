const express = require("express")
const router = express.Router()
const { body } = require("express-validator")
const authController = require("../controllers/auth.controller")
const { isGuest, isAdminGuest } = require("../middleware/auth")

// User login page
router.get("/login", isGuest, (req, res) => {
  res.render("user/login", { title: "Login", mode: "login" })
})

// User signup page
router.get("/signup", isGuest, (req, res) => {
  res.render("user/login", { title: "Sign Up", mode: "signup" })
})

// User signup API
router.post(
  "/api/signup",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("phone").trim().notEmpty().withMessage("Phone is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
  ],
  authController.signup,
)

// User login API
router.post("/api/login", authController.login)

// User logout
router.get("/logout", authController.logout)

// Admin login page
router.get("/admin/login", isAdminGuest, (req, res) => {
  res.render("admin/login", { title: "Admin Login" })
})

// Admin login API
router.post("/api/admin/login", authController.adminLogin)

// Admin logout
router.get("/admin/logout", authController.adminLogout)

module.exports = router
