const mongoose = require("mongoose");

const orderSchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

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

      amount: {
        type: Number,

        required: true,

        min: 0,
      },

      razorpayOrderId: {
        type: String,

        required: true,

        unique: true,

        trim: true,
      },

      razorpayPaymentId: {
        type: String,

        trim: true,
      },

      razorpaySignature: {
        type: String,

        trim: true,
      },

      status: {
        type: String,

        enum: [
          "pending",
          "success",
          "failed",
        ],

        default: "pending",

        index: true,
      },
    },

    {
      timestamps: true,
    }
  );

// compound index
orderSchema.index({
  user: 1,
  course: 1,
});

module.exports =
  mongoose.model(
    "Order",
    orderSchema
  );