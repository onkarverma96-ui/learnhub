import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Auth
export const registerUser = (data) => API.post("/auth/register", data);
export const loginUser = (data) => API.post("/auth/login", data);
export const logoutUser = () => API.post("/auth/logout");
export const getMe = () => API.get("/auth/me");
export const updateProfile = (data) => API.put("/auth/profile", data);
export const updateAvatar = (formData) =>
  API.put("/auth/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Courses
export const getCourses = (params) => API.get("/courses", { params });
export const getCourse = (id) => API.get(`/courses/${id}`);
export const createCourse = (formData) =>
  API.post("/courses", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const updateCourse = (id, formData) =>
  API.put(`/courses/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteCourse = (id) => API.delete(`/courses/${id}`);
export const getEnrolledStudents = (id) => API.get(`/courses/${id}/students`);

// Enrollment
export const enrollCourse = (data) => API.post("/enroll", data);
export const getMyCourses = () => API.get("/enroll/my-courses");
export const getEnrollment = (courseId) => API.get(`/enroll/${courseId}`);
export const updateProgress = (courseId, data) =>
  API.put(`/enroll/${courseId}/progress`, data);

// Payments
export const createOrder = (data) => API.post("/payment/create-order", data);
export const verifyPayment = (data) => API.post("/payment/verify", data);
export const getPaymentHistory = () => API.get("/payment/history");
export const getAllPayments = (params) =>
  API.get("/payment/all", { params });

// Lessons
export const addLesson = (courseId, formData) =>
  API.post(`/lessons/${courseId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getLessons = (courseId) => API.get(`/lessons/${courseId}`);
export const getLesson = (lessonId) => API.get(`/lessons/single/${lessonId}`);
export const updateLesson = (lessonId, formData) =>
  API.put(`/lessons/${lessonId}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteLesson = (lessonId) => API.delete(`/lessons/${lessonId}`);

// Reviews
export const addReview = (courseId, data) =>
  API.post(`/reviews/${courseId}`, data);
export const getReviews = (courseId, params) =>
  API.get(`/reviews/${courseId}`, { params });
export const updateReview = (reviewId, data) =>
  API.put(`/reviews/${reviewId}`, data);
export const deleteReview = (reviewId) => API.delete(`/reviews/${reviewId}`);

// Coupons
export const createCoupon = (data) => API.post("/coupons", data);
export const getCoupons = () => API.get("/coupons");
export const updateCouponApi = (id, data) => API.put(`/coupons/${id}`, data);
export const deleteCoupon = (id) => API.delete(`/coupons/${id}`);
export const validateCoupon = (data) => API.post("/coupons/validate", data);

// Admin
export const getDashboardStats = () => API.get("/admin/stats");
export const getRevenueAnalytics = (params) =>
  API.get("/admin/analytics/revenue", { params });
export const getEnrollmentAnalytics = (params) =>
  API.get("/admin/analytics/enrollments", { params });
export const getAllStudents = (params) =>
  API.get("/admin/students", { params });

export default API;
