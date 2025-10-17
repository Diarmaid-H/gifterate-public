import { useState } from "react";
import QuestionBox from "../components/QuestionBox";
import questions from "../data/questionsData";
import axios from "axios";
import LoadingSpinner from "../components/LoadingSpinner";
import { useNavigate, useLocation } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const TOTAL_SELECTION_LIMIT = 16;

interface QuestionsProps {
  isAuthenticated: boolean | null;
}

const Questions = ({ isAuthenticated }: QuestionsProps) => {
  const location = useLocation();
  const previousAnswers = location.state?.previousAnswers;

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // This initializes selectedAnswers as an object where each key is a question ID (a number),
  //  and the corresponding value is an array of selected answers (strings).
  const [selectedAnswers, setSelectedAnswers] = useState<{
    [key: number]: string[];
  }>(previousAnswers || {});

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  const currentQuestionIndex = selectedCategory
    ? questions.findIndex((q) => q.category === selectedCategory)
    : 0;

  const selectedQuestion = questions[currentQuestionIndex];

  const totalAnswersSelected = Object.values(selectedAnswers).flat().length;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const progressPercentage = Math.min(
    (totalAnswersSelected / TOTAL_SELECTION_LIMIT) * 100,
    100
  );
  const firstThreeAnswered = questions
    .slice(0, 3) // Get the first 3 questions
    .every((q) => selectedAnswers[q.id]?.length > 0); // Check if all have at least 1 answer

  const handleResetQuiz = () => {
    if (
      window.confirm(
        "Are you sure you want to reset? This will clear all your current answers and results if you have any."
      )
    ) {
      setSelectedAnswers({});
      setSelectedCategory(null);
      localStorage.removeItem("quizAnswers"); // optional: also clear answers from storage
      localStorage.removeItem("productIds"); // clear their results too
      window.dispatchEvent(new Event("storage")); // update navbar
    }
  };

  const handleAnswerSelection = (
    questionId: number,
    answer: string
    //isRequired: boolean
  ) => {
    //const questionConfig = questions.find((q) => q.id === questionId); // Find the questions config
    //const maxSelections = questionConfig?.maxSelections || 1; // Assign the maxSelections for the question, or 1 if no value provided.

    setSelectedAnswers((prev) => {
      const currentAnswers = prev[questionId] || [];

      // Check if answer is already selected
      const alreadySelected = currentAnswers.includes(answer);
      const newTotal =
        Object.values(prev)
          .flat()
          .filter((ans) => ans !== answer).length + (alreadySelected ? 0 : 1);

      // Prevent selecting more than 16 total answers
      if (!alreadySelected && newTotal > TOTAL_SELECTION_LIMIT) {
        alert(
          `You can only select up to ${TOTAL_SELECTION_LIMIT} answers total.`
        );
        return prev; // block the update
      }

      // Toggle off if already selected
      if (alreadySelected) {
        return {
          ...prev,
          [questionId]: currentAnswers.filter((a) => a !== answer),
        };
      }

      // Return the prev object spread into the object, and assign the new answers to it.
      return { ...prev, [questionId]: [...currentAnswers, answer] };
    });
  };

  const handleNext = () => {
    setErrorMessage(null);

    if (!isLastQuestion) {
      setSelectedCategory(questions[currentQuestionIndex + 1].category);
    }
  };

  const handlePrevious = () => {
    if (!isFirstQuestion) {
      setSelectedCategory(questions[currentQuestionIndex - 1].category);
    }
  };

  const handleCategorySelection = (category: string) => {
    setErrorMessage(null);
    setSelectedCategory(category);
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      console.log("Submitting answers: ", selectedAnswers);

      if (!isAuthenticated) {
        alert("Please log in.");
        setLoading(false);
        return;
      }

      const response = await axios.post(
        `${API_BASE_URL}/questions/submit`,
        { answers: selectedAnswers },
        {
          withCredentials: true,
        }
      );

      const { productIds } = response.data;

      localStorage.setItem("productIds", JSON.stringify(productIds));
      localStorage.setItem("quizAnswers", JSON.stringify(selectedAnswers));
      window.dispatchEvent(new Event("storage")); // To trigger the navbar to update

      navigate("/products/recommended", {
        state: { productIds, quizAnswers: selectedAnswers },
      });
    } catch (error) {
      console.error("Error submitting answers:", error);
      alert("There was an error submitting your answers. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center sm:min-h-screen items-center bg-slate-100 shadow-lg px-0 sm:px-4 md:px-0">
      {loading ? (
        <LoadingSpinner />
      ) : (
        selectedQuestion && ( //?
          <QuestionBox
            question={selectedQuestion}
            handleNext={handleNext}
            handlePrevious={handlePrevious}
            isLastQuestion={isLastQuestion}
            isFirstQuestion={isFirstQuestion}
            selectedAnswers={selectedAnswers}
            handleAnswerSelection={handleAnswerSelection}
            selectedCategory={selectedCategory}
            setSelectedCategory={handleCategorySelection}
            questions={questions}
            errorMessage={errorMessage}
            totalAnswersSelected={totalAnswersSelected}
            progressPercentage={progressPercentage}
            handleSubmit={handleSubmit}
            firstThreeAnswered={firstThreeAnswered}
            handleResetQuiz={handleResetQuiz}
          />
        )
      )}
    </div>
  );
};

export default Questions;
