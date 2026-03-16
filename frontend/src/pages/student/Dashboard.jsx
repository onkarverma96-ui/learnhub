import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyCourses } from "../../services/api";
import {
  HiOutlineBookOpen,
  HiOutlineAcademicCap,
  HiOutlineClipboardCheck,
  HiOutlineArrowRight,
} from "react-icons/hi";

const Dashboard = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const { data } = await getMyCourses();
      if (data.success) setEnrollments(data.enrollments);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const inProgress = enrollments.filter(
    (e) => e.progress?.percentage < 100
  );
  const completed = enrollments.filter(
    (e) => e.progress?.percentage >= 100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-500 mt-1">
          Track your learning progress and continue where you left off
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="bg-indigo-100 p-3 rounded-lg">
              <HiOutlineBookOpen className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {enrollments.length}
              </p>
              <p className="text-sm text-gray-500">Enrolled Courses</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-lg">
              <HiOutlineAcademicCap className="h-6 w-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {inProgress.length}
              </p>
              <p className="text-sm text-gray-500">In Progress</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <HiOutlineClipboardCheck className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {completed.length}
              </p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
          </div>
        </div>
      </div>

      {/* In Progress Courses */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Continue Learning</h2>
          <Link
            to="/my-courses"
            className="text-indigo-600 text-sm font-medium flex items-center gap-1 hover:text-indigo-700"
          >
            View All <HiOutlineArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-100 p-4 animate-pulse"
              >
                <div className="flex gap-4">
                  <div className="h-20 w-28 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-2 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : inProgress.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {inProgress.slice(0, 4).map((enrollment) => (
              <Link
                key={enrollment._id}
                to={`/learn/${enrollment.courseId?._id}`}
                className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-shadow group"
              >
                <div className="flex gap-4">
                  <div className="h-20 w-28 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg overflow-hidden flex-shrink-0">
                    {enrollment.courseId?.thumbnail?.url ? (
                      <img
                        src={enrollment.courseId.thumbnail.url}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <HiOutlineBookOpen className="h-8 w-8 text-indigo-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate group-hover:text-indigo-600">
                      {enrollment.courseId?.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {enrollment.courseId?.instructor?.name}
                    </p>
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{enrollment.progress?.percentage || 0}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-indigo-600 h-1.5 rounded-full transition-all"
                          style={{
                            width: `${enrollment.progress?.percentage || 0}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <HiOutlineBookOpen className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No courses in progress</p>
            <Link
              to="/courses"
              className="text-indigo-600 text-sm font-medium mt-2 inline-block"
            >
              Browse Courses
            </Link>
          </div>
        )}
      </div>

      {/* Completed */}
      {completed.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Completed Courses
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completed.map((enrollment) => (
              <div
                key={enrollment._id}
                className="bg-white rounded-xl border border-gray-100 p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-24 bg-green-50 rounded-lg flex items-center justify-center">
                    <HiOutlineClipboardCheck className="h-8 w-8 text-green-500" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      {enrollment.courseId?.title}
                    </h3>
                    <p className="text-sm text-green-600 font-medium">
                      Completed
                    </p>
                  </div>
                  {enrollment.certificateIssued && (
                    <Link
                      to={`/certificate/${enrollment.courseId?._id}`}
                      className="text-indigo-600 text-sm font-medium hover:text-indigo-700"
                    >
                      View Certificate
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
