//import Button from "./Button";
import photo from "../assets/DH.jpg";
//import { useNavigate } from "react-router-dom";

const AboutHero = () => {
  //const navigate = useNavigate();

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col md:flex-row items-center justify-center">
      {/* Main container */}
      <div className="w-full max-w-screen-xl mx-auto flex flex-col md:flex-row justify-between sm:py-0 md:py-20 mt-20 md:mt-0 mb-12 md:mb-0 px-4 sm:px-6 md:px-8">
        {/* Text Section */}
        <div className="flex-1 flex flex-col justify-center items-start text-left md:pr-8 lg:pr-16 mt-[-40px] w-full md:max-w-[60%] pl-2 md:pl-0 lg:pl-14 transition-all duration-300 pr-8">
          <p className="text-[#4e39d8] text-lg font-semibold sm:text-xl lg:text-2xl mb-4">
            About Gifterate
          </p>
          <h1 className="font-bold text-[#0a1931] text-4xl sm:text-5xl lg:text-6xl leading-tight mb-8">
            The smarter way to find gifts
          </h1>
          <p className="text-gray-700 text-lg lg:text-xl mb-4">
            Finding the perfect gift shouldn’t feel stressful or take hours.
            That’s why I built Gifterate — so you can discover thoughtful,
            personalised gift ideas in minutes.
          </p>
        </div>

        {/* Image Section */}
        <div className="flex flex-col items-center justify-center mt-8 md:mt-0 mb-4 lg:ml-auto mr-2 lg:mr-12">
          <img
            src={photo}
            alt="Diarmaid Hughes - Founder"
            className="rounded-3xl w-[clamp(220px,30vw,300px)] h-auto mb-3 shadow-lg"
          />
          <div className="text-center">
            <p className="text-[#4e39d8] font-bold text-lg sm:text-xl">
              Diarmaid Hughes
            </p>
            <p className="text-gray-600 text-md sm:text-lg">Founder</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutHero;
