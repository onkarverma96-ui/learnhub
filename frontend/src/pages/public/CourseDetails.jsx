import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getCourse,
  getReviews,
  addReview,
  createOrder,
  verifyPayment,
  getEnrollment,
  validateCoupon,
} from "../../services/api";
import StarRating from "../../components/StarRating";
import toast from "react-hot-toast";
import { formatCurrency, formatDate } from "../../utils/formatCurrency";
import {
  HiOutlineStar,
  HiOutlineUsers,
  HiOutlineBookOpen,
  HiOutlineClock,
  HiOutlinePlay,
  HiOutlineLockClosed,
  HiOutlineTag,
  HiOutlineUser,
} from "react-icons/hi";

const CourseDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  const fetchCourse = async () => {
    try {
      const { data } = await getCourse(id);
      if (data.success) setCourse(data.course);
    } catch {
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data } = await getReviews(id);
      if (data.success) setReviews(data.reviews);
    } catch (error) {
      console.error(error);
    }
  };

  const checkEnrollment = async () => {
    try {
      const { data } = await getEnrollment(id);
      if (data.success) setIsEnrolled(true);
    } catch {
      setIsEnrolled(false);
    }
  };

  useEffect(() => {
    fetchCourse();
    fetchReviews();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (user && id) checkEnrollment();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, id]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await validateCoupon({
        code: couponCode,
        courseId: id,
        amount: course.price,
      });
      if (data.success) {
        setCouponDiscount(data.coupon);
        toast.success(
          `Coupon applied! You save ${formatCurrency(data.coupon.discount)}`
        );
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid coupon");
      setCouponDiscount(null);
    }
  };

  const handleEnroll = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setEnrolling(true);
    try {
      const orderData = { courseId: id };
      if (couponDiscount) orderData.couponCode = couponCode;

      const { data } = await createOrder(orderData);

      if (data.free) {
        toast.success("Enrolled successfully!");
        setIsEnrolled(true);
        setEnrolling(false);
        return;
      }

      // Open Razorpay checkout
      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: "LearnHub",
        description: course.title,
        order_id: data.order.id,
        handler: async (response) => {
          try {
            const verifyData = await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            if (verifyData.data.success) {
              toast.success("Payment successful! You are now enrolled.");
              setIsEnrolled(true);
            }
          } catch {
            toast.error("Payment verification failed");
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
        },
        theme: {
          color: "#4f46e5",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      toast.error(error.response?.data?.message || "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const { data } = await addReview(id, {
        rating: reviewRating,
        comment: reviewText,
      });
      if (data.success) {
        toast.success("Review submitted!");
        setReviewText("");
        setReviewRating(5);
        fetchReviews();
        fetchCourse();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500 text-lg">Course not found</p>
      </div>
    );
  }

  const finalPrice = couponDiscount
    ? couponDiscount.finalAmount
    : course.price;

  return (
    <div>
      {/* Hero */}
      <div className="bg-gradient-to-r from-gray-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <span className="text-indigo-300 text-sm font-medium">
                {course.category}
              </span>
              <h1 className="text-3xl md:text-4xl font-bold mt-2 mb-4">
                {course.title}
              </h1>
              <p className="text-gray-300 text-lg mb-6 leading-relaxed">
                {course.description}
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {course.averageRating > 0 && (
                  <span className="flex items-center gap-1 text-amber-400">
                    <HiOutlineStar className="h-5 w-5 fill-amber-400" />
                    {course.averageRating} ({course.totalReviews} reviews)
                  </span>
                )}
                <span className="flex items-center gap-1 text-gray-300">
                  <HiOutlineUsers className="h-5 w-5" />
                  {course.students?.length || 0} students
                </span>
                <span className="flex items-center gap-1 text-gray-300">
                  <HiOutlineBookOpen className="h-5 w-5" />
                  {course.totalLessons || 0} lessons
                </span>
              </div>
              {course.instructor && (
                <div className="flex items-center gap-3 mt-6">
                  {course.instructor.avatar?.url ? (
                    <img
                      src={course.instructor.avatar.url}
                      alt={course.instructor.name}
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <HiOutlineUser className="h-10 w-10 p-2 rounded-full bg-indigo-700 text-indigo-300" />
                  )}
                  <div>
                    <p className="text-sm text-gray-400">Instructor</p>
                    <p className="font-medium">{course.instructor.name}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Card */}
            <div className="bg-white text-gray-900 rounded-xl shadow-xl p-6">
              <div className="relative h-44 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg overflow-hidden mb-4">
                {course.thumbnail?.url ? (
                  <img
                    src={course.thumbnail.url}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <HiOutlineBookOpen className="h-16 w-16 text-indigo-300" />
                  </div>
                )}
              </div>

              <div className="mb-4">
                {couponDiscount ? (
                  <div>
                    <span className="text-3xl font-bold text-indigo-600">
                      {finalPrice === 0 ? "Free" : formatCurrency(finalPrice)}
                    </span>
                    <span className="text-gray-400 line-through ml-2">
                      {formatCurrency(course.price)}
                    </span>
                    <span className="text-green-600 text-sm font-medium ml-2">
                      {couponDiscount.discountType === "percentage"
                        ? `${couponDiscount.discountValue}% off`
                        : `${formatCurrency(couponDiscount.discount)} off`}
                    </span>
                  </div>
                ) : (
                  <span className="text-3xl font-bold text-indigo-600">
                    {course.price === 0 ? "Free" : formatCurrency(course.price)}
                  </span>
                )}
              </div>

              {/* Coupon */}
              {!isEnrolled && course.price > 0 && (
                <div className="flex gap-2 mb-4">
                  <div className="relative flex-1">
                    <HiOutlineTag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) =>
                        setCouponCode(e.target.value.toUpperCase())
                      }
                      placeholder="Coupon code"
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                  >
                    Apply
                  </button>
                </div>
              )}

              {isEnrolled ? (
                <button
                  onClick={() => navigate(`/learn/${id}`)}
                  className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                >
                  <HiOutlinePlay className="h-5 w-5" />
                  Continue Learning
                </button>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {enrolling
                    ? "Processing..."
                    : course.price === 0
                    ? "Enroll for Free"
                    : `Enroll Now - ${formatCurrency(finalPrice)}`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex gap-8">
            {["overview", "curriculum", "reviews"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-1 font-medium capitalize transition-colors ${
                  activeTab === tab
                    ? "border-b-2 border-indigo-600 text-indigo-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </nav>
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              About This Course
            </h2>
            <div className="prose prose-gray max-w-none">
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {course.description}
              </p>
            </div>
            {course.instructor?.bio && (
              <div className="mt-8 p-6 bg-gray-50 rounded-xl">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  About the Instructor
                </h3>
                <div className="flex items-start gap-4">
                  {course.instructor.avatar?.url ? (
                    <img
                      src={course.instructor.avatar.url}
                      alt={course.instructor.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <HiOutlineUser className="h-14 w-14 p-3 rounded-full bg-indigo-100 text-indigo-400" />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">
                      {course.instructor.name}
                    </p>
                    <p className="text-gray-600 text-sm mt-1">
                      {course.instructor.bio}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Curriculum */}
        {activeTab === "curriculum" && (
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Course Content
            </h2>
            {course.lessons?.length > 0 ? (
              <div className="space-y-2">
                {course.lessons.map((lesson, index) => (
                  <div
                    key={lesson._id}
                    className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-400 font-mono w-8">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {lesson.isFree || isEnrolled ? (
                        <HiOutlinePlay className="h-5 w-5 text-indigo-600" />
                      ) : (
                        <HiOutlineLockClosed className="h-5 w-5 text-gray-400" />
                      )}
                      <span className="font-medium text-gray-900">
                        {lesson.title}
                      </span>
                      {lesson.isFree && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                          Free
                        </span>
                      )}
                    </div>
                    {lesson.duration > 0 && (
                      <span className="text-sm text-gray-400 flex items-center gap-1">
                        <HiOutlineClock className="h-4 w-4" />
                        {lesson.duration} min
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 py-8 text-center">
                No lessons added yet
              </p>
            )}
          </div>
        )}

        {/* Reviews */}
        {activeTab === "reviews" && (
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Student Reviews
            </h2>

            {/* Add Review */}
            {isEnrolled && (
              <form
                onSubmit={handleSubmitReview}
                className="mb-8 bg-white p-6 rounded-xl border border-gray-200"
              >
                <h3 className="font-semibold text-gray-900 mb-3">
                  Write a Review
                </h3>
                <div className="mb-3">
                  <StarRating rating={reviewRating} onRate={setReviewRating} />
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={3}
                  placeholder="Share your experience..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 resize-none mb-3"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}

            {/* Reviews List */}
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div
                    key={review._id}
                    className="bg-white p-5 rounded-xl border border-gray-200"
                  >
                    <div className="flex items-start gap-3">
                      {review.userId?.avatar?.url ? (
                        <img
                          src={review.userId.avatar.url}
                          alt={review.userId.name}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <HiOutlineUser className="h-10 w-10 p-2 rounded-full bg-gray-100 text-gray-400" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-gray-900">
                            {review.userId?.name}
                          </p>
                          <span className="text-sm text-gray-400">
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                        <StarRating
                          rating={review.rating}
                          readonly
                          size="sm"
                        />
                        {review.comment && (
                          <p className="text-gray-600 mt-2 text-sm">
                            {review.comment}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 py-8 text-center">No reviews yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseDetails;
