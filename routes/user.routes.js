const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const { isAuthenticated } = require("../middleware/auth");

// Home page (public)
router.get("/", userController.getHome);

// Help page (public)
router.get("/help", userController.getHelp);

// Profile (protected)
router.get(
  "/profile",
  isAuthenticated,
  userController.getProfile
);

router.post(
  "/profile",
  isAuthenticated,
  userController.updateProfile
);

// My courses (protected)
router.get(
  "/mycourses",
  isAuthenticated,
  userController.getMyCourses
);

module.exports = router;