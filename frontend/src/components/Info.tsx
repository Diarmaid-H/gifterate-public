import Gifts from "../assets/qa.png";
import Button from "./Button";
import { useNavigate } from "react-router-dom";

const Info = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full bg-slate-100 py-12 md:py-20">
      <div className="max-w-[1240px] mx-auto grid md:grid-cols-2 mb-4 md:mb-0">
        <img
          src={Gifts}
          className="w-[330px] lg:w-[400px] mb-8 md:mb-0 md:ml-16 mx-auto mt-4 md:mt-8 transition-transform duration-500 hover:scale-105"
          alt="/"
        />
        <div className="flex flex-col justify-center max-w-[550px] mr-6 md:mr-18 ml-6 md:ml-0 mt-0 md:mt-12">
          <p className="font-bold text-[#4e39d8]">
            Can't think of what to buy?
          </p>
          <h1 className="font-bold text-5xl py-4 text-[#0a1931]">
            We can help
          </h1>
          <p className="mb-2 text-[#0a1931]">
            If you struggle to come up with gift ideas, or find that it takes
            too long, we're here to help.
          </p>
          <p className="mb-2 text-[#0a1931]">
            At Gifterate, we create a personalised list of potential gifts in
            seconds.
          </p>
          <p className="font-bold text-[#0a1931]">
            All you need to do is complete our quick and easy questionnaire!
            We'll do all of the heavy lifting and create a tailor-made list of
            items we think they'll love!
          </p>
          <Button
            data-testid="info-find-gifts"
            onClick={() => navigate("/questions")}
            className="bg-[#0a1931] w-[160px] rounded-xl font-medium py-4 mt-8 cursor-pointer transition-colors text-white duration-300 hover:bg-[#FFC759] hover:text-[#0a1931]"
          >
            Find Gifts
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Info;
