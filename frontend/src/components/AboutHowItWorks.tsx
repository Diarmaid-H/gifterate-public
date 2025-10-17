import { FaClipboardList, FaGift, FaClock } from "react-icons/fa";

const AboutHowItWorks = () => {
  return (
    <div className="bg-slate-100 min-h-[620px] flex flex-col justify-center">
      <div className="px-6 sm:px-4 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-18 lg:py-16 pt-24 pb-24">
        <div className="max-w-xl mb-10 md:mx-auto sm:text-center lg:max-w-2xl md:mb-12">
          <div>
            <p className="inline-block sm:px-3 py-px mb-4 text-xs font-semibold tracking-wider text-[#4e39d8] uppercase rounded-full bg-teal-accent-400">
              Want to know more?
            </p>
          </div>
          <h2 className="max-w-lg mb-6 font-sans text-3xl font-bold leading-none tracking-tight text-[#0a1931] sm:text-4xl md:mx-auto">
            Here's how it works
          </h2>
          <p className="text-base text-gray-700 md:text-lg">
            You're only a few minutes away from finding a gift they'll love!
          </p>
        </div>
        <div className="grid gap-8 row-gap-0 lg:grid-cols-3">
          <div className="relative text-center">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full sm:w-20 sm:h-20">
              <FaClipboardList className="text-[#0a1931] text-5xl my-8" />
            </div>
            <h6 className="mb-2 text-2xl font-extrabold text-[#4e39d8]">
              Step 1
            </h6>
            <h4 className="font-bold text-lg text-[#0a1931] sm:text-xl mb-2 mt-4">
              Get Started{" "}
            </h4>{" "}
            <p className="text-gray-600 text-sm md:text-base mx-4">
              Click on the Start Finding Gifts Button below to sign in or create
              a free account.{" "}
            </p>
            <div className="top-0 right-0 flex items-center justify-center h-24 lg:-mr-8 lg:absolute">
              <svg
                className="w-8 text-gray-700 transform rotate-90 lg:rotate-0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <line
                  fill="none"
                  strokeMiterlimit="10"
                  x1="2"
                  y1="12"
                  x2="22"
                  y2="12"
                />
                <polyline
                  fill="none"
                  strokeMiterlimit="10"
                  points="15,5 22,12 15,19 "
                />
              </svg>
            </div>
          </div>
          <div className="relative text-center">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full sm:w-20 sm:h-20">
              <FaGift className="text-[#0a1931] text-5xl my-8" />
            </div>
            <h6 className="mb-2 text-2xl font-extrabold text-[#4e39d8]">
              Step 2
            </h6>
            {/* <p className="max-w-[300px] mb-3 text-sm text-gray-900 sm:mx-auto">
              Answer a few short and simple questions about the person's likes
              and interests so we'll know what to find.
            </p> */}
            <h4 className="font-bold text-lg text-[#0a1931] sm:text-xl mb-2 mt-4">
              Questionnaire{" "}
            </h4>{" "}
            <p className="text-gray-600 text-sm md:text-base mx-4">
              Answer a few short and simple questions about the person's likes
              and interests so we'll know what to find.{" "}
            </p>
            <div className="top-0 right-0 flex items-center justify-center h-24 lg:-mr-8 lg:absolute">
              <svg
                className="w-8 text-gray-700 transform rotate-90 lg:rotate-0"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <line
                  fill="none"
                  strokeMiterlimit="10"
                  x1="2"
                  y1="12"
                  x2="22"
                  y2="12"
                />
                <polyline
                  fill="none"
                  strokeMiterlimit="10"
                  points="15,5 22,12 15,19 "
                />
              </svg>
            </div>
          </div>
          <div className="relative text-center">
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full sm:w-20 sm:h-20">
              <FaClock className="text-[#0a1931] text-5xl my-8" />
            </div>
            <h6 className="mb-2 text-2xl font-extrabold text-[#4e39d8]">
              Step 3
            </h6>
            {/* <p className="max-w-[300px] mb-3 text-sm text-gray-900 sm:mx-auto">
              We will figure out the best gift ideas for you, and within seconds
              you'll have a personalised list!
            </p> */}
            <h4 className="font-bold text-lg text-[#0a1931] sm:text-xl mb-2 mt-4">
              Gift Ideas{" "}
            </h4>{" "}
            <p className="text-gray-600 text-sm md:text-base mx-4">
              We will figure out the best gift ideas for you, and within seconds
              you'll have a personalised list!{" "}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutHowItWorks;
