const mongoose = require("mongoose");

const videoSchema =
  new mongoose.Schema(
    {
      chapter: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Chapter",

        required: true,

        index: true,
      },

      course: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Course",

        required: true,

        index: true,
      },

      title: {
        type: String,

        required: [
          true,
          "Video title is required",
        ],

        trim: true,

        maxlength: 200,
      },

      // CLOUDINARY VIDEO URL
      filename: {
        type: String,

        required: [
          true,
          "Video filename is required",
        ],
      },

      // CLOUDINARY PUBLIC ID
      videoPublicId: {
        type: String,
      },

      duration: {
        type: String,

        default: "0:00",

        trim: true,
      },

      order: {
        type: Number,
        default: 0,
      },

      isActive: {
        type: Boolean,
        default: true,
      },
    },

    {
      timestamps: true,
    }
  );

// compound index
videoSchema.index({
  chapter: 1,
  order: 1,
});

module.exports =
  mongoose.model(
    "Video",
    videoSchema
  );