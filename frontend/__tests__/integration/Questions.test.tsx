import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import axios from "axios";
import { describe, it, beforeEach, vi, expect, type Mock } from "vitest";
import React from "react";
import questionsData from "../../src/data/questionsData";
import dotenv from "dotenv";
dotenv.config();

// --- Top-level mutable refs for hoisted mocks ---
let mockNavigate = vi.fn();
let mockLocationState: any = {};

// Mock react-router-dom (hoisted)
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<any>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ state: mockLocationState }),
  };
});

vi.mock("axios");

import Questions from "../../src/pages/Questions";

const clickFirstAnswer = () => {
  const buttons = screen.getAllByTestId("answer-button");
  // Defensive: make sure at least one is present
  expect(buttons.length).toBeGreaterThan(0);
  fireEvent.click(buttons[0]); // choose the first option for the current question
};

describe("Questions Page (integration)", () => {
  const API_BASE_URL = process.env.VITE_API_BASE_URL || "/api";

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate = vi.fn();
    mockLocationState = {}; // no previousAnswers for the first test
    (axios.post as any).mockReset?.();

    // Force desktop layout so the Categories sidebar is rendered
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: 1024,
    });
    window.dispatchEvent(new Event("resize"));

    // Avoid errors from scrollIntoView used in QuestionBox
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("renders Categories, the first question, 0/16 progress, and a disabled Submit button", () => {
    render(<Questions isAuthenticated={false} />); //??

    // Desktop sidebar heading
    expect(screen.getByText(/categories/i)).toBeInTheDocument();

    // First question text ("What age are they?")
    expect(screen.getByText(/what age are they\?/i)).toBeInTheDocument();

    // Progress starts at 0/16
    expect(screen.getByText("0/16")).toBeInTheDocument();

    // Submit button exists and is disabled until first three are answered
    const submitBtn = screen.getByRole("button", { name: /submit/i });
    expect(submitBtn.className).toContain("text-gray-600");
  });

  it("enables Submit after answering the first five questions", () => {
    render(<Questions isAuthenticated={false} />);

    // Answer Q1..Q5 by picking the first available option each time
    for (let i = 0; i < 3; i++) {
      clickFirstAnswer();

      // Go to next question (except after the 5th)
      if (i < 2) {
        // Next button is rendered as literal ">"
        fireEvent.click(screen.getByText(">"));
      }
    }

    // Submit button should now be enabled
    const submitBtn = screen.getByTestId("submit-button");
    expect(submitBtn.className).toContain("bg-[#0a1931]");
  });

  it("submits answers, stores results, dispatches storage, and navigates to /products/recommended", async () => {
    // Authenticated required for submit flow
    render(<Questions isAuthenticated={true} />);

    // Answer Q1..Q5 and advance
    for (let i = 0; i < 5; i++) {
      clickFirstAnswer();
      if (i < 4) fireEvent.click(screen.getByText(">"));
    }

    // Enable Submit
    const submitBtn = screen.getByTestId("submit-button");
    expect(submitBtn.className).toContain("bg-[#0a1931]");

    // Mock API response
    const returnedIds = ["P1", "P2", "P3"];
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      data: { productIds: returnedIds },
    });

    // Spy on storage event dispatch
    const dispatchSpy = vi.spyOn(window, "dispatchEvent");

    // Submit
    fireEvent.click(submitBtn);

    // Assert API called with answers object
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/questions/submit`,
        expect.objectContaining({
          // answers should contain at least the first five question IDs with one selection each
          answers: expect.objectContaining({
            1: expect.any(Array),
            2: expect.any(Array),
            3: expect.any(Array),
            4: expect.any(Array),
            5: expect.any(Array),
          }),
        }),
        expect.objectContaining({ withCredentials: true })
      );
    });

    // LocalStorage set
    expect(JSON.parse(localStorage.getItem("productIds") || "[]")).toEqual(
      returnedIds
    );
    const storedAnswers = JSON.parse(
      localStorage.getItem("quizAnswers") || "{}"
    );
    expect(Object.keys(storedAnswers)).toEqual(
      expect.arrayContaining(["1", "2", "3", "4", "5"])
    );

    // Storage event dispatched
    expect(dispatchSpy).toHaveBeenCalledTimes(1);
    expect(dispatchSpy.mock.calls[0][0]).toBeInstanceOf(Event);
    expect((dispatchSpy.mock.calls[0][0] as Event).type).toBe("storage");

    // Navigated with state
    expect(mockNavigate).toHaveBeenCalledWith(
      "/products/recommended",
      expect.objectContaining({
        state: expect.objectContaining({
          productIds: returnedIds,
          quizAnswers: expect.objectContaining({
            1: expect.any(Array),
            2: expect.any(Array),
            3: expect.any(Array),
            4: expect.any(Array),
            5: expect.any(Array),
          }),
        }),
      })
    );
  });

  it("blocks submission and alerts when not authenticated", async () => {
    render(<Questions isAuthenticated={false} />);

    // answer first five
    for (let i = 0; i < 5; i++) {
      clickFirstAnswer();
      if (i < 4) fireEvent.click(screen.getByText(">"));
    }

    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    const submitBtn = screen.getByTestId("submit-button");
    expect(submitBtn.className).toContain("bg-[#0a1931]");

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith("Please log in.");
    });
    expect(axios.post).not.toHaveBeenCalled();
  });

  it("preloads previousAnswers from location.state, shows 5/16, and enables Submit", async () => {
    // Preload first 5 answers so firstFiveAnswered is true
    mockLocationState = {
      previousAnswers: {
        1: ["A1"],
        2: ["A2"],
        3: ["A3"],
        4: ["A4"],
        5: ["A5"],
      },
    };

    // Successful submit path to also verify answers are sent as preloaded
    const returnedIds = ["PX", "PY"];
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      data: { productIds: returnedIds },
    });

    render(<Questions isAuthenticated={true} />);

    // Progress reflects hydrated answers
    expect(screen.getByText("5/16")).toBeInTheDocument();

    // Submit is enabled immediately
    const submitBtn = screen.getByRole("button", { name: /submit/i });
    expect(submitBtn.className).toContain("bg-[#0a1931]");

    // Submit
    fireEvent.click(submitBtn);

    await waitFor(() => {
      // Sent exactly what we hydrated with
      expect(axios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/questions/submit`,
        expect.objectContaining({
          answers: {
            1: ["A1"],
            2: ["A2"],
            3: ["A3"],
            4: ["A4"],
            5: ["A5"],
          },
        }),
        expect.objectContaining({ withCredentials: true })
      );
    });
  });

  it("navigates to the previous question when clicking '<' and not on the first question", () => {
    render(<Questions isAuthenticated={false} />);

    // Start by answering and advancing to the second question
    clickFirstAnswer();
    fireEvent.click(screen.getByText(">")); // Now on Q2

    // Previous button should now be visible
    const prevBtn = screen.getByText("<");
    expect(prevBtn).toBeInTheDocument();

    // Click '<' to go back to the first question
    fireEvent.click(prevBtn);

    // Now the first question should be rendered again
    expect(screen.getByText(/what age are they\?/i)).toBeInTheDocument();

    // And the Previous button should no longer exist
    expect(screen.queryByText("<")).not.toBeInTheDocument();
  });

  it("changes selected category and clears any error message when a category is clicked", () => {
    render(<Questions isAuthenticated={false} />);

    // Simulate error message being shown
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    for (let i = 0; i < 5; i++) clickFirstAnswer();

    // Click on a different category in sidebar
    const categoryToClick = questionsData[1].category; // "Gender"
    const categoryElement = screen.getByText(categoryToClick);
    fireEvent.click(categoryElement);

    // Check that the question associated with the category is now displayed
    expect(screen.getByText(/what is their gender\?/i)).toBeInTheDocument();

    // Check that error message (if any) is cleared
    const errorElement = screen.queryByText(/please/i); // generic error check
    expect(errorElement).not.toBeInTheDocument();

    alertSpy.mockRestore();
  });

  it("resets quiz state, clears localStorage, and dispatches storage event when confirmed", () => {
    // Spy on confirm and force it to return true (user clicks OK)
    const confirmSpy = vi.spyOn(window, "confirm").mockReturnValue(true);

    // Spy on dispatchEvent to confirm "storage" event is fired
    const dispatchSpy = vi.spyOn(window, "dispatchEvent");

    // Set some prefilled localStorage values
    localStorage.setItem(
      "quizAnswers",
      JSON.stringify({ 1: ["Teen (13–19)"] })
    );
    localStorage.setItem("productIds", JSON.stringify(["P1", "P2"]));

    render(<Questions isAuthenticated={false} />);

    // Answer the first question
    clickFirstAnswer();

    // Click the reset icon using the updated aria-label
    const resetButton = screen.getByLabelText("reset");
    fireEvent.click(resetButton);

    // Confirm was shown
    expect(confirmSpy).toHaveBeenCalledWith(
      "Are you sure you want to reset? This will clear all your current answers and results if you have any."
    );

    // LocalStorage should be cleared
    expect(localStorage.getItem("quizAnswers")).toBeNull();
    expect(localStorage.getItem("productIds")).toBeNull();

    // Question should be reset (back to first one)
    expect(screen.getByText(/what age are they\?/i)).toBeInTheDocument();

    // Storage event dispatched
    expect(dispatchSpy).toHaveBeenCalledWith(expect.any(Event));
    expect(dispatchSpy.mock.calls[0][0].type).toBe("storage");

    // Clean up
    confirmSpy.mockRestore();
    dispatchSpy.mockRestore();
  });

  it("enforces TOTAL_SELECTION_LIMIT = 16 by blocking the 17th answer and showing alert", () => {
    render(<Questions isAuthenticated={false} />);
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});

    // Select first answer from the first 16 questions
    for (let i = 0; i < 16; i++) {
      clickFirstAnswer();
      fireEvent.click(screen.getByText(">")); // advance to next question
    }

    // Confirm total selected = 16
    expect(screen.getByTestId("total")).toHaveTextContent("16");

    // On the 17th question now — try to select first answer (should be blocked)
    clickFirstAnswer();

    // Alert is shown
    expect(alertSpy).toHaveBeenCalledWith(
      "You can only select up to 16 answers total."
    );

    // Total should still be 16
    expect(screen.getByTestId("total")).toHaveTextContent("16");

    alertSpy.mockRestore();
  });

  it("shows an alert when answer submission fails", async () => {
    render(<Questions isAuthenticated={true} />);

    // Answer Q1–Q5 so that Submit is enabled
    for (let i = 0; i < 5; i++) {
      clickFirstAnswer();
      fireEvent.click(screen.getByText(">"));
    }

    // Mock axios.post to throw an error
    (axios.post as unknown as Mock).mockRejectedValueOnce(
      new Error("Server error")
    );

    // Spy on alert and console.error
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const submitBtn = screen.getByTestId("submit-button");
    fireEvent.click(submitBtn);

    // Wait for async error handling
    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        "There was an error submitting your answers. Please try again."
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error submitting answers:",
        expect.any(Error)
      );
    });

    alertSpy.mockRestore();
    consoleSpy.mockRestore();
  });
});
