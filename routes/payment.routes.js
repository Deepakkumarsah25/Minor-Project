const express = require("express")
const router = express.Router()
const paymentController = require("../controllers/payment.controller")
const { isAuthenticated } = require("../middleware/auth")

// Create Razorpay order
router.post("/create-order", isAuthenticated, paymentController.createOrder)

// Verify payment
router.post("/verify", isAuthenticated, paymentController.verifyPayment)
//free
router.post("/free-buy", isAuthenticated, paymentController.freeBuy);
module.exports = router

