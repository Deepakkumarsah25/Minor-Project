const User = require("../models/User");
const Course = require("../models/Course");
const Chapter = require("../models/Chapter");
const Video = require("../models/Video");
const Order = require("../models/Order");
const Banner = require("../models/Banner");
const Settings = require("../models/Settings");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

function uploadToCloudinary(
  fileBuffer,
  folder = "uploads",
  resource_type = "image"
) {

  return new Promise((resolve, reject) => {

    const stream =
      cloudinary.uploader.upload_stream(

        {
          folder,

          resource_type,

          chunk_size:
            resource_type === "video"
              ? 6000000
              : undefined
        },

        (error, result) => {

          if (error) {
            return reject(error);
          }

          resolve(result);

        }

      );

    streamifier
      .createReadStream(fileBuffer)
      .pipe(stream);

  });

}
function deleteFromCloudinary(publicId, resource_type = "image") {
  if (!publicId) return Promise.resolve();
  return cloudinary.uploader.destroy(publicId, { resource_type });
}

// Dashboard
exports.getDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments();
    const totalOrders = await Order.countDocuments({ status: "success" });
    const revenueData = await Order.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);
    const revenue = revenueData.length > 0 ? revenueData[0].total : 0;

    const recentOrders = await Order.find({ status: "success" })
      .populate("user", "name email")
      .populate("course", "title")
      .sort({ createdAt: -1 })
      .limit(5);

    res.render("admin/index", {
      title: "Admin Dashboard",
      totalUsers,
      totalCourses,
      totalOrders,
      revenue,
      recentOrders,
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Banner Management
exports.getBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort({ order: 1 });
    res.render("admin/banner", { title: "Banner Management", banners });
  } catch (error) {
    console.error("Get banners error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.createBanner = async (req, res) => {
  try {
    const { title, link, order } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Banner image is required" });
    }

    const isVideo =
  req.file.mimetype.startsWith("video");

const result =
  await uploadToCloudinary(

    req.file.buffer,

    "banners",

    isVideo ? "video" : "image"

  );

    await Banner.create({
      title,
      link,
      order: order || 0,
      image: result.secure_url,
      imagePublicId: result.public_id,
    });

    res.json({ success: true, message: "Banner created successfully" });
  } catch (error) {
    console.error("Create banner error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateBanner = async (req, res) => {
  try {
    const { title, link, order, isActive } = req.body;
    const banner = await Banner.findById(req.params.id);

    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    banner.title = title || banner.title;
    banner.link = link || banner.link;
    banner.order = order !== undefined ? order : banner.order;
    banner.isActive = isActive === "on";

    if (req.file) {
      await deleteFromCloudinary(banner.imagePublicId, "image");
      const isVideo =
  req.file.mimetype.startsWith("video");

const result =
  await uploadToCloudinary(

    req.file.buffer,

    "banners",

    isVideo ? "video" : "image"

  );
      banner.image = result.secure_url;
      banner.imagePublicId = result.public_id;
    }

    await banner.save();
    res.json({ success: true, message: "Banner updated successfully" });
  } catch (error) {
    console.error("Update banner error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: "Banner not found" });
    }

    await deleteFromCloudinary(
  banner.imagePublicId,
  banner.image.includes(".mp4")
    ? "video"
    : "image"
);
    await banner.deleteOne();

    res.json({ success: true, message: "Banner deleted successfully" });
  } catch (error) {
    console.error("Delete banner error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Course Management
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.render("admin/course", { title: "Course Management", courses });
  } catch (error) {
    console.error("Get courses error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.createCourse = async (req, res) => {
  try {
    const { title, description, price, mrp, category, instructor, duration } = req.body;

    let thumbnail = null;
    let thumbnailPublicId = null;

    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer, "courses", "image");
      thumbnail = result.secure_url;
      thumbnailPublicId = result.public_id;
    }

    await Course.create({
      title,
      description,
      price,
      mrp,
      category,
      instructor,
      duration,
      thumbnail,
      thumbnailPublicId,
    });

    res.json({ success: true, message: "Course created successfully" });
  } catch (error) {
    console.error("Create course error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const { title, description, price, mrp, category, instructor, duration, isActive } = req.body;
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    course.title = title || course.title;
    course.description = description || course.description;
    course.price = price !== undefined ? price : course.price;
    course.mrp = mrp !== undefined ? mrp : course.mrp;
    course.category = category || course.category;
    course.instructor = instructor || course.instructor;
    course.duration = duration || course.duration;
    course.isActive = isActive === "on";

    if (req.file) {
      await deleteFromCloudinary(course.thumbnailPublicId, "image");
      const result = await uploadToCloudinary(req.file.buffer, "courses", "image");
      course.thumbnail = result.secure_url;
      course.thumbnailPublicId = result.public_id;
    }

    await course.save();
    res.json({ success: true, message: "Course updated successfully" });
  } catch (error) {
    console.error("Update course error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    await deleteFromCloudinary(course.thumbnailPublicId, "image");

    const videos = await Video.find({ course: course._id });
    for (const video of videos) {
      await deleteFromCloudinary(video.videoPublicId, "video");
    }

    await Chapter.deleteMany({ course: course._id });
    await Video.deleteMany({ course: course._id });
    await course.deleteOne();

    res.json({ success: true, message: "Course deleted successfully" });
  } catch (error) {
    console.error("Delete course error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Chapter Management
exports.getChapters = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course) {
      return res.status(404).render("common/404", { title: "Course Not Found" });
    }

    const chapters = await Chapter.find({ course: course._id }).sort({ order: 1 });
    res.render("admin/chapter", { title: `Chapters - ${course.title}`, course, chapters });
  } catch (error) {
    console.error("Get chapters error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.createChapter = async (req, res) => {
  try {
    const { title, order } = req.body;
    await Chapter.create({ course: req.params.courseId, title, order: order || 0 });
    res.json({ success: true, message: "Chapter created successfully" });
  } catch (error) {
    console.error("Create chapter error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateChapter = async (req, res) => {
  try {
    const { title, order, isActive } = req.body;
    const chapter = await Chapter.findById(req.params.id);

    if (!chapter) {
      return res.status(404).json({ success: false, message: "Chapter not found" });
    }

    chapter.title = title || chapter.title;
    chapter.order = order !== undefined ? order : chapter.order;
    chapter.isActive = isActive !== undefined ? isActive : chapter.isActive;

    await chapter.save();
    res.json({ success: true, message: "Chapter updated successfully" });
  } catch (error) {
    console.error("Update chapter error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteChapter = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.id);
    if (!chapter) {
      return res.status(404).json({ success: false, message: "Chapter not found" });
    }

    const videos = await Video.find({ chapter: chapter._id });
    for (const video of videos) {
      await deleteFromCloudinary(video.videoPublicId, "video");
    }

    await Video.deleteMany({ chapter: chapter._id });
    await chapter.deleteOne();

    res.json({ success: true, message: "Chapter deleted successfully" });
  } catch (error) {
    console.error("Delete chapter error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Video Management
exports.getVideos = async (req, res) => {
  try {
    const chapter = await Chapter.findById(req.params.chapterId).populate("course");
    if (!chapter) {
      return res.status(404).render("common/404", { title: "Chapter Not Found" });
    }

    const videos = await Video.find({ chapter: chapter._id }).sort({ order: 1 });
    res.render("admin/video", { title: `Videos - ${chapter.title}`, chapter, videos });
  } catch (error) {
    console.error("Get videos error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.createVideo = async (req, res) => {
  try {
    const { title, duration, order } = req.body;
    const chapter = await Chapter.findById(req.params.chapterId);

    if (!chapter) {
      return res.status(404).json({ success: false, message: "Chapter not found" });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: "Video file is required" });
    }

    const result = await uploadToCloudinary(req.file.buffer, "videos", "video");

    await Video.create({
      chapter: chapter._id,
      course: chapter.course,
      title,
      filename: result.secure_url,
      videoPublicId: result.public_id,
      duration: duration || "0:00",
      order: order || 0,
    });

    res.json({ success: true, message: "Video uploaded successfully" });
  } catch (error) {
    console.error("Create video error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.updateVideo = async (req, res) => {
  try {
    const { title, duration, order, isActive } = req.body;
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ success: false, message: "Video not found" });
    }

    video.title = title || video.title;
    video.duration = duration || video.duration;
    video.order = order !== undefined ? order : video.order;
    video.isActive = isActive === "on";

    if (req.file) {
      await deleteFromCloudinary(video.videoPublicId, "video");
      const result = await uploadToCloudinary(req.file.buffer, "videos", "video");
      video.filename = result.secure_url;
      video.videoPublicId = result.public_id;
    }

    await video.save();
    res.json({ success: true, message: "Video updated successfully" });
  } catch (error) {
    console.error("Update video error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) {
      return res.status(404).json({ success: false, message: "Video not found" });
    }

    await deleteFromCloudinary(video.videoPublicId, "video");
    await video.deleteOne();

    res.json({ success: true, message: "Video deleted successfully" });
  } catch (error) {
    console.error("Delete video error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Users Management
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().populate("purchasedCourses", "title").sort({ createdAt: -1 });
    res.render("admin/users", { title: "User Management", users });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({ success: true, message: `User ${user.isActive ? "activated" : "deactivated"} successfully` });
  } catch (error) {
    console.error("Toggle user status error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// Orders Management
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email phone")
      .populate("course", "title price")
      .sort({ createdAt: -1 });
    res.render("admin/orders", { title: "Order Management", orders });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Payments (same as orders but different view)
exports.getPayments = async (req, res) => {
  try {
    const payments = await Order.find({ status: "success" })
      .populate("user", "name email")
      .populate("course", "title")
      .sort({ createdAt: -1 });
    res.render("admin/payments", { title: "Payment History", payments });
  } catch (error) {
    console.error("Get payments error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

// Settings
exports.getSettings = async (req, res) => {
  try {
    const settings = await Settings.findOne();
    res.render("admin/settings", { title: "Settings", settings });
  } catch (error) {
    console.error("Get settings error:", error);
    res.status(500).render("common/error", { title: "Error", message: "Server error" });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { appName, razorpayKeyId, razorpayKeySecret, supportEmail, supportPhone } = req.body;

    let settings = await Settings.findOne();
    if (!settings) {
      settings = new Settings();
    }

    settings.appName = appName || settings.appName;
    settings.razorpayKeyId = razorpayKeyId || settings.razorpayKeyId;
    settings.razorpayKeySecret = razorpayKeySecret || settings.razorpayKeySecret;
    settings.supportEmail = supportEmail || settings.supportEmail;
    settings.supportPhone = supportPhone || settings.supportPhone;

    await settings.save();
    res.json({ success: true, message: "Settings updated successfully" });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
