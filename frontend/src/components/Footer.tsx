import { FaInstagram, FaLinkedin } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-[#0a1931] text-white py-8">
      <div className="flex justify-between mt-auto mx-auto max-w-screen-xl w-full">
        {/* Left Side - Copyright */}
        <div className="pl-6 sm:pl-8 lg:pl-22">
          <p className="text-sm sm:text-md">&copy; Gifterate</p>
          <p className="text-sm sm:text-md mt-4">2025</p>
        </div>

        {/* Middle - About & Contact Links */}
        <div className="flex flex-col items-center text-center text-sm sm:text-md gap-3 sm:gap-8">
          <div>
            <a href="/" target="_blank" rel="noopener noreferrer">
              <p className="hover:text-[#FFC759] transition-colors duration-300">
                Home
              </p>
            </a>
            <a href="/questions" target="_blank" rel="noopener noreferrer">
              <p className="mt-4 hover:text-[#FFC759] transition-colors duration-300">
                Find Gifts
              </p>
            </a>
            <a href="/about" target="_blank" rel="noopener noreferrer">
              <p className="mt-4 hover:text-[#FFC759] transition-colors duration-300">
                About
              </p>
            </a>
          </div>
        </div>

        {/* Right Side - Social Media Icons */}
        <div className="flex gap-4 pr-6 sm:pr-6 lg:pr-20">
          <a
            href="https://instagram.com/gifterate"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaInstagram className="h-6 w-6 hover:text-[#FFC759] transition-colors duration-300" />
          </a>
          <a
            href="https://www.linkedin.com/company/gifterate"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaLinkedin className="h-6 w-6 hover:text-[#FFC759] transition-colors duration-300" />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
