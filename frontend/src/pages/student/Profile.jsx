import ProfileForm from "../../components/ProfileForm";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/formatCurrency";
import { HiOutlineCreditCard } from "react-icons/hi";

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile</h1>
      <p className="text-gray-500 mb-8">
        Manage your account settings
      </p>

      <div className="bg-white rounded-2xl border border-gray-100 p-8">
        <ProfileForm />

        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-4">Account Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-500">Email</span>
              <p className="font-medium text-gray-900">{user?.email}</p>
            </div>
            <div>
              <span className="text-gray-500">Role</span>
              <p className="font-medium text-gray-900 capitalize">
                {user?.role}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Member since</span>
              <p className="font-medium text-gray-900">
                {user?.createdAt && formatDate(user.createdAt)}
              </p>
            </div>
            <div>
              <span className="text-gray-500">Enrolled Courses</span>
              <p className="font-medium text-gray-900">
                {user?.enrolledCourses?.length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <Link
            to="/payment-history"
            className="text-indigo-600 font-medium text-sm flex items-center gap-1 hover:text-indigo-700"
          >
            <HiOutlineCreditCard className="h-4 w-4" />
            View Payment History
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Profile;
