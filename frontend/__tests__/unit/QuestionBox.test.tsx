// __tests__/unit/QuestionBox.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import QuestionBox from "../../src/components/QuestionBox";
import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";

// ── Setup: mock scrollIntoView (jsdom doesn't implement it)
beforeAll(() => {
  Object.defineProperty(window.HTMLElement.prototype, "scrollIntoView", {
    value: vi.fn(),
    writable: true,
  });
});

// ── Mock the modal so we can assert it opens/closes
vi.mock("../../src/components/QuestionnaireInstructionsModal", () => {
  return {
    default: ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) =>
      isOpen ? (
        <div role="dialog" aria-label="questionnaire-instructions">
          <button onClick={onClose}>Close</button>
        </div>
      ) : null,
  };
});

type Props = Parameters<typeof QuestionBox>[0];

const baseQuestions: Props["questions"] = [
  {
    id: 1,
    text: "What do they enjoy?",
    answers: ["Cooking", "Gaming", "Running"],
    category: "Hobbies",
    required: true,
    maxSelections: 1,
  },
  {
    id: 2,
    text: "Pick some traits",
    answers: ["Funny", "Practical", "Stylish"],
    category: "Personality",
    required: true,
    maxSelections: 2,
  },
  {
    id: 3,
    text: "What’s their style?",
    answers: ["Minimal", "Bold", "Classic"],
    category: "Style",
    // no required, explicit maxSelections:1 here in component file,
    // but we'll also test a fully "unbounded" question below
    maxSelections: 1,
  },
];

const makeProps = (overrides: Partial<Props> = {}): Props => ({
  question: baseQuestions[0],
  handleNext: vi.fn(),
  handlePrevious: vi.fn(),
  isLastQuestion: false,
  isFirstQuestion: false,
  selectedAnswers: { 1: [], 2: [], 3: [] },
  handleAnswerSelection: vi.fn(),
  selectedCategory: "Hobbies",
  setSelectedCategory: vi.fn(),
  questions: baseQuestions,
  errorMessage: null,
  progressPercentage: 40,
  handleSubmit: vi.fn(),
  firstThreeAnswered: false,
  totalAnswersSelected: 0,
  handleResetQuiz: vi.fn(),
  ...overrides,
});

