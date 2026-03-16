import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getCourse,
  getLessons,
  getEnrollment,
  updateProgress,
} from "../../services/api";
import VideoPlayer from "../../components/VideoPlayer";
import toast from "react-hot-toast";
import {
  HiOutlineCheckCircle,
  HiOutlinePlay,
  HiOutlineChevronLeft,
  HiOutlineClock,
  HiOutlineLockClosed,
} from "react-icons/hi";

const LessonPlayer = () => {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const fetchData = async () => {
    try {
      const [courseRes, lessonsRes, enrollRes] = await Promise.all([
        getCourse(courseId),
        getLessons(courseId),
        getEnrollment(courseId),
      ]);

      setCourse(courseRes.data.course);
      setLessons(lessonsRes.data.lessons);
      setEnrollment(enrollRes.data.enrollment);

      if (lessonsRes.data.lessons.length > 0) {
        // Find first incomplete lesson or first lesson
        const completedIds =
          enrollRes.data.enrollment?.progress?.completedLessons?.map((l) =>
            typeof l === "string" ? l : l._id
          ) || [];
        const nextLesson = lessonsRes.data.lessons.find(
          (l) => !completedIds.includes(l._id)
        );
        setCurrentLesson(nextLesson || lessonsRes.data.lessons[0]);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const isCompleted = (lessonId) => {
    const completedIds =
      enrollment?.progress?.completedLessons?.map((l) =>
        typeof l === "string" ? l : l._id
      ) || [];
    return completedIds.includes(lessonId);
  };

  const handleMarkComplete = async () => {
    if (!currentLesson) return;
    try {
      const { data } = await updateProgress(courseId, {
        lessonId: currentLesson._id,
      });
      if (data.success) {
        setEnrollment(data.enrollment);
        toast.success("Lesson marked as complete!");

        // Auto-advance to next lesson
        const currentIndex = lessons.findIndex(
          (l) => l._id === currentLesson._id
        );
        if (currentIndex < lessons.length - 1) {
          setCurrentLesson(lessons[currentIndex + 1]);
        }

        if (data.enrollment.progress?.percentage >= 100) {
          toast.success("Congratulations! You completed the course!", {
            duration: 5000,
            icon: "🎉",
          });
        }
      }
    } catch {
      toast.error("Failed to update progress");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-80" : "w-0"
        } bg-white border-r border-gray-200 overflow-y-auto overflow-x-hidden transition-all flex-shrink-0`}
      >
        <div className="p-4 border-b border-gray-200">
          <Link
            to={`/courses/${courseId}`}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-2"
          >
            <HiOutlineChevronLeft className="h-4 w-4" />
            Back to Course
          </Link>
          <h2 className="font-semibold text-gray-900 line-clamp-2">
            {course?.title}
          </h2>
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
              <span>Progress</span>
              <span>{enrollment?.progress?.percentage || 0}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-indigo-600 h-1.5 rounded-full"
                style={{
                  width: `${enrollment?.progress?.percentage || 0}%`,
                }}
              ></div>
            </div>
          </div>
        </div>

        <div className="py-2">
          {lessons.map((lesson, index) => (
            <button
              key={lesson._id}
              onClick={() => setCurrentLesson(lesson)}
              className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                currentLesson?._id === lesson._id ? "bg-indigo-50" : ""
              }`}
            >
              <span className="flex-shrink-0">
                {isCompleted(lesson._id) ? (
                  <HiOutlineCheckCircle className="h-5 w-5 text-green-500" />
                ) : currentLesson?._id === lesson._id ? (
                  <HiOutlinePlay className="h-5 w-5 text-indigo-600" />
                ) : (
                  <span className="h-5 w-5 rounded-full border-2 border-gray-300 flex items-center justify-center text-xs text-gray-400">
                    {index + 1}
                  </span>
                )}
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-medium truncate ${
                    currentLesson?._id === lesson._id
                      ? "text-indigo-600"
                      : "text-gray-700"
                  }`}
                >
                  {lesson.title}
                </p>
                {lesson.duration > 0 && (
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <HiOutlineClock className="h-3 w-3" />
                    {lesson.duration} min
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="mb-4 text-sm text-gray-500 hover:text-gray-700 md:hidden"
          >
            {sidebarOpen ? "Hide" : "Show"} lessons
          </button>

          {currentLesson ? (
            <>
              <VideoPlayer
                url={currentLesson.videoUrl?.url}
                title={currentLesson.title}
              />

              <div className="mt-6">
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {currentLesson.title}
                  </h1>
                  {!isCompleted(currentLesson._id) && (
                    <button
                      onClick={handleMarkComplete}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 flex items-center gap-1"
                    >
                      <HiOutlineCheckCircle className="h-5 w-5" />
                      Mark Complete
                    </button>
                  )}
                </div>
                {currentLesson.description && (
                  <p className="text-gray-600 mt-3 leading-relaxed">
                    {currentLesson.description}
                  </p>
                )}

                {/* Resources */}
                {currentLesson.resources?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-900 mb-2">
                      Resources
                    </h3>
                    <div className="space-y-2">
                      {currentLesson.resources.map((resource, i) => (
                        <a
                          key={i}
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block bg-white p-3 rounded-lg border border-gray-200 text-indigo-600 text-sm hover:bg-indigo-50"
                        >
                          {resource.title || resource.url}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-20">
              <HiOutlineLockClosed className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                No lessons available for this course
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LessonPlayer;
