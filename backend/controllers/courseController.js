import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";

// @desc    Get all courses
// @route   GET /api/courses
export const getCourses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      search,
      sort = "-createdAt",
      minPrice,
      maxPrice,
    } = req.query;

    const query = { isPublished: true };

    if (category) query.category = category;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Text search
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    const total = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate("instructor", "name avatar")
      .sort(sort)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      courses,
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

// @desc    Get single course
// @route   GET /api/courses/:id
export const getCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name avatar bio")
      .populate("lessons");

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create course (admin)
// @route   POST /api/courses
export const createCourse = async (req, res, next) => {
  try {
    const { title, description, price, category } = req.body;

    let thumbnailData = { url: "" };
    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { uploadToCloudinary } = await import(
          "../utils/uploadToCloudinary.js"
        );
        const result = await uploadToCloudinary(req.file.buffer, "thumbnails");
        thumbnailData = {
          public_id: result.public_id,
          url: result.secure_url,
        };
      } else {
        const base64 = req.file.buffer.toString("base64");
        thumbnailData = {
          url: `data:${req.file.mimetype};base64,${base64}`,
        };
      }
    }

    const course = await Course.create({
      title,
      description,
      price: Number(price),
      category,
      instructor: req.user._id,
      thumbnail: thumbnailData,
    });

    await course.populate("instructor", "name avatar");

    res.status(201).json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update course (admin)
// @route   PUT /api/courses/:id
export const updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    const updateData = { ...req.body };
    if (updateData.price) updateData.price = Number(updateData.price);

    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { uploadToCloudinary, deleteFromCloudinary } = await import(
          "../utils/uploadToCloudinary.js"
        );
        if (course.thumbnail?.public_id) {
          await deleteFromCloudinary(course.thumbnail.public_id);
        }
        const result = await uploadToCloudinary(req.file.buffer, "thumbnails");
        updateData.thumbnail = {
          public_id: result.public_id,
          url: result.secure_url,
        };
      } else {
        const base64 = req.file.buffer.toString("base64");
        updateData.thumbnail = {
          url: `data:${req.file.mimetype};base64,${base64}`,
        };
      }
    }

    course = await Course.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).populate("instructor", "name avatar");

    res.status(200).json({
      success: true,
      course,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete course (admin)
// @route   DELETE /api/courses/:id
export const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (course.thumbnail?.public_id && process.env.CLOUDINARY_CLOUD_NAME) {
      const { deleteFromCloudinary } = await import(
        "../utils/uploadToCloudinary.js"
      );
      await deleteFromCloudinary(course.thumbnail.public_id);
    }

    await Course.findByIdAndDelete(req.params.id);
    await Enrollment.deleteMany({ courseId: req.params.id });

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get enrolled students for a course (admin)
// @route   GET /api/courses/:id/students
export const getEnrolledStudents = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ courseId: req.params.id })
      .populate("userId", "name email avatar")
      .sort("-enrolledAt");

    res.status(200).json({
      success: true,
      count: enrollments.length,
      students: enrollments,
    });
  } catch (error) {
    next(error);
  }
};
