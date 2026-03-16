import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { getCourse, getEnrollment } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { formatDate } from "../../utils/formatCurrency";
import { HiOutlineDownload, HiOutlineArrowLeft } from "react-icons/hi";

const Certificate = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const certRef = useRef(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [courseRes, enrollRes] = await Promise.all([
          getCourse(courseId),
          getEnrollment(courseId),
        ]);
        setCourse(courseRes.data.course);
        setEnrollment(enrollRes.data.enrollment);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [courseId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!enrollment?.certificateIssued) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">
            Certificate not yet available. Complete all lessons first.
          </p>
          <Link
            to={`/learn/${courseId}`}
            className="text-indigo-600 font-medium"
          >
            Continue Learning
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/my-courses"
          className="flex items-center gap-1 text-gray-500 hover:text-gray-700 text-sm"
        >
          <HiOutlineArrowLeft className="h-4 w-4" />
          Back to My Courses
        </Link>
        <button
          onClick={handlePrint}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 flex items-center gap-1"
        >
          <HiOutlineDownload className="h-4 w-4" />
          Print Certificate
        </button>
      </div>

      {/* Certificate */}
      <div
        ref={certRef}
        className="bg-white border-4 border-indigo-600 rounded-2xl p-12 text-center print:border-2"
      >
        <div className="border-2 border-indigo-200 rounded-xl p-10">
          <div className="mb-8">
            <h2 className="text-indigo-600 text-lg font-medium tracking-widest uppercase">
              Certificate of Completion
            </h2>
            <div className="w-24 h-1 bg-indigo-600 mx-auto mt-3"></div>
          </div>

          <p className="text-gray-500 text-lg mb-2">
            This is to certify that
          </p>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {user?.name}
          </h1>

          <p className="text-gray-500 text-lg mb-2">
            has successfully completed the course
          </p>
          <h2 className="text-2xl font-bold text-indigo-700 mb-8">
            {course?.title}
          </h2>

          <div className="flex justify-center gap-16 text-sm text-gray-500">
            <div>
              <p className="font-medium text-gray-900">
                {formatDate(enrollment.certificateIssuedAt)}
              </p>
              <p>Date of Completion</p>
            </div>
            <div>
              <p className="font-medium text-gray-900">
                {course?.instructor?.name}
              </p>
              <p>Instructor</p>
            </div>
          </div>

          <div className="mt-10 text-xs text-gray-400">
            <p>
              Certificate ID: LH-
              {enrollment._id?.slice(-8).toUpperCase()}
            </p>
            <p className="mt-1">LearnHub - Online Learning Platform</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Certificate;
