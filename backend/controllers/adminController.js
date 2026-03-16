import User from "../models/User.js";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, totalCourses, totalEnrollments, revenueResult] =
      await Promise.all([
        User.countDocuments({ role: "student" }),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        Payment.aggregate([
          { $match: { status: "paid" } },
          { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
        ]),
      ]);

    const totalRevenue =
      revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

    // Recent enrollments
    const recentEnrollments = await Enrollment.find()
      .populate("userId", "name email avatar")
      .populate("courseId", "title price")
      .sort("-enrolledAt")
      .limit(10);

    // Top courses by enrollment
    const topCourses = await Course.find()
      .sort("-students")
      .limit(5)
      .select("title students price thumbnail category");

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalCourses,
        totalEnrollments,
        totalRevenue,
      },
      recentEnrollments,
      topCourses: topCourses.map((c) => ({
        ...c.toObject(),
        studentCount: c.students.length,
      })),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue analytics
// @route   GET /api/admin/analytics/revenue
export const getRevenueAnalytics = async (req, res, next) => {
  try {
    const { period = "monthly", year } = req.query;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    let groupFormat;
    if (period === "daily") {
      groupFormat = { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } };
    } else if (period === "weekly") {
      groupFormat = { $isoWeek: "$createdAt" };
    } else {
      groupFormat = { $month: "$createdAt" };
    }

    const revenue = await Payment.aggregate([
      {
        $match: {
          status: "paid",
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31T23:59:59`),
          },
        },
      },
      {
        $group: {
          _id: groupFormat,
          revenue: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Revenue by category
    const revenueByCategory = await Payment.aggregate([
      { $match: { status: "paid" } },
      {
        $lookup: {
          from: "courses",
          localField: "courseId",
          foreignField: "_id",
          as: "course",
        },
      },
      { $unwind: "$course" },
      {
        $group: {
          _id: "$course.category",
          revenue: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    res.status(200).json({
      success: true,
      revenue,
      revenueByCategory,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrollment analytics
// @route   GET /api/admin/analytics/enrollments
export const getEnrollmentAnalytics = async (req, res, next) => {
  try {
    const { year } = req.query;
    const currentYear = year ? Number(year) : new Date().getFullYear();

    const enrollments = await Enrollment.aggregate([
      {
        $match: {
          enrolledAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lte: new Date(`${currentYear}-12-31T23:59:59`),
          },
        },
      },
      {
        $group: {
          _id: { $month: "$enrolledAt" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      enrollments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (admin)
// @route   GET /api/admin/students
export const getAllStudents = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = { role: "student" };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const total = await User.countDocuments(query);
    const students = await User.find(query)
      .select("-password")
      .sort("-createdAt")
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    // Get enrollment counts
    const studentsWithCounts = await Promise.all(
      students.map(async (student) => {
        const enrollmentCount = await Enrollment.countDocuments({
          userId: student._id,
        });
        return {
          ...student.toObject(),
          enrollmentCount,
        };
      })
    );

    res.status(200).json({
      success: true,
      students: studentsWithCounts,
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
