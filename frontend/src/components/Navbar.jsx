import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  HiOutlineMenu,
  HiOutlineX,
  HiOutlineAcademicCap,
  HiOutlineLogout,
  HiOutlineUser,
  HiOutlineViewGrid,
} from "react-icons/hi";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center gap-2">
            <HiOutlineAcademicCap className="h-8 w-8 text-indigo-600" />
            <span className="text-xl font-bold text-gray-900">LearnHub</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/courses"
              className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
            >
              Courses
            </Link>

            {user ? (
              <>
                {user.role === "admin" ? (
                  <Link
                    to="/admin"
                    className="text-gray-600 hover:text-indigo-600 transition-colors font-medium flex items-center gap-1"
                  >
                    <HiOutlineViewGrid className="h-4 w-4" />
                    Admin
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  to="/my-courses"
                  className="text-gray-600 hover:text-indigo-600 transition-colors font-medium"
                >
                  My Courses
                </Link>
                <div className="flex items-center gap-3 ml-2">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 text-gray-600 hover:text-indigo-600"
                  >
                    {user.avatar?.url ? (
                      <img
                        src={user.avatar.url}
                        alt={user.name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <HiOutlineUser className="h-8 w-8 p-1 rounded-full bg-indigo-100 text-indigo-600" />
                    )}
                    <span className="font-medium text-sm">{user.name}</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <HiOutlineLogout className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-indigo-600 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden text-gray-600"
          >
            {menuOpen ? (
              <HiOutlineX className="h-6 w-6" />
            ) : (
              <HiOutlineMenu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-2">
            <Link
              to="/courses"
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
            >
              Courses
            </Link>
            {user ? (
              <>
                {user.role === "admin" ? (
                  <Link
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                  >
                    Admin Dashboard
                  </Link>
                ) : (
                  <Link
                    to="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  to="/my-courses"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                >
                  My Courses
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 font-medium"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg bg-indigo-600 text-white text-center font-medium"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