describe("QuestionBox", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders question text and all answer buttons", () => {
    const props = makeProps();
    render(<QuestionBox {...props} />);

    expect(screen.getByText(/What do they enjoy\?/i)).toBeInTheDocument();
    props.question.answers.forEach((a) => {
      expect(screen.getByRole("button", { name: a })).toBeInTheDocument();
    });
  });

  it("calls handleAnswerSelection with (id, answer, isRequired)", () => {
    const props = makeProps();
    render(<QuestionBox {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "Gaming" }));
    expect(props.handleAnswerSelection).toHaveBeenCalledWith(1, "Gaming", true);
  });

  it("disables *other* answers once maxSelections is reached", () => {
    const props = makeProps({
      selectedAnswers: { 1: ["Cooking"], 2: [], 3: [] },
    });
    render(<QuestionBox {...props} />);

    expect(screen.getByRole("button", { name: "Gaming" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Running" })).toBeDisabled();
  });

  it("does NOT disable options when no maxSelections (non-required question without explicit limit)", () => {
    const unboundedQ = {
      id: 99,
      text: "Pick anything",
      answers: ["A", "B", "C"],
      category: "Extras",
      // required: false (implicit), no maxSelections provided
    };
    const props = makeProps({
      question: unboundedQ as any,
      questions: [...baseQuestions, unboundedQ as any],
      selectedAnswers: { 99: ["A", "B"] }, // already picked 2
      selectedCategory: "Extras",
    });
    render(<QuestionBox {...props} />);

    // With no maxSelections, the third option should remain enabled
    expect(screen.getByRole("button", { name: "C" })).not.toBeDisabled();
  });

  it("renders progress bar width and ARIA correctly and shows the total answers counter", () => {
    const props = makeProps({
      progressPercentage: 65,
      totalAnswersSelected: 7,
    });
    render(<QuestionBox {...props} />);

    const progress = screen.getByRole("progressbar");
    expect(progress).toHaveStyle({ width: "65%" });
    expect(progress).toHaveAttribute("aria-valuenow", "65");

    // Counter label on the right (7/16)
    expect(screen.getByText("7/16")).toBeInTheDocument();
  });

  it("chevron navigation calls handlers and hides appropriately at ends", () => {
    // middle state: both chevrons visible
    let props = makeProps();
    const { rerender } = render(<QuestionBox {...props} />);
    fireEvent.click(screen.getByRole("button", { name: ">" }));
    expect(props.handleNext).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "<" }));
    expect(props.handlePrevious).toHaveBeenCalled();

    // first question: no '<'
    props = makeProps({ isFirstQuestion: true });
    rerender(<QuestionBox {...props} />);
    expect(screen.queryByRole("button", { name: "<" })).toBeNull();

    // last question: no '>'
    props = makeProps({ isLastQuestion: true, isFirstQuestion: false });
    rerender(<QuestionBox {...props} />);
    expect(screen.queryByRole("button", { name: ">" })).toBeNull();
  });

  it("submit is grey until first three answered, then navy and calls handleSubmit", () => {
    let props = makeProps({ firstThreeAnswered: false });
    const { rerender } = render(<QuestionBox {...props} />);

    const submit = screen.getByTestId("submit-button");
    expect(submit.className).toContain("text-gray-600");
    fireEvent.click(submit);
    expect(props.handleSubmit).not.toHaveBeenCalled();

    // enable submit
    props = makeProps({ firstThreeAnswered: true });
    rerender(<QuestionBox {...props} />);

    const enabled = screen.getByTestId("submit-button");
    expect(enabled.className).toContain("bg-[#0a1931]");
    fireEvent.click(enabled);
    expect(props.handleSubmit).toHaveBeenCalled();
  });

  it("renders an error message when provided", () => {
    const props = makeProps({ errorMessage: "This is an error" });
    render(<QuestionBox {...props} />);
    expect(screen.getByText("This is an error")).toBeInTheDocument();
  });

  it("desktop: shows categories sidebar and triggers scrollIntoView for selectedCategory", () => {
    Object.defineProperty(window, "innerWidth", {
      value: 1200,
      writable: true,
      configurable: true,
    });

    const props = makeProps({
      selectedCategory: "Hobbies", // triggers the effect on mount
    });

    render(<QuestionBox {...props} />);
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Hobbies")).toBeInTheDocument();
    expect(screen.getByText("Personality")).toBeInTheDocument();
    expect(screen.getByText("Style")).toBeInTheDocument();

    // initial effect should have fired for the selectedCategory
    expect(
      window.HTMLElement.prototype.scrollIntoView as any
    ).toHaveBeenCalled();
  });

  it("mobile: shows category dropdown, opens it, allows selecting a category and closes list", () => {
    Object.defineProperty(window, "innerWidth", {
      value: 500,
      writable: true,
      configurable: true,
    });
    // fire resize so the effect sets mobile state
    window.dispatchEvent(new Event("resize"));

    const props = makeProps();
    render(<QuestionBox {...props} />);

    // Dropdown trigger
    const trigger = screen.getByRole("button", { name: /select category/i });
    expect(trigger).toBeInTheDocument();

    // Open
    fireEvent.click(trigger);
    const option = screen.getByText("Personality");
    expect(option).toBeInTheDocument();

    // Select a category: calls setter and closes dropdown
    fireEvent.click(option);
    expect(props.setSelectedCategory).toHaveBeenCalledWith("Personality");

    // List should close
    expect(screen.queryByText("Personality")).not.toBeInTheDocument();
  });

  it("desktop: reset button calls handleResetQuiz; mobile: reset button also calls it", () => {
    const handleResetQuiz = vi.fn();

    // Desktop render
    Object.defineProperty(window, "innerWidth", {
      value: 1200,
      writable: true,
      configurable: true,
    });
    const desktopProps = makeProps({ handleResetQuiz });
    const { rerender } = render(<QuestionBox {...desktopProps} />);

    // On desktop, buttons order is [info, reset]
    let resetBtn = screen.getByLabelText("reset");
    fireEvent.click(resetBtn); // reset
    expect(handleResetQuiz).toHaveBeenCalledTimes(1);

    // Switch to mobile and rerender with SAME handler reference
    Object.defineProperty(window, "innerWidth", {
      value: 500,
      writable: true,
      configurable: true,
    });
    window.dispatchEvent(new Event("resize"));

    const mobileProps = makeProps({ handleResetQuiz });
    rerender(<QuestionBox {...mobileProps} />);

    // On mobile, buttons order is [reset, info]
    fireEvent.click(resetBtn); // reset
    expect(handleResetQuiz).toHaveBeenCalledTimes(2);
  });

  it("opens the instructions modal via the info icon (desktop and mobile) and closes it", () => {
    // Desktop
    Object.defineProperty(window, "innerWidth", {
      value: 1200,
      writable: true,
      configurable: true,
    });

    const { rerender } = render(<QuestionBox {...makeProps()} />);

    // Desktop info icon
    fireEvent.click(screen.getByLabelText("Instructions"));
    expect(
      screen.getByRole("dialog", { name: "questionnaire-instructions" })
    ).toBeInTheDocument();

    // Close modal
    fireEvent.click(screen.getByText("Close"));
    expect(
      screen.queryByRole("dialog", { name: "questionnaire-instructions" })
    ).toBeNull();

    // Switch to mobile
    Object.defineProperty(window, "innerWidth", {
      value: 500,
      writable: true,
      configurable: true,
    });
    window.dispatchEvent(new Event("resize"));
    rerender(<QuestionBox {...makeProps()} />);

    // Mobile info icon (note the label change)
    fireEvent.click(screen.getByLabelText("Instructions-mobile"));
    expect(
      screen.getByRole("dialog", { name: "questionnaire-instructions" })
    ).toBeInTheDocument();
  });
});
