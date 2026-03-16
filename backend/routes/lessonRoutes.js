import express from "express";
import {
  addLesson,
  getLessons,
  getLesson,
  updateLesson,
  deleteLesson,
} from "../controllers/lessonController.js";
import { protect, authorize } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = express.Router();

router.post(
  "/:courseId",
  protect,
  authorize("admin"),
  upload.single("video"),
  addLesson
);
router.get("/:courseId", protect, getLessons);
router.get("/single/:lessonId", protect, getLesson);
router.put(
  "/:lessonId",
  protect,
  authorize("admin"),
  upload.single("video"),
  updateLesson
);
router.delete("/:lessonId", protect, authorize("admin"), deleteLesson);

export default router;
