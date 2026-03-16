import express from "express";
import {
  getCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  getEnrolledStudents,
} from "../controllers/courseController.js";
import { protect, authorize } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.get("/", getCourses);
router.get("/:id", getCourse);
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("thumbnail"),
  createCourse
);
router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("thumbnail"),
  updateCourse
);
router.delete("/:id", protect, authorize("admin"), deleteCourse);
router.get("/:id/students", protect, authorize("admin"), getEnrolledStudents);

export default router;
