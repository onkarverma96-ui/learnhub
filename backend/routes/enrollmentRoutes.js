import express from "express";
import {
  enrollCourse,
  getMyCourses,
  updateProgress,
  getEnrollment,
} from "../controllers/enrollmentController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/", protect, enrollCourse);
router.get("/my-courses", protect, getMyCourses);
router.get("/:courseId", protect, getEnrollment);
router.put("/:courseId/progress", protect, updateProgress);

export default router;
