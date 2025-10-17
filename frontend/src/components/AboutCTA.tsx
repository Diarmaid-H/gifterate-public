import { useNavigate } from "react-router-dom";

const AboutCTA = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full min-h-[60vh] flex items-center justify-center px-4 sm:px-8 lg:px-16 py-12">
      <div className="w-full max-w-screen-xl mx-auto text-center">
        {/* Small Heading */}
        <p className="text-white text-lg sm:text-xl lg:text-2xl font-semibold mb-4 tracking-wide">
          Ready to find the perfect gift?
        </p>

        {/* Main Heading */}
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mx-8  text-white leading-tight mb-10">
          Start your journey with Gifterate today
        </h2>

        {/* Call to Action Button */}
        <button
          onClick={() => navigate("/questions")}
          className="bg-[#0a1931] text-white font-medium py-3 px-8 rounded-xl text-lg sm:text-xl shadow-md hover:scale-105 transition-transform duration-300 hover:bg-[#FFC759] hover:text-[#0a1931] cursor-pointer"
        >
          Start Finding Gifts
        </button>
      </div>
    </div>
  );
};

export default AboutCTA;
