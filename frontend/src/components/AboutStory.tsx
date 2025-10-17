import storyImage from "../assets/gifts2.jpg"; // Replace with your own image

const AboutStory = () => {
  return (
    <div className="min-h-screen flex flex-col md:flex-row items-center justify-center">
      {/* Main container */}
      <div className="w-full max-w-screen-xl mx-auto flex flex-col md:flex-row justify-between items-center pl-0 lg:pl-22 pr-6 sm:pr-12 lg:pr-4 py-16 md:py-12">
        {/* Image Section */}
        <div className="flex flex-col items-center justify-center mb-12 mt-8 md:mt-0 ml-4 sm:ml-10 md:ml-10 lg:ml-0 md:mb-0 md:mr-0">
          <img
            src={storyImage}
            alt="Illustration of Gifterate's story"
            className="rounded-3xl w-[clamp(260px,30vw,360px)] h-auto shadow-lg"
          />
        </div>

        {/* Text Section */}
        <div className="flex-1 flex flex-col justify-center items-start text-left pl-0 lg:pl-12 ml-12 w-full pr-8 md:pr-4 lg:pr-16 pt-4 mb-6">
          <p className="text-white text-lg font-semibold sm:text-xl lg:text-2xl mb-4">
            Our Story
          </p>
          <h2 className="font-bold text-white text-3xl sm:text-4xl lg:text-5xl leading-tight mb-6">
            Built to simplify gifting
          </h2>
          <p className="text-white text-lg sm:text-xl lg:text-xl mb-4">
            Gifterate began with a simple idea: to make gift shopping less
            stressful and more meaningful. Whether it’s for birthdays,
            anniversaries, or just because, finding the right gift should feel
            effortless.
          </p>
          <p className="text-white text-lg sm:text-xl lg:text-xl">
            Our personalised recommendations help you give with confidence,
            saving you time while delighting the people you care about most.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AboutStory;
