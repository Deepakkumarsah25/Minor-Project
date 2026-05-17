const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Ensure upload directories exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

// Banner upload configuration
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../public/uploads/banners")
    ensureDir(dir)
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, "banner-" + uniqueSuffix + path.extname(file.originalname))
  },
})

// Course thumbnail upload configuration
const courseStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../public/uploads/courses")
    ensureDir(dir)
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, "course-" + uniqueSuffix + path.extname(file.originalname))
  },
})

// Video upload configuration
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "../public/uploads/videos")
    ensureDir(dir)
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9)
    cb(null, "video-" + uniqueSuffix + path.extname(file.originalname))
  },
})

// File filter for images
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
  const mimetype = allowedTypes.test(file.mimetype)

  if (extname && mimetype) {
    return cb(null, true)
  }
  cb(new Error("Only image files are allowed!"))
}

// File filter for videos
const videoFilter = (req, file, cb) => {
  const allowedTypes = /mp4|webm|mov/
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())

  if (extname) {
    return cb(null, true)
  }
  cb(new Error("Only MP4, WebM, and MOV video files are allowed!"))
}

const uploadBanner = multer({
  storage: bannerStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
})

const uploadCourse = multer({
  storage: courseStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
})

const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: videoFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
})

module.exports = {
  uploadBanner,
  uploadCourse,
  uploadVideo,
}
