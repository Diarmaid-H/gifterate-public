//import Gifts from "../assets/gifts.jpg"; // Import the image

import AboutHero from "../components/AboutHero";
import AboutStory from "../components/AboutStory";
import AboutHowItWorks from "../components/AboutHowItWorks";
import AboutCTA from "../components/AboutCTA";

const About = () => {
  return (
    <div>
      {/* <div className="bg-slate-100 flex justify-center pt-16">
        <h1 className="font-bold text-[#0a1931] text-4xl sm:text-5xl lg:text-6xl">
          About
        </h1>
      </div> */}
      <AboutHero />
      <AboutStory />
      <AboutHowItWorks />
      <AboutCTA />
    </div>
  );
};

export default About;
