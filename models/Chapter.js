const mongoose = require("mongoose");

const chapterSchema =
  new mongoose.Schema(
    {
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
          "Chapter title is required",
        ],

        trim: true,

        maxlength: 200,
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
chapterSchema.index({
  course: 1,
  order: 1,
});

module.exports =
  mongoose.model(
    "Chapter",
    chapterSchema
  );