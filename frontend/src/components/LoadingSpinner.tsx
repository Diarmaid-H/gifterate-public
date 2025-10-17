import { useEffect, useState } from "react";
import { shuffleArray } from "../utils/shuffleArray"; // adjust path if needed

const facts = [
  "Did you know? The average person buys 26 gifts a year!",
  "Fun fact: Elephants are the only animals that can't jump.",
  "People remember a meaningful gift longer than the occasion it was given.",
  "Over 60% of people say they struggle to think of gifts for people they’re close to.",
  "Gifting triggers the same brain region as receiving a reward.",
  "The tradition of gift-giving dates back to cavemen!",
  "Thoughtfulness is the number one trait people value in a gift — more than price or brand.",
  "People are 3x more likely to remember a thoughtful gift than a perfect one.",
  "Wrapping paper was invented in 1917 by accident.",
  "Gift cards are the most requested item during holidays.",
  "Purple was once the color of royalty because of how expensive the dye was.",
  "Gifting boosts happiness for both the giver and the receiver!",
  "Some people experience genuine anxiety when buying gifts — you're not alone!",
];

// const shuffleArray = (array: string[]) => {
//   const shuffled = [...array];
//   for (let i = shuffled.length - 1; i > 0; i--) {
//     const j = Math.floor(Math.random() * (i + 1));
//     [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
//   }
//   return shuffled;
// };

const LoadingSpinner = () => {
  const [shuffledFacts, setShuffledFacts] = useState<string[]>([]);
  const [currentFactIndex, setCurrentFactIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    setShuffledFacts(shuffleArray(facts));
  }, []);

  useEffect(() => {
    if (shuffledFacts.length === 0) return;

    const interval = setInterval(() => {
      setFade(false); // Start fade out
      setTimeout(() => {
        setCurrentFactIndex((prevIndex) => (prevIndex + 1) % facts.length);
        setFade(true); // Fade back in
      }, 500); // Wait for fade out before switching
    }, 10000);

    return () => clearInterval(interval);
  }, [shuffledFacts]);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen w-full mt-[-80px] sm:mt-[-120px]">
      <div
        role="status"
        className="w-24 h-24 border-4 border-purple-400 border-t-transparent rounded-full animate-spin mb-10"
      ></div>
      <h1 className="text-3xl sm:text-5xl mx-8 sm:mx-16 font-semibold">
        Finding your gifts!
      </h1>
      {/* <p className="text-md text-gray-500 italic max-w-[600px] mt-8 mx-16">
        {facts[currentFactIndex]}
      </p> */}
      <p
        key={currentFactIndex}
        className={`text-md text-gray-500 text-center italic max-w-[400px] mt-4 sm:mt-8 mx-16 sm:mx-16 transition-opacity duration-500 ${
          fade ? "opacity-100" : "opacity-0"
        }`}
      >
        {shuffledFacts[currentFactIndex]}
      </p>
    </div>
  );
};

export default LoadingSpinner;
