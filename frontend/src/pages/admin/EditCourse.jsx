import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getCourse,
  updateCourse,
  getLessons,
  addLesson,
  deleteLesson as deleteLessonApi,
} from "../../services/api";
import toast from "react-hot-toast";
import {
  HiOutlineArrowLeft,
  HiOutlinePhotograph,
  HiOutlinePlus,
  HiOutlineTrash,
  HiOutlinePlay,
} from "react-icons/hi";

const CATEGORIES = [
  "Web Development",
  "Mobile Development",
  "Data Science",
  "Machine Learning",
  "DevOps",
  "Design",
  "Business",
  "Marketing",
  "Photography",
  "Music",
  "Other",
];

const EditCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
  });
  const [thumbnail, setThumbnail] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lessons, setLessons] = useState([]);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [lessonData, setLessonData] = useState({
    title: "",
    description: "",
    duration: "",
    isFree: false,
  });
  const [lessonVideo, setLessonVideo] = useState(null);
  const [addingLesson, setAddingLesson] = useState(false);

  const fetchCourse = async () => {
    try {
      const { data } = await getCourse(id);
      if (data.success) {
        const c = data.course;
        setFormData({
          title: c.title,
          description: c.description,
          price: c.price.toString(),
          category: c.category,
        });
        if (c.thumbnail?.url) setPreview(c.thumbnail.url);
      }
    } catch {
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  const fetchLessons = async () => {
    try {
      const { data } = await getLessons(id);
      if (data.success) setLessons(data.lessons);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchCourse();
    fetchLessons();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnail(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("description", formData.description);
      data.append("price", formData.price);
      data.append("category", formData.category);
      if (thumbnail) data.append("thumbnail", thumbnail);

      const response = await updateCourse(id, data);
      if (response.data.success) {
        toast.success("Course updated successfully!");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update course");
    } finally {
      setSaving(false);
    }
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    setAddingLesson(true);
    try {
      const data = new FormData();
      data.append("title", lessonData.title);
      data.append("description", lessonData.description);
      data.append("duration", lessonData.duration);
      data.append("isFree", lessonData.isFree);
      if (lessonVideo) data.append("video", lessonVideo);

      const response = await addLesson(id, data);
      if (response.data.success) {
        toast.success("Lesson added!");
        setLessonData({ title: "", description: "", duration: "", isFree: false });
        setLessonVideo(null);
        setShowLessonForm(false);
        fetchLessons();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add lesson");
    } finally {
      setAddingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId, title) => {
    if (!window.confirm(`Delete lesson "${title}"?`)) return;
    try {
      await deleteLessonApi(lessonId);
      toast.success("Lesson deleted");
      fetchLessons();
    } catch {
      toast.error("Failed to delete lesson");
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate("/admin/courses")}
        className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm mb-6"
      >
        <HiOutlineArrowLeft className="h-4 w-4" />
        Back to Courses
      </button>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Edit Course</h1>

      {/* Course Details Form */}
      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          Course Details
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thumbnail
            </label>
            <div className="flex items-center gap-6">
              <div className="h-32 w-48 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center border-2 border-dashed border-gray-300">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <HiOutlinePhotograph className="h-10 w-10 text-gray-400" />
                )}
              </div>
              <label className="cursor-pointer bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200">
                Change Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              rows={5}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Price (INR)
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                min="0"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="bg-indigo-600 text-white px-8 py-2.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Lessons Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">
            Lessons ({lessons.length})
          </h2>
          <button
            onClick={() => setShowLessonForm(!showLessonForm)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-1"
          >
            <HiOutlinePlus className="h-4 w-4" />
            Add Lesson
          </button>
        </div>

        {/* Add Lesson Form */}
        {showLessonForm && (
          <form
            onSubmit={handleAddLesson}
            className="mb-6 p-6 bg-gray-50 rounded-xl space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Lesson Title *
              </label>
              <input
                type="text"
                value={lessonData.title}
                onChange={(e) =>
                  setLessonData({ ...lessonData, title: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={lessonData.description}
                onChange={(e) =>
                  setLessonData({ ...lessonData, description: e.target.value })
                }
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  value={lessonData.duration}
                  onChange={(e) =>
                    setLessonData({ ...lessonData, duration: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Video File
                </label>
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setLessonVideo(e.target.files[0])}
                  className="w-full text-sm text-gray-500"
                />
              </div>
            </div>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={lessonData.isFree}
                onChange={(e) =>
                  setLessonData({ ...lessonData, isFree: e.target.checked })
                }
                className="rounded border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-700">
                Free preview lesson
              </span>
            </label>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={addingLesson}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
              >
                {addingLesson ? "Adding..." : "Add Lesson"}
              </button>
              <button
                type="button"
                onClick={() => setShowLessonForm(false)}
                className="px-6 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Lessons List */}
        <div className="space-y-2">
          {lessons.map((lesson, index) => (
            <div
              key={lesson._id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-400 font-mono w-8">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <HiOutlinePlay className="h-5 w-5 text-indigo-600" />
                <div>
                  <p className="font-medium text-gray-900 text-sm">
                    {lesson.title}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {lesson.duration > 0 && <span>{lesson.duration} min</span>}
                    {lesson.isFree && (
                      <span className="text-green-600">Free</span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleDeleteLesson(lesson._id, lesson.title)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
              >
                <HiOutlineTrash className="h-4 w-4" />
              </button>
            </div>
          ))}
          {lessons.length === 0 && (
            <p className="text-gray-500 text-sm text-center py-6">
              No lessons added yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EditCourse;
