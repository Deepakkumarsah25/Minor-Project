const Razorpay = require("razorpay")
const crypto = require("crypto")
const Course = require("../models/Course")
const Order = require("../models/Order")
const User = require("../models/User")
const Settings = require("../models/Settings")

// Create Razorpay order
exports.createOrder = async (req, res) => {
  try {
    const { courseId } = req.body
    const settings = await Settings.findOne()

    const course = await Course.findById(courseId)
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" })
    }

    // Check if already purchased
    const user = await User.findById(req.session.user._id)
    if (user.purchasedCourses.some((c) => c.toString() === courseId)) {
      return res.status(400).json({ success: false, message: "Course already purchased" })
    }

    // Initialize Razorpay
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID || settings?.razorpayKeyId,
      key_secret: process.env.RAZORPAY_KEY_SECRET || settings?.razorpayKeySecret,
    })

    // Create Razorpay order
    const options = {
      amount: course.price * 100, // Amount in paise
      currency: "INR",
      receipt: `order_${Date.now()}`,
    }

    const razorpayOrder = await razorpay.orders.create(options)

    // Save order to database
    const order = await Order.create({
      user: req.session.user._id,
      course: courseId,
      amount: course.price,
      razorpayOrderId: razorpayOrder.id,
      status: "pending",
    })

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
    })
  } catch (error) {
    console.error("Create order error:", error)
    res.status(500).json({ success: false, message: "Failed to create order" })
  }
}

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, courseId } = req.body
    const settings = await Settings.findOne()

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || settings?.razorpayKeySecret)
      .update(body.toString())
      .digest("hex")

    if (expectedSignature !== razorpay_signature) {
      // Update order status to failed
      await Order.findOneAndUpdate({ razorpayOrderId: razorpay_order_id }, { status: "failed" })
      return res.status(400).json({ success: false, message: "Payment verification failed" })
    }

    // Update order status
    await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "success",
      },
    )

    // Add course to user's purchased courses
    await User.findByIdAndUpdate(req.session.user._id, {
      $addToSet: { purchasedCourses: courseId },
    })

    // Increment course students count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { totalStudents: 1 },
    })

    res.json({ success: true, message: "Payment successful", redirect: "/user/mycourses" })
  } catch (error) {
    console.error("Verify payment error:", error)
    res.status(500).json({ success: false, message: "Payment verification failed" })
  }
}


//free
// Free Buy (No Razorpay)
exports.freeBuy = async (req, res) => {
  try {
    const { courseId } = req.body;

    // course check
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // user check
    const user = await User.findById(req.session.user._id);

    // already purchased
    if (user.purchasedCourses.some((c) => c.toString() === courseId)) {
      return res.json({
        success: true,
        redirect: "/user/mycourses",
      });
    }

    // ✅ add course to user
    await User.findByIdAndUpdate(req.session.user._id, {
      $addToSet: { purchasedCourses: courseId },
    });

    // ✅ increase student count
    await Course.findByIdAndUpdate(courseId, {
      $inc: { totalStudents: 1 },
    });

    // (optional) order entry create karo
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