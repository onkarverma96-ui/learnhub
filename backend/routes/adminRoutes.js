import express from "express";
import {
  getDashboardStats,
  getRevenueAnalytics,
  getEnrollmentAnalytics,
  getAllStudents,
} from "../controllers/adminController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/stats", protect, authorize("admin"), getDashboardStats);
router.get(
  "/analytics/revenue",
  protect,
  authorize("admin"),
  getRevenueAnalytics
);
router.get(
  "/analytics/enrollments",
  protect,
  authorize("admin"),
  getEnrollmentAnalytics
);
router.get("/students", protect, authorize("admin"), getAllStudents);

export default router;
