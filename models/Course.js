const mongoose = require("mongoose")

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Course description is required"],
    },
    thumbnail: {
      type: String,
      default: "default-course.jpg",
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },
    mrp: {
      type: Number,
      required: [true, "MRP is required"],
      min: 0,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Programming", "Design", "Marketing", "Business", "Photography", "Music", "Other"],
    },
    instructor: {
      type: String,
      required: [true, "Instructor name is required"],
    },
    duration: {
      type: String,
      default: "0 hours",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    totalStudents: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
)

// Virtual for discount percentage
courseSchema.virtual("discount").get(function () {
  if (this.mrp > 0) {
    return Math.round(((this.mrp - this.price) / this.mrp) * 100)
  }
  return 0
})

courseSchema.set("toJSON", { virtuals: true })
courseSchema.set("toObject", { virtuals: true })

module.exports = mongoose.model("Course", courseSchema)
