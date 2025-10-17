import { useState, useEffect, useRef } from "react";
import Button from "./Button";
import type { Question } from "../data/questionsData";
import QuestionnaireInstructionsModal from "./QuestionnaireInstructionsModal";
import { FaInfoCircle, FaSyncAlt } from "react-icons/fa";

interface QuestionBoxProps {
  question: {
    id: number;
    text: string;
    answers: string[];
    category: string;
    required?: boolean;
    maxSelections?: number;
  };
  handleNext: () => void;
  handlePrevious: () => void;
  isLastQuestion: boolean;
  isFirstQuestion: boolean;
  selectedAnswers: { [key: number]: string[] };
  handleAnswerSelection: (
    questionId: number,
    answer: string,
    isRequired: boolean
  ) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string) => void;
  questions: Question[];
  errorMessage: string | null;
  progressPercentage: number;
  handleSubmit: () => void;
  firstThreeAnswered: boolean;
  totalAnswersSelected: number;
  handleResetQuiz: () => void;
}

const QuestionBox = ({
  question,
  handleNext,
  handlePrevious,
  isLastQuestion,
  isFirstQuestion,
  selectedAnswers,
  handleAnswerSelection,
  selectedCategory,
  setSelectedCategory,
  questions,
  errorMessage,
  progressPercentage,
  handleSubmit,
  firstThreeAnswered,
  totalAnswersSelected,
  handleResetQuiz,
}: QuestionBoxProps) => {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 820);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const shouldHighlight =
    submitAttempted || (question.id > 3 && !firstThreeAnswered);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 820);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (selectedCategory && categoryRefs.current[selectedCategory]) {
      categoryRefs.current[selectedCategory]?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
    }
  }, [selectedCategory]);

  const categories = Array.from(new Set(questions.map((q) => q.category)));

  const categoryRefs = useRef<{ [key: string]: HTMLLIElement | null }>({});

  const currentAnswers = selectedAnswers[question.id] || [];
  const maxSelections =
    question.maxSelections ?? (question.required ? 1 : undefined);

  return (
    <div className="flex flex-col [@media(min-width:820px)]:flex-row w-full max-w-[900px] bg-white md:px-10 pt-6 pb-2 sm:rounded-3xl shadow-lg sm:my-8 min-h-[500px]">
      {/* Categories Dropdown for Small Screens */}
      {isMobile && (
        <div className="w-full mb-4">
          <div className="flex justify-center relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex justify-between items-center w-[60%] shadow-lg bg-gray-200 py-2 px-1 rounded-md text-[#0a1931] font-semibold cursor-pointer"
            >
              <span className="ml-2">{"Select Category"}</span>
              <span className="ml-2 mr-1">▼</span>
            </button>
            <button
              onClick={handleResetQuiz}
              className="md:hidden absolute top-2 left-6 text-[#4e39d89a] hover:text-[#4e39d8] text-2xl mr-[0px] cursor-pointer"
              aria-label="reset-mobile"
            >
              <FaSyncAlt />
            </button>
            <button
              onClick={() => setIsModalOpen(true)}
              className="absolute top-0 mt-1 right-[24px] text-[#4e39d89a] hover:text-[#4e39d8] text-3xl md:hidden cursor-pointer"
              aria-label="Instructions-mobile"
            >
              <FaInfoCircle />
            </button>
          </div>
          {dropdownOpen && (
            <>
              {/* Transparent overlay behind dropdown */}
              <div
                className="fixed inset-0 z-10 bg-[#00000029]"
                onClick={() => setDropdownOpen(false)}
              />
              <ul className="absolute z-10 bg-white shadow-md rounded-md mt-1 w-[70%] mx-auto border border-gray-200 max-h-[410px] overflow-y-auto left-1/2 transform -translate-x-1/2">
                {categories.map((category) => {
                  const hasSelectedAnswers = questions.some(
                    (q) =>
                      q.category === category &&
                      selectedAnswers[q.id]?.length > 0
                  );

                  const isFirstThree =
                    questions.findIndex((q) => q.category === category) < 3;

                  return (
                    <li
                      key={category}
                      className={`p-2 py-3 text-center cursor-pointer hover:bg-gray-100 ${
                        selectedCategory === category
                          ? hasSelectedAnswers
                            ? "border-b-2 border-[#4e39d88d] text-[#4e39d8] font-bold hover:text-[#0a1931]"
                            : "border-b-2 border-[#4e39d88d] text-gray-700 font-normal"
                          : hasSelectedAnswers
                          ? "text-[#4e39d8] font-bold"
                          : "text-gray-700 font-normal"
                      }`}
                      onClick={() => {
                        setSelectedCategory(category);
                        setDropdownOpen(false);
                      }}
                    >
                      <div className="flex justify-center items-center gap-1">
                        {category}
                        {isFirstThree && (
                          <span className="text-[#4e39d8] text-md ml-1">✱</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}

      {/* Categories Sidebar for Large Screens */}
      {!isMobile && (
        <div
          className={`bg-white w-[27%] rounded-lg p-6 custom-scrollbar overflow-y-auto max-h-[488px] mt-2`}
        >
          <h2 className="text-lg font-semibold text-[#0a1931] mb-4">
            Categories
          </h2>
          <ul className="space-y-1">
            {categories.map((category) => (
              <li
                key={category}
                ref={(el) => {
                  categoryRefs.current[category] = el;
                }}
                className={`cursor-pointer p-2 transition mr-8
                  ${
                    selectedCategory === category
                      ? questions.some(
                          (q) =>
                            q.category === category &&
                            selectedAnswers[q.id]?.length
                        )
                        ? "border-b-2 border-[#4e39d88d] text-[#4e39d8] font-semibold"
                        : "border-b-2 border-[#4e39d88d] text-gray-600 font-normal"
                      : questions.some(
                          (q) =>
                            q.category === category &&
                            selectedAnswers[q.id]?.length
                        )
                      ? "text-[#4e39d8] font-semibold hover:bg-gray-100 rounded-lg"
                      : `text-gray-600 font-normal hover:bg-gray-100 rounded-lg`
                  }`}
                onClick={() => setSelectedCategory(category)}
              >
                {/* {category} */}
                <div className="flex items-center gap-1">
                  {category}
                  {/* Show icon if this category is required */}
                  {questions.find(
                    (q) => q.category === category && q.required
                  ) && <span className="text-[#4e39d8] text-md ml-1">✱</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Question Box */}
      <div
        className={`bg-white rounded-lg p-6 pt-0 sm:pt-6 flex flex-col justify-between relative ${
          isMobile
            ? "w-full min-h-[546px] max-h-[700px] mt-2"
            : "w-3/4 ml-8 min-h-[540px]"
        }`}
      >
        {/* Reset Icon */}
        <button
          onClick={handleResetQuiz}
          className="hidden md:block absolute top-2 right-10 text-[#4e39d89a] hover:text-[#4e39d8] text-2xl mr-[-10px] cursor-pointer"
          aria-label="reset"
        >
          <FaSyncAlt />
        </button>
        {/* Instructions Icon */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="hidden md:block absolute top-1 right-0 text-[#4e39d89a] hover:text-[#4e39d8] text-3xl mr-[-10px] cursor-pointer"
          aria-label="Instructions"
        >
          <FaInfoCircle />
        </button>
        <div className="flex-grow max-h-[400px]">
          {/* <div>
            <h1 className="text-4xl font-bold text-[#212938]">Questionnaire</h1>
          </div> */}

          {/* Question Text */}
          <div className="pb-2 pt-2 relative mr-12">
            <h1 className="text-[#212938] text-2xl sm:text-3xl font-semibold">
              {question.required ? (
                <>
                  <span className="text-[#4e39d8]">✱</span> {question.text}
                </>
              ) : (
                question.text
              )}
            </h1>
            <p className="text-gray-500 italic mt-1 text-sm">
              {question.required && ""}
              {maxSelections
                ? `Select up to ${maxSelections}${
                    question.required ? "." : ", or click next to skip."
                  }`
                : question.required
                ? "Select as many as you like."
                : "Select as many as you like, or click next to skip."}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="relative w-full bg-gray-200 h-4 rounded-full mb-6 mt-0 shadow-lg">
            <div
              role="progressbar"
              aria-valuenow={progressPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-full bg-[#6755DD] rounded-full transition-all duration-300"
              style={{ width: `${progressPercentage}%` }}
            ></div>

            {/* Counter to the right */}
            <p
              data-testid="total"
              className="absolute right-[10px] top-1/2 -translate-y-9 text-sm text-gray-700 font-medium"
            >
              {totalAnswersSelected}/{16}
            </p>
          </div>

          {/* Answer Options */}
          {/* <div className="w-full flex justify-center flex-wrap gap-4 my-4 max-h-[260px]"> */}
          <div
            className="w-full flex flex-wrap justify-center gap-4 mt-4 overflow-y-auto custom-scrollbar"
            style={{
              maxHeight: isMobile ? "258px" : "200px",
              minHeight: isMobile ? "258px" : "200px",
              alignContent: "flex-start",
            }}
          >
            {question.answers.map((answer) => (
              <Button
                data-testid="answer-button"
                key={answer} // Each button will have its own key, with the answer set as the key.
                onClick={() =>
                  handleAnswerSelection(
                    question.id,
                    answer,
                    question.required || false
                  )
                }
                disabled={
                  typeof maxSelections === "number" &&
                  !currentAnswers.includes(answer) &&
                  currentAnswers.length >= maxSelections
                }
                className={`text-sm py-3 min-w-[44%] md:min-w-[29.0%] max-h-[50px] ${
                  currentAnswers.includes(answer)
                    ? "shadow-[inset_0_0_0_2px_#8577E4] text-[#4e39d8] font-bold"
                    : "bg-[#f1f1f1] text-[#212938] font-medium shadow-lg"
                } ${
                  !currentAnswers.includes(answer) &&
                  maxSelections &&
                  currentAnswers.length >= maxSelections
                    ? "opacity-80 cursor-not-allowed"
                    : ""
                }`}
              >
                {answer}
              </Button>
            ))}
          </div>

          {/* Error Message */}
          {errorMessage && (
            <p className="text-red-500 text-center mt-2 sm:mt-8">
              {errorMessage}
            </p>
          )}
          {!errorMessage && !firstThreeAnswered && (
            <p
              className={`text-[#4e39d8] text-center mt-6 sm:mt-8 text-md sm:text-lg
              ${
                shouldHighlight
                  ? "bg-[#d90368] text-white rounded-lg px-1 py-2 font-bold m-auto transition-all mt-4 sm:mt-6"
                  : ""
              }
              `}
            >
              Answer ✱ Questions to enable submit
            </p>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex flex-col mt-18 sm:mt-6 sm:mb-4">
          <div className="flex justify-center gap-4 sm:gap-4 mb-2 sm:mb-4 mt-0 sm:mt-0">
            {!isFirstQuestion && (
              <Button
                onClick={handlePrevious}
                className="border-2 font-bold text-[#4e39d8] w-[10%] py-1 shadow-lg px-12 flex justify-center"
              >
                &lt;
              </Button>
            )}
            {!isLastQuestion && (
              <Button
                onClick={handleNext}
                className="border-2 font-bold text-[#4e39d8] w-[10%] py-1 shadow-lg px-12 flex justify-center"
              >
                &gt;
              </Button>
            )}
            {/* Submit Button */}
          </div>
          {/* <div className="flex justify-center mt-2 sm:mt-2"> */}
          <div className="relative flex justify-center">
            <div className="relative group">
              <button
                data-testid="submit-button"
                className={`font-medium text-gray-600 w-[214px] py-2 rounded-lg shadow-lg ${
                  firstThreeAnswered
                    ? "bg-[#0a1931] text-white cursor-pointer hover:scale-[1.01] ease-in-out transition-all"
                    : "bg-gray-300 cursor-not-allowed"
                }`}
                onClick={() => {
                  if (firstThreeAnswered) {
                    handleSubmit();
                  } else {
                    setSubmitAttempted(true);
                  }
                }}
                // disabled={!firstThreeAnswered}
              >
                Submit
              </button>

              {/* Tooltip */}
              {!firstThreeAnswered && (
                <div
                  data-testid="submit-button-tooltip"
                  className="absolute -top-10 left-1/2 -translate-x-1/2 w-max bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                >
                  Answer the first 3 questions to enable submit
                </div>
              )}
              {/* </div> */}
            </div>
          </div>
        </div>
      </div>
      {/* Instructions Modal*/}
      {isModalOpen && (
        <QuestionnaireInstructionsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

export default QuestionBox;
