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

  if (!isAuthorized) return null;

  const isEmployer = user && user.role === "Employer";
  const isJobSeeker = user && user.role === "Job Seeker";

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/switch-logo.png"
              alt="logo"
              className="h-20 w-auto object-contain"
            />
          </Link>

          {/* Desktop Menu */}
          <ul className="hidden md:flex items-center gap-8">
            <li>
              <Link
                to="/"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                Home
              </Link>
            </li>

            {isJobSeeker && (
              <>
                <li>
                  <Link
                    to="/job/all-jobs"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    All Jobs
                  </Link>
                </li>
                <li>
                  <Link
                    to="/applications/me"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    My Applications
                  </Link>
                </li>
              </>
            )}

            {isEmployer && (
              <>
                <li>
                  <Link
                    to="/applications/me"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Applications
                  </Link>
                </li>
                <li>
                  <Link
                    to="/job/post"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    Post Job
                  </Link>
                </li>
                <li>
                  <Link
                    to="/job/me"
                    className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                  >
                    My Jobs
                  </Link>
                </li>
              </>
            )}

            <li>
              <Link
                to="/profile"
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
              >
                Profile
              </Link>
            </li>

            <li>
              <button
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition disabled:opacity-50"
              >
                {loading ? "Logging out..." : "Logout"}
              </button>
            </li>
          </ul>

          {/* Mobile Toggle */}
          <button
            onClick={() => setShow(!show)}
            className="md:hidden text-2xl text-gray-700 focus:outline-none"
          >
            {show ? <AiOutlineClose /> : <GiHamburgerMenu />}
          </button>
        </div>

        {/* Mobile Menu */}
        {show && (
          <div className="md:hidden pb-6">
            <ul className="flex flex-col gap-2 pt-4">
              <li>
                <Link
                  to="/"
                  onClick={() => setShow(false)}
                  className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Home
                </Link>
              </li>

              {isJobSeeker && (
                <>
                  <li>
                    <Link
                      to="/job/all-jobs"
                      onClick={() => setShow(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      All Jobs
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/applications/me"
                      onClick={() => setShow(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      My Applications
                    </Link>
                  </li>
                </>
              )}

              {isEmployer && (
                <>
                  <li>
                    <Link
                      to="/applications/me"
                      onClick={() => setShow(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Applications
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/job/post"
                      onClick={() => setShow(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      Post Job
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/job/me"
                      onClick={() => setShow(false)}
                      className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      My Jobs
                    </Link>
                  </li>
                </>
              )}

              <li>
                <Link
                  to="/profile"
                  onClick={() => setShow(false)}
                  className="block rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                >
                  Profile
                </Link>
              </li>

              <li className="pt-2">
                <button
                  onClick={() => {
                    handleLogout();
                    setShow(false);
                  }}
                  disabled={loading}
                  className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? "Logging out..." : "Logout"}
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
