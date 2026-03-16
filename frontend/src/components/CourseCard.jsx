import { Link } from "react-router-dom";
import { HiOutlineStar, HiOutlineUsers, HiOutlineBookOpen } from "react-icons/hi";
import { formatCurrency } from "../utils/formatCurrency";

const CourseCard = ({ course }) => {
  return (
    <Link
      to={`/courses/${course._id}`}
      className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group"
    >
      <div className="relative h-48 bg-gradient-to-br from-indigo-100 to-purple-100 overflow-hidden">
        {course.thumbnail?.url ? (
          <img
            src={course.thumbnail.url}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <HiOutlineBookOpen className="h-16 w-16 text-indigo-300" />
          </div>
        )}
        <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full">
          {course.category}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-lg mb-1 line-clamp-2 group-hover:text-indigo-600 transition-colors">
          {course.title}
        </h3>
        <p className="text-gray-500 text-sm mb-3 line-clamp-2">
          {course.description}
        </p>
        <div className="flex items-center gap-3 text-sm text-gray-500 mb-3">
          {course.instructor && (
            <span className="flex items-center gap-1">
              By {course.instructor.name}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {course.averageRating > 0 && (
              <span className="flex items-center gap-1 text-amber-500 text-sm font-medium">
                <HiOutlineStar className="h-4 w-4 fill-amber-400" />
                {course.averageRating}
              </span>
            )}
            <span className="flex items-center gap-1 text-gray-400 text-sm">
              <HiOutlineUsers className="h-4 w-4" />
              {course.students?.length || 0}
            </span>
          </div>
          <span className="text-lg font-bold text-indigo-600">
            {course.price === 0 ? "Free" : formatCurrency(course.price)}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;
