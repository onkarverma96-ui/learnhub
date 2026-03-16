import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyCourses } from "../../services/api";
import { HiOutlineBookOpen, HiOutlinePlay } from "react-icons/hi";
import { formatDate } from "../../utils/formatCurrency";

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await getMyCourses();
        if (data.success) setEnrollments(data.enrollments);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const filtered = enrollments.filter((e) => {
    if (filter === "completed") return e.progress?.percentage >= 100;
    if (filter === "in-progress") return e.progress?.percentage < 100;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-500 mt-1">
            {enrollments.length} courses enrolled
          </p>
        </div>
        <div className="flex gap-2">
          {["all", "in-progress", "completed"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                filter === f
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-50"
              }`}
            >
              {f.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-100 p-6 animate-pulse"
            >
              <div className="flex gap-6">
                <div className="h-28 w-40 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-2 bg-gray-200 rounded w-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-4">
          {filtered.map((enrollment) => (
            <div
              key={enrollment._id}
              className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-sm transition-shadow"
            >
              <div className="flex flex-col md:flex-row gap-6">
                <div className="h-28 w-full md:w-40 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg overflow-hidden flex-shrink-0">
                  {enrollment.courseId?.thumbnail?.url ? (
                    <img
                      src={enrollment.courseId.thumbnail.url}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <HiOutlineBookOpen className="h-10 w-10 text-indigo-300" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {enrollment.courseId?.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {enrollment.courseId?.instructor?.name} &bull;{" "}
                    {enrollment.courseId?.category}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Enrolled on {formatDate(enrollment.enrolledAt)}
                  </p>

                  <div className="mt-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-500">
                        {enrollment.progress?.percentage || 0}% complete
                      </span>
                      <span className="text-gray-400">
                        {enrollment.progress?.completedLessons?.length || 0}{" "}
                        lessons done
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          enrollment.progress?.percentage >= 100
                            ? "bg-green-500"
                            : "bg-indigo-600"
                        }`}
                        style={{
                          width: `${enrollment.progress?.percentage || 0}%`,
                        }}
                      ></div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-3">
                    <Link
                      to={`/learn/${enrollment.courseId?._id}`}
                      className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-1"
                    >
                      <HiOutlinePlay className="h-4 w-4" />
                      {enrollment.progress?.percentage >= 100
                        ? "Review"
                        : "Continue"}
                    </Link>
                    {enrollment.certificateIssued && (
                      <Link
                        to={`/certificate/${enrollment.courseId?._id}`}
                        className="border border-indigo-600 text-indigo-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-50"
                      >
                        Certificate
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <HiOutlineBookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No courses found</p>
          <Link
            to="/courses"
            className="text-indigo-600 font-medium mt-2 inline-block"
          >
            Browse Courses
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyCourses;
