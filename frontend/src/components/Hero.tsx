import { ReactTyped } from "react-typed";
import Button from "./Button";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();
  return (
    <div className="text-white flex items-center h-screen w-full">
      {/* Main container to align text and image */}
      <div className="w-full max-w-screen-xl mx-auto flex justify-between items-center px-6 sm:px-8 lg:px-22 mt-[-120px] transition-all duration-300">
        {/* Text Section - Takes up available space */}
        <div className="flex-1 flex flex-col justify-start">
          <h1 className="md:text-6xl sm:text-5xl text-4xl font-bold py-6">
            Gift buying made easy
          </h1>
          <div className="flex flex-wrap items-start sm:pb-6 pb-4">
            <p className="text-[#0a1931] md:text-5xl sm:text-4xl text-2xl font-bold mr-1.5 sm:mr-2">
              What to buy for
            </p>
            <ReactTyped
              className="text-[#0a1931] md:text-5xl sm:text-4xl text-2xl font-bold"
              strings={["Mom?", "Dad?", "Her?", "Him?"]}
              typeSpeed={120}
              backSpeed={140}
              loop
            />
          </div>
          <p className="text-sm sm:text-md md:text-xl">
            Find the perfect gift in minutes
          </p>
          <Button
            data-testid="hero-find-gifts"
            onClick={() => navigate("/questions")}
            className="bg-[#0a1931] w-[160px] rounded-xl font-medium py-4 my-8 cursor-pointer transition-colors duration-300 hover:bg-[#FFC759] hover:text-[#0a1931]"
          >
            Find Gifts
          </Button>
        </div>

        {/* Image Section - Fixed size and stays on the right */}
        <div className="hidden lg:flex shrink-0 w-[300px] mr-4">
          <img
            src="../../Gift.png"
            alt="Gift Illustration"
            className="w-full h-auto transition-transform duration-500 hover:scale-110"
          />
        </div>
      </div>
    </div>
  );
};

export default Hero;
