const Course = require("../models/Course");
const Chapter = require("../models/Chapter");
const Video = require("../models/Video");
const User = require("../models/User");
const Settings = require("../models/Settings");

// Get all courses
exports.getCourses = async (req, res) => {
  try {
    const { category, sort } = req.query;
    const settings = await Settings.findOne();

    const query = { isActive: true };
    if (category && category !== "all") {
      query.category = category;
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_low") sortOption = { price: 1 };
    if (sort === "price_high") sortOption = { price: -1 };

    const courses = await Course.find(query).sort(sortOption);
    const categories = ["Programming", "Design", "Marketing", "Business", "Photography", "Music", "Other"];

    res.render("user/course", {
      title: "All Courses",
      courses,
      categories,
      selectedCategory: category || "all",
      selectedSort: sort || "latest",
      settings,
    });
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Get course detail
exports.getCourseDetail = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const settings = await Settings.findOne();

    if (!course || !course.isActive) {
      return res.status(404).render("common/404", { title: "Course Not Found" });
    }

    const chapters = await Chapter.find({ course: course._id, isActive: true }).sort({ order: 1 });
    const videos = await Video.find({ course: course._id, isActive: true }).sort({ order: 1 });

    let hasPurchased = false;
    if (req.session.user) {
      const user = await User.findById(req.session.user._id);
      if (user && user.purchasedCourses) {
        hasPurchased = user.purchasedCourses.some((c) => c.toString() === course._id.toString());
      }
    }

    res.render("user/course_detail", {
      title: course.title,
      course,
      chapters,
      videos,
      hasPurchased,
      settings,
    });
  } catch (error) {
    console.error("Course detail error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Get buy page
exports.getBuyPage = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    const settings = await Settings.findOne();

    if (!course || !course.isActive) {
      return res.status(404).render("common/404", { title: "Course Not Found" });
    }

    if (!req.session.user) {
      return res.redirect("/login");
    }

    const user = await User.findById(req.session.user._id);
    if (user && user.purchasedCourses && user.purchasedCourses.some((c) => c.toString() === course._id.toString())) {
      return res.redirect(`/course/watch/${course._id}`);
    }

    res.render("user/buy", {
      title: `Buy ${course.title}`,
      course,
      settings,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || settings?.razorpayKeyId,
    });
  } catch (error) {
    console.error("Buy page error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Get watch page
exports.getWatchPage = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    const settings = await Settings.findOne();

    if (!course) {
      return res.status(404).render("common/404", { title: "Course Not Found" });
    }

    const chapters = await Chapter.find({ course: course._id, isActive: true }).sort({ order: 1 });
    const videos = await Video.find({ course: course._id, isActive: true }).sort({ order: 1 });

    const chapterVideos = {};
    chapters.forEach((chapter) => {
      chapterVideos[chapter._id] = videos.filter((v) => v.chapter.toString() === chapter._id.toString());
    });

    const videoId = req.query.video;
    let currentVideo = null;

    if (videoId) {
      currentVideo = await Video.findById(videoId);
    } else if (videos.length > 0) {
      currentVideo = videos[0];
    }

    res.render("user/watch", {
      title: `Watch - ${course.title}`,
      course,
      chapters,
      chapterVideos,
      currentVideo,
      settings,
    });
  } catch (error) {
    console.error("Watch page error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// API: Search courses
exports.searchCourses = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.json({ success: true, courses: [] });
    }

    const courses = await Course.find({
      isActive: true,
      $or: [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
      ],
    }).limit(10);

    res.json({ success: true, courses });
  } catch (error) {
    console.error("Search courses error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};