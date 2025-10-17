//import { FaUser } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { MdMenu, MdClose } from "react-icons/md";

// I think I need to update the mobile navbar for when user is Authenticated also.

interface NavbarProps {
  isAuthenticated: boolean | null;
}

const Navbar = ({ isAuthenticated }: NavbarProps) => {
  const [nav, setNav] = useState(false);
  const [hasRecommendations, setHasRecommendations] = useState<boolean>(
    !!localStorage.getItem("productIds")
  );

  const handleNav = () => {
    setNav(!nav);
  };

  useEffect(() => {
    const handleStorageChange = () => {
      setHasRecommendations(!!localStorage.getItem("productIds"));
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setNav(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    // <div className="flex justify-between items-center h-24 max-w-screen-xl px-4 text-white">
    <div className="flex justify-between items-center h-18 max-w-screen-xl w-full mx-auto px-0 sm:px-0 text-white">
      <h1>
        <Link
          to="/"
          className="w-full text-3xl font-bold pl-6 sm:pl-8 lg:pl-22 cursor-pointer transition-all duration-300 hover:text-[#0a1931]"
        >
          Gifterate
        </Link>
      </h1>

      <ul className="hidden md:flex sm:px-6 lg:px-20 justify-end w-full space-x-6 lg:space-x-8">
        {/* <ul className="hidden md:flex space-x-8 pr-20 xl:pr-16"> */}
        <li>
          <Link
            to="/"
            className="py-4 cursor-pointer transition-all duration-300 hover:text-[#0a1931] hover:scale-107"
          >
            Home
          </Link>
        </li>
        <li>
          {isAuthenticated ? (
            <Link
              to="/account"
              className="py-4 cursor-pointer transition-all duration-300 hover:text-[#0a1931] hover:scale-107"
            >
              Account
            </Link>
          ) : (
            <Link
              to="/login"
              className="py-4 cursor-pointer transition-all duration-300 hover:text-[#0a1931] hover:scale-107"
            >
              Login
            </Link>
          )}
        </li>
        <li>
          <Link
            to="/about"
            className="py-4 cursor-pointer transition-all duration-300 hover:text-[#0a1931] hover:scale-107"
          >
            About
          </Link>
        </li>
        {isAuthenticated && hasRecommendations && (
          <li>
            <Link
              to="/products/recommended"
              className="whitespace-nowrap py-4 cursor-pointer transition-all duration-300 hover:text-[#0a1931] hover:scale-107"
            >
              My Results
            </Link>
          </li>
        )}
        <li>
          <Link
            to="/questions"
            className="whitespace-nowrap py-2 cursor-pointer bg-[#0a1931] text-white rounded-lg transition-all duration-300 hover:bg-[#FFC759] hover:text-[#0a1931] hover:scale-107 px-4"
          >
            Find Gifts
          </Link>
        </li>
      </ul>
      <div
        onClick={handleNav}
        data-testid="mobile-nav-toggle"
        className="block md:hidden pr-6 sm:pr-12 cursor-pointer"
      >
        {nav ? <MdClose size={20} /> : <MdMenu size={20} />}
      </div>

      {/* overlay */}
      {nav && (
        <div
          className="fixed inset-0 bg-[#0000004b] md:hidden z-40"
          onClick={handleNav}
        />
      )}

      <div
        className={
          nav
            ? "fixed left-0 top-0 w-[200px] h-full border-r border-r-gray-900 bg-[#0a1931] ease-in-out duration-500 md:hidden z-50"
            : "fixed left-[-100%] z-50"
        }
      >
        <h1 className="w-full text-3xl font-bold m-4 pl-4 py-4 transition-all duration-300 hover:text-[#FFC759]">
          Gifterate
        </h1>
        <ul className="uppercase p-4 pt-0">
          <li>
            <Link
              to="/"
              onClick={() => setNav(false)}
              className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
            >
              Home
            </Link>
          </li>
          <li>
            {isAuthenticated ? (
              <Link
                to="/account"
                onClick={() => setNav(false)}
                className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
              >
                Account
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setNav(false)}
                className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
              >
                Login
              </Link>
            )}
          </li>
          {isAuthenticated && hasRecommendations && (
            <li>
              <Link
                to="/products/recommended"
                onClick={() => setNav(false)}
                className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
              >
                My Results
              </Link>
            </li>
          )}
          <li>
            <Link
              to="about"
              onClick={() => setNav(false)}
              className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
            >
              About
            </Link>
          </li>
          <li>
            <Link
              to="/questions"
              onClick={() => setNav(false)}
              className="block w-full p-4 cursor-pointer border-b border-gray-600 transition-all duration-300 hover:scale-101 hover:text-[#FFC759]"
            >
              Find Gifts
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Navbar;
