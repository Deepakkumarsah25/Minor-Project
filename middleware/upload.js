const multer = require("multer");
const path = require("path");

// memoryStorage use karna hai taaki file server me save na ho
const storage = multer.memoryStorage();

// Image filter
const imageFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error("Only image files are allowed!"));
};

// Video filter
const videoFilter = (req, file, cb) => {
  const allowedTypes = /mp4|webm|mov/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  if (extname) {
    return cb(null, true);
  }
  cb(new Error("Only MP4, WebM, and MOV video files are allowed!"));
};

const uploadBanner = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadCourse = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadVideo = multer({
  storage,
  fileFilter: videoFilter,
  limits: { fileSize: 500 * 1024 * 1024 },
});

module.exports = {
  uploadBanner,
  uploadCourse,
  uploadVideo,
};