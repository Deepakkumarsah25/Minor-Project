const Razorpay = require("razorpay");
const crypto = require("crypto");
const Course = require("../models/Course");
const Order = require("../models/Order");
const User = require("../models/User");
const Settings = require("../models/Settings");

// Create Razorpay order
exports.createOrder = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const settings = await Settings.findOne();
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const user = await User.findById(req.session.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyPurchased = user.purchasedCourses.some(
      (c) => c.toString() === courseId.toString()
    );

    if (alreadyPurchased) {
      return res.status(400).json({
        success: false,
        message: "Course already purchased",
      });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || settings?.razorpayKeyId,
      key_secret: process.env.RAZORPAY_KEY_SECRET || settings?.razorpayKeySecret,
    });

    const options = {
      amount: Math.round(Number(course.price) * 100),
      currency: "INR",
      receipt: `order_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    await Order.create({
      user: req.session.user._id,
      course: courseId,
      amount: course.price,
      razorpayOrderId: razorpayOrder.id,
      status: "pending",
    });

    res.json({
      success: true,
      order: {
        id: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
      },
      key: process.env.RAZORPAY_KEY_ID || settings?.razorpayKeyId,
      course: {
        name: course.title,
        description: course.description,
      },
      user: {
        name: req.session.user.name,
        email: req.session.user.email,
        phone: req.session.user.phone,
      },
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courseId,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !courseId
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing payment data",
      });
    }

    const settings = await Settings.findOne();

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.session.user._id,
      course: courseId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.status === "success") {
      return res.json({
        success: true,
        message: "Payment already verified",
        redirect: "/user/mycourses",
      });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET || settings?.razorpayKeySecret
      )
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await Order.findByIdAndUpdate(order._id, {
        status: "failed",
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
      });

      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    await Order.findByIdAndUpdate(order._id, {
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: "success",
    });

    const user = await User.findById(req.session.user._id);
    const alreadyPurchased = user.purchasedCourses.some(
      (c) => c.toString() === courseId.toString()
    );

    if (!alreadyPurchased) {
      await User.findByIdAndUpdate(req.session.user._id, {
        $addToSet: { purchasedCourses: courseId },
      });

      await Course.findByIdAndUpdate(courseId, {
        $inc: { totalStudents: 1 },
      });
    }

    res.json({
      success: true,
      message: "Payment successful",
      redirect: "/user/mycourses",
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};

// Free Buy (No Razorpay)
exports.freeBuy = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    const { courseId } = req.body;

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required",
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const user = await User.findById(req.session.user._id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyPurchased = user.purchasedCourses.some(
      (c) => c.toString() === courseId.toString()
    );

    if (alreadyPurchased) {
      return res.json({
        success: true,
        redirect: "/user/mycourses",
      });
    }

    await User.findByIdAndUpdate(req.session.user._id, {
      $addToSet: { purchasedCourses: courseId },
    });

    await Course.findByIdAndUpdate(courseId, {
      $inc: { totalStudents: 1 },
    });

    await Order.create({
      user: req.session.user._id,
      course: courseId,
      amount: 0,
      status: "success",
      razorpayOrderId: "FREE_" + Date.now(),
    });

    res.json({
      success: true,
      message: "Course unlocked",
      redirect: "/user/mycourses",
    });
  } catch (error) {
    console.error("Free buy error:", error);
    res.status(500).json({
      success: false,
      message: "Free purchase failed",
    });
  }
};