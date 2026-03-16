import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";

// @desc    Enroll in a course (after payment)
// @route   POST /api/enroll
export const enrollCourse = async (req, res, next) => {
  try {
    const { courseId, paymentId } = req.body;
    const userId = req.user._id;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Already enrolled in this course",
      });
    }

    const enrollment = await Enrollment.create({
      userId,
      courseId,
      paymentId,
    });

    // Add student to course
    await Course.findByIdAndUpdate(courseId, {
      $addToSet: { students: userId },
    });

    // Add course to user's enrolled courses
    await User.findByIdAndUpdate(userId, {
      $addToSet: { enrolledCourses: courseId },
    });

    res.status(201).json({
      success: true,
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my courses
// @route   GET /api/my-courses
export const getMyCourses = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ userId: req.user._id })
      .populate({
        path: "courseId",
        populate: {
          path: "instructor",
          select: "name avatar",
        },
      })
      .sort("-enrolledAt");

    res.status(200).json({
      success: true,
      enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lesson progress
// @route   PUT /api/enroll/:courseId/progress
export const updateProgress = async (req, res, next) => {
  try {
    const { lessonId } = req.body;
    const { courseId } = req.params;
    const userId = req.user._id;

    const enrollment = await Enrollment.findOne({ userId, courseId });
    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    // Add lesson to completed if not already there
    if (!enrollment.progress.completedLessons.includes(lessonId)) {
      enrollment.progress.completedLessons.push(lessonId);
    }

    // Calculate percentage
    const course = await Course.findById(courseId);
    const totalLessons = course.lessons.length || 1;
    enrollment.progress.percentage = Math.round(
      (enrollment.progress.completedLessons.length / totalLessons) * 100
    );

    // Issue certificate if course completed
    if (enrollment.progress.percentage >= 100 && !enrollment.certificateIssued) {
      enrollment.certificateIssued = true;
      enrollment.certificateIssuedAt = new Date();

      // Send certificate email
      try {
        const user = await User.findById(userId);
        const { sendCertificateEmail } = await import("../utils/sendEmail.js");
        await sendCertificateEmail(user, course);
      } catch (emailErr) {
        console.error("Certificate email failed:", emailErr.message);
      }
    }

    await enrollment.save();

    res.status(200).json({
      success: true,
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrollment details
// @route   GET /api/enroll/:courseId
export const getEnrollment = async (req, res, next) => {
  try {
    const enrollment = await Enrollment.findOne({
      userId: req.user._id,
      courseId: req.params.courseId,
    }).populate("progress.completedLessons");

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    res.status(200).json({
      success: true,
      enrollment,
    });
  } catch (error) {
    next(error);
  }
};
