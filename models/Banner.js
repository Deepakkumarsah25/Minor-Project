const mongoose = require("mongoose");

const bannerSchema =
  new mongoose.Schema(
    {
      title: {
        type: String,
        trim: true,
        maxlength: 200,
      },

      image: {
        type: String,
        required: [
          true,
          "Banner image is required",
        ],
      },

      // CLOUDINARY PUBLIC ID
      imagePublicId: {
        type: String,
      },

      link: {
        type: String,
        default: "#",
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

module.exports =
  mongoose.model(
    "Banner",
    bannerSchema
  );