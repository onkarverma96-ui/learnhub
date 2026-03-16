import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboardStats } from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";
import {
  HiOutlineUsers,
  HiOutlineBookOpen,
  HiOutlineAcademicCap,
  HiOutlineCurrencyRupee,
  HiOutlinePlus,
  HiOutlineChartBar,
} from "react-icons/hi";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [topCourses, setTopCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getDashboardStats();
        if (data.success) {
          setStats(data.stats);
          setRecentEnrollments(data.recentEnrollments);
          setTopCourses(data.topCourses);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of your platform</p>
        </div>
        <Link
          to="/admin/courses/create"
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
        >
          <HiOutlinePlus className="h-5 w-5" />
          New Course
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          {
            icon: HiOutlineUsers,
            label: "Total Students",
            value: stats?.totalStudents || 0,
            color: "bg-blue-100 text-blue-600",
          },
          {
            icon: HiOutlineBookOpen,
            label: "Total Courses",
            value: stats?.totalCourses || 0,
            color: "bg-purple-100 text-purple-600",
          },
          {
            icon: HiOutlineAcademicCap,
            label: "Enrollments",
            value: stats?.totalEnrollments || 0,
            color: "bg-amber-100 text-amber-600",
          },
          {
            icon: HiOutlineCurrencyRupee,
            label: "Total Revenue",
            value: formatCurrency(stats?.totalRevenue || 0),
            color: "bg-green-100 text-green-600",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white rounded-xl border border-gray-100 p-6"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { to: "/admin/courses", label: "Manage Courses", icon: HiOutlineBookOpen },
          { to: "/admin/students", label: "Students", icon: HiOutlineUsers },
          { to: "/admin/revenue", label: "Revenue", icon: HiOutlineCurrencyRupee },
          { to: "/admin/analytics", label: "Analytics", icon: HiOutlineChartBar },
        ].map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 hover:shadow-md transition-shadow"
          >
            <link.icon className="h-5 w-5 text-indigo-600" />
            <span className="font-medium text-gray-700 text-sm">
              {link.label}
            </span>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Enrollments */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">
              Recent Enrollments
            </h2>
          </div>
          <div className="divide-y divide-gray-100">
            {recentEnrollments.length > 0 ? (
              recentEnrollments.slice(0, 5).map((enrollment) => (
                <div
                  key={enrollment._id}
                  className="px-5 py-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-bold">
                      {enrollment.userId?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {enrollment.userId?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {enrollment.courseId?.title}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {formatDate(enrollment.enrolledAt)}
                  </span>
                </div>
              ))
            ) : (
              <p className="p-5 text-gray-500 text-sm text-center">
                No enrollments yet
              </p>
            )}
          </div>
        </div>

        {/* Top Courses */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Top Courses</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {topCourses.length > 0 ? (
              topCourses.map((course, i) => (
                <div
                  key={course._id}
                  className="px-5 py-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-gray-400 w-6">
                      #{i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {course.title}
                      </p>
                      <p className="text-xs text-gray-500">
                        {course.category}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">
                      {course.studentCount} students
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatCurrency(course.price)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="p-5 text-gray-500 text-sm text-center">
                No courses yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
