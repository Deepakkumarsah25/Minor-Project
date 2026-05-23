const express = require("express");
const router = express.Router();
const adminController = require("../controllers/admin.controller")
const { isAdmin } = require("../middleware/auth");
const { uploadBanner, uploadCourse, uploadVideo } = require("../middleware/upload");

// Dashboard
router.get("/", isAdmin, adminController.getDashboard);

// Banners
router.get("/banners", isAdmin, adminController.getBanners);
router.post("/banners", isAdmin, uploadBanner.single("image"), adminController.createBanner);
router.put("/banners/:id", isAdmin, uploadBanner.single("image"), adminController.updateBanner);
router.delete("/banners/:id", isAdmin, adminController.deleteBanner);

// Courses
router.get("/courses", isAdmin, adminController.getCourses);
router.post("/courses", isAdmin, uploadCourse.single("thumbnail"), adminController.createCourse);
router.put("/courses/:id", isAdmin, uploadCourse.single("thumbnail"), adminController.updateCourse);
router.delete("/courses/:id", isAdmin, adminController.deleteCourse);

// Chapters
router.get("/courses/:courseId/chapters", isAdmin, adminController.getChapters);
router.post("/courses/:courseId/chapters", isAdmin, adminController.createChapter);
router.put("/chapters/:id", isAdmin, adminController.updateChapter);
router.delete("/chapters/:id", isAdmin, adminController.deleteChapter);

// Videos
router.get("/chapters/:chapterId/videos", isAdmin, adminController.getVideos);
router.post("/chapters/:chapterId/videos", isAdmin, uploadVideo.single("video"), adminController.createVideo);
router.put("/videos/:id", isAdmin, uploadVideo.single("video"), adminController.updateVideo);
router.delete("/videos/:id", isAdmin, adminController.deleteVideo);

// Users
router.get("/users", isAdmin, adminController.getUsers);
router.patch("/users/:id/toggle-status", isAdmin, adminController.toggleUserStatus);

// Orders
router.get("/orders", isAdmin, adminController.getOrders);

// Payments
router.get("/payments", isAdmin, adminController.getPayments);

// Settings
router.get("/settings", isAdmin, adminController.getSettings);
router.post("/settings", isAdmin, adminController.updateSettings);

module.exports = router;