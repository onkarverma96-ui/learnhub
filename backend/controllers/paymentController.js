import crypto from "crypto";
import razorpayInstance from "../config/razorpay.js";
import Payment from "../models/Payment.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import Coupon from "../models/Coupon.js";
import { sendEnrollmentEmail } from "../utils/sendEmail.js";

// @desc    Create Razorpay order
// @route   POST /api/payment/create-order
export const createOrder = async (req, res, next) => {
  try {
    const { courseId, couponCode } = req.body;
    const userId = req.user._id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Check if already enrolled
    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Already enrolled in this course",
      });
    }

    let amount = course.price;
    let discount = 0;
    let appliedCoupon = null;

    // Apply coupon if provided
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        validFrom: { $lte: new Date() },
        validUntil: { $gte: new Date() },
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: "Invalid or expired coupon",
        });
      }

      if (coupon.maxUsage && coupon.usedCount >= coupon.maxUsage) {
        return res.status(400).json({
          success: false,
          message: "Coupon usage limit reached",
        });
      }

      if (amount < coupon.minPurchase) {
        return res.status(400).json({
          success: false,
          message: `Minimum purchase amount is ₹${coupon.minPurchase}`,
        });
      }

      if (
        coupon.applicableCourses.length > 0 &&
        !coupon.applicableCourses.includes(courseId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Coupon not applicable for this course",
        });
      }

      if (coupon.discountType === "percentage") {
        discount = Math.round((amount * coupon.discountValue) / 100);
        if (coupon.maxDiscount) {
          discount = Math.min(discount, coupon.maxDiscount);
        }
      } else {
        discount = coupon.discountValue;
      }

      amount = Math.max(amount - discount, 0);
      appliedCoupon = couponCode.toUpperCase();
    }

    // Handle free courses or 100% discount
    if (amount === 0) {
      const payment = await Payment.create({
        userId,
        courseId,
        razorpayOrderId: `free_${Date.now()}`,
        amount: 0,
        status: "paid",
        couponCode: appliedCoupon,
        discount,
      });

      // Create enrollment directly
      await Enrollment.create({ userId, courseId, paymentId: payment._id });
      await Course.findByIdAndUpdate(courseId, {
        $addToSet: { students: userId },
      });
      await User.findByIdAndUpdate(userId, {
        $addToSet: { enrolledCourses: courseId },
      });

      if (appliedCoupon) {
        await Coupon.findOneAndUpdate(
          { code: appliedCoupon },
          { $inc: { usedCount: 1 } }
        );
      }

      // Send enrollment email
      const user = await User.findById(userId);
      await sendEnrollmentEmail(user, course);

      return res.status(200).json({
        success: true,
        free: true,
        message: "Enrolled successfully (free)",
      });
    }

    const options = {
      amount: amount * 100, // Razorpay expects paise
      currency: "INR",
      receipt: `receipt_${courseId}_${Date.now()}`,
    };

    const order = await razorpayInstance.orders.create(options);

    const payment = await Payment.create({
      userId,
      courseId,
      razorpayOrderId: order.id,
      amount,
      status: "created",
      couponCode: appliedCoupon,
      discount,
    });

    res.status(200).json({
      success: true,
      order,
      payment: payment._id,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify payment
// @route   POST /api/payment/verify
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    // Update payment
    const payment = await Payment.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "paid",
      },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      userId: payment.userId,
      courseId: payment.courseId,
      paymentId: payment._id,
    });

    // Update course and user
    await Course.findByIdAndUpdate(payment.courseId, {
      $addToSet: { students: payment.userId },
    });
    await User.findByIdAndUpdate(payment.userId, {
      $addToSet: { enrolledCourses: payment.courseId },
    });

    // Update coupon usage
    if (payment.couponCode) {
      await Coupon.findOneAndUpdate(
        { code: payment.couponCode },
        { $inc: { usedCount: 1 } }
      );
    }

    // Send enrollment email
    const user = await User.findById(payment.userId);
    const course = await Course.findById(payment.courseId);
    await sendEnrollmentEmail(user, course);

    res.status(200).json({
      success: true,
      message: "Payment verified and enrollment created",
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get payment history
// @route   GET /api/payment/history
export const getPaymentHistory = async (req, res, next) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .populate("courseId", "title thumbnail price")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all payments (admin)
// @route   GET /api/payment/all
export const getAllPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const query = {};
    if (status) query.status = status;

    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query)
      .populate("userId", "name email")
      .populate("courseId", "title price")
      .sort("-createdAt")
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      payments,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};
