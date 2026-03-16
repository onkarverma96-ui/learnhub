import Lesson from "../models/Lesson.js";
import Course from "../models/Course.js";

// @desc    Add lesson to course (admin)
// @route   POST /api/lessons/:courseId
export const addLesson = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { title, description, duration, isFree, resources } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Get next order number
    const lastLesson = await Lesson.findOne({ courseId }).sort("-order");
    const order = lastLesson ? lastLesson.order + 1 : 1;

    let videoData = { url: "" };
    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { uploadToCloudinary } = await import(
          "../utils/uploadToCloudinary.js"
        );
        const result = await uploadToCloudinary(
          req.file.buffer,
          "videos",
          "video"
        );
        videoData = {
          public_id: result.public_id,
          url: result.secure_url,
        };
      } else {
        const base64 = req.file.buffer.toString("base64");
        videoData = {
          url: `data:${req.file.mimetype};base64,${base64}`,
        };
      }
    }

    const lesson = await Lesson.create({
      courseId,
      title,
      description,
      videoUrl: videoData,
      duration: Number(duration) || 0,
      order,
      isFree: isFree === "true" || isFree === true,
      resources: resources ? JSON.parse(resources) : [],
    });

    // Update course
    await Course.findByIdAndUpdate(courseId, {
      $push: { lessons: lesson._id },
      $inc: { totalLessons: 1 },
    });

    res.status(201).json({
      success: true,
      lesson,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get lessons for a course
// @route   GET /api/lessons/:courseId
export const getLessons = async (req, res, next) => {
  try {
    const lessons = await Lesson.find({ courseId: req.params.courseId }).sort(
      "order"
    );

    res.status(200).json({
      success: true,
      lessons,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single lesson
// @route   GET /api/lessons/single/:lessonId
export const getLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found",
      });
    }

    res.status(200).json({
      success: true,
      lesson,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update lesson (admin)
// @route   PUT /api/lessons/:lessonId
export const updateLesson = async (req, res, next) => {
  try {
    const { title, description, duration, isFree, order, resources } = req.body;
    const updateData = {};

    if (title) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (duration) updateData.duration = Number(duration);
    if (isFree !== undefined) updateData.isFree = isFree === "true" || isFree === true;
    if (order) updateData.order = Number(order);
    if (resources) updateData.resources = JSON.parse(resources);

    if (req.file) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { uploadToCloudinary, deleteFromCloudinary } = await import(
          "../utils/uploadToCloudinary.js"
        );
        const existingLesson = await Lesson.findById(req.params.lessonId);
        if (existingLesson?.videoUrl?.public_id) {
          await deleteFromCloudinary(existingLesson.videoUrl.public_id, "video");
        }
        const result = await uploadToCloudinary(
          req.file.buffer,
          "videos",
          "video"
        );
        updateData.videoUrl = {
          public_id: result.public_id,
          url: result.secure_url,
        };
      } else {
        const base64 = req.file.buffer.toString("base64");
        updateData.videoUrl = {
          url: `data:${req.file.mimetype};base64,${base64}`,
        };
      }
    }

    const lesson = await Lesson.findByIdAndUpdate(
      req.params.lessonId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found",
      });
    }

    res.status(200).json({
      success: true,
      lesson,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete lesson (admin)
// @route   DELETE /api/lessons/:lessonId
export const deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.lessonId);

    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: "Lesson not found",
      });
    }

    if (lesson.videoUrl?.public_id && process.env.CLOUDINARY_CLOUD_NAME) {
      const { deleteFromCloudinary } = await import(
        "../utils/uploadToCloudinary.js"
      );
      await deleteFromCloudinary(lesson.videoUrl.public_id, "video");
    }

    await Course.findByIdAndUpdate(lesson.courseId, {
      $pull: { lessons: lesson._id },
      $inc: { totalLessons: -1 },
    });

    await Lesson.findByIdAndDelete(req.params.lessonId);

    res.status(200).json({
      success: true,
      message: "Lesson deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
