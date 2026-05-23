const express = require("express");
const router = express.Router();

const courseController = require("../controllers/course.controller");
const { isAuthenticated, hasPurchased } = require("../middleware/auth");

// All courses (public)
router.get("/", courseController.getCourses);

// Search courses API (public)
router.get("/search", courseController.searchCourses);

// Buy page (protected)
router.get("/buy/:id", isAuthenticated, courseController.getBuyPage);

// Watch course (protected + purchased)
router.get(
  "/watch/:courseId",
  isAuthenticated,
  hasPurchased,
  courseController.getWatchPage
);

// Course detail (public)
router.get("/:id", courseController.getCourseDetail);

module.exports = router;