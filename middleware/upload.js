const multer = require("multer");
const path = require("path");

// =========================
// MEMORY STORAGE
// =========================

const storage = multer.memoryStorage();

// =========================
// IMAGE FILTER
// =========================

const imageFilter = (req, file, cb) => {

  const allowedTypes =
    /jpeg|jpg|png|gif|webp/;

  const extname =
    allowedTypes.test(
      path.extname(file.originalname)
        .toLowerCase()
    );

  const mimetype =
    file.mimetype.startsWith("image");

  if (extname && mimetype) {

    return cb(null, true);

  }

  cb(
    new Error(
      "Only image files are allowed!"
    )
  );

};

// =========================
// VIDEO FILTER
// =========================

const videoFilter = (req, file, cb) => {

  const allowedTypes =
    /mp4|webm|mov/;

  const extname =
    allowedTypes.test(
      path.extname(file.originalname)
        .toLowerCase()
    );

  const mimetype =
    file.mimetype.startsWith("video");

  if (extname && mimetype) {

    return cb(null, true);

  }

  cb(
    new Error(
      "Only MP4, WebM, and MOV video files are allowed!"
    )
  );

};

// =========================
// BANNER FILTER
// IMAGE + VIDEO BOTH
// =========================

const bannerFilter = (req, file, cb) => {

  const imageTypes =
    /jpeg|jpg|png|gif|webp/;

  const videoTypes =
    /mp4|webm|mov/;

  const ext =
    path.extname(file.originalname)
      .toLowerCase();

  const isImage =
    imageTypes.test(ext) &&
    file.mimetype.startsWith("image");

  const isVideo =
    videoTypes.test(ext) &&
    file.mimetype.startsWith("video");

  if (isImage || isVideo) {

    return cb(null, true);

  }

  cb(
    new Error(
      "Only image and video files are allowed!"
    )
  );

};

// =========================
// BANNER UPLOAD
// IMAGE + VIDEO
// =========================

const uploadBanner = multer({

  storage,

  fileFilter: bannerFilter,

  limits: {
    fileSize: 100 * 1024 * 1024
  },

});

// =========================
// COURSE IMAGE UPLOAD
// =========================

const uploadCourse = multer({

  storage,

  fileFilter: imageFilter,

  limits: {
    fileSize: 5 * 1024 * 1024
  },

});

// =========================
// VIDEO UPLOAD
// =========================

const uploadVideo = multer({

  storage,

  fileFilter: videoFilter,

  limits: {
    fileSize: 500 * 1024 * 1024
  },

});

// =========================
// EXPORTS
// =========================

module.exports = {
  uploadBanner,
  uploadCourse,
  uploadVideo,
};