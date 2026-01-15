import { useContext, useState } from "react";
import { Context } from "../../main";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { GiHamburgerMenu } from "react-icons/gi";
import { AiOutlineClose } from "react-icons/ai";
import { logoutUser } from "../../services/authService";

const Navbar = () => {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const { isAuthorized, setIsAuthorized, user, setUser } = useContext(Context);
  const navigateTo = useNavigate();

  const handleLogout = async () => {
    setLoading(true);

    try {
      const result = await logoutUser();
      toast.success(result.message);
      setIsAuthorized(false);
      setUser({});
      navigateTo("/login");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthorized) {
    return null;
  }

  const isEmployer = user && user.role === "Employer";
  const isJobSeeker = user && user.role === "Job Seeker";

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-blue-800 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img src="/switch-logo.png" alt="logo" className="h-10 w-auto" />
          </Link>

          {/* Desktop Menu */}
          <ul className="hidden md:flex items-center space-x-8">
            <li>
              <Link
                to="/"
                className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
              >
                HOME
              </Link>
            </li>

            {/* Job Seeker Only Links */}
            {isJobSeeker && (
              <>
                <li>
                  <Link
                    to="/job/all-jobs"
                    className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
                  >
                    ALL JOBS
                  </Link>
                </li>
                <li>
                  <Link
                    to="/applications/me"
                    className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
                  >
                    MY APPLICATIONS
                  </Link>
                </li>
              </>
            )}

            {/* Employer Only Links */}
            {isEmployer && (
              <>
                <li>
                  <Link
                    to="/applications/me"
                    className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
                  >
                    APPLICATIONS
                  </Link>
                </li>
                <li>
                  <Link
                    to="/job/post"
                    className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
                  >
                    POST JOB
                  </Link>
                </li>
                <li>
                  <Link
                    to="/job/me"
                    className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
                  >
                    MY JOBS
                  </Link>
                </li>
              </>
            )}

            {/* Common Links */}
            <li>
              <Link
                to="/profile"
                className="text-white hover:text-blue-200 transition-colors duration-200 font-medium"
              >
                PROFILE
              </Link>
            </li>

            <li>
              <button
                onClick={handleLogout}
                disabled={loading}
                className="px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
              >
                {loading ? "LOGGING OUT..." : "LOGOUT"}
              </button>
            </li>
          </ul>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white text-2xl focus:outline-none"
            onClick={() => setShow(!show)}
          >
            {show ? <AiOutlineClose /> : <GiHamburgerMenu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {show && (
          <div className="md:hidden pb-4">
            <ul className="flex flex-col space-y-3">
              <li>
                <Link
                  to="/"
                  onClick={() => setShow(false)}
                  className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                >
                  HOME
                </Link>
              </li>

              {/* Job Seeker Only Links */}
              {isJobSeeker && (
                <>
                  <li>
                    <Link
                      to="/job/all-jobs"
                      onClick={() => setShow(false)}
                      className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                    >
                      ALL JOBS
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/applications/me"
                      onClick={() => setShow(false)}
                      className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                    >
                      MY APPLICATIONS
                    </Link>
                  </li>
                </>
              )}

              {/* Employer Only Links */}
              {isEmployer && (
                <>
                  <li>
                    <Link
                      to="/applications/me"
                      onClick={() => setShow(false)}
                      className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                    >
                      APPLICATIONS
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/job/post"
                      onClick={() => setShow(false)}
                      className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                    >
                      POST JOB
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/job/me"
                      onClick={() => setShow(false)}
                      className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                    >
                      MY JOBS
                    </Link>
                  </li>
                </>
              )}

              {/* Common Links */}
              <li>
                <Link
                  to="/profile"
                  onClick={() => setShow(false)}
                  className="block text-white hover:text-blue-200 transition-colors duration-200 font-medium py-2"
                >
                  PROFILE
                </Link>
              </li>

              <li>
                <button
                  onClick={() => {
                    handleLogout();
                    setShow(false);
                  }}
                  disabled={loading}
                  className="w-full text-left px-6 py-2 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "LOGGING OUT..." : "LOGOUT"}
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;