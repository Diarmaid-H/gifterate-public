// __tests__/unit/components/QuestionnaireInstructionsModal.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import QuestionnaireInstructionsModal from "../../src/components/QuestionnaireInstructionsModal";
import { describe, it, expect, vi } from "vitest";

const TITLE = /How to Use the Questionnaire/i;

describe("QuestionnaireInstructionsModal", () => {
  it("returns null when isOpen is false", () => {
    const onClose = vi.fn();
    const { queryByText } = render(
      <QuestionnaireInstructionsModal isOpen={false} onClose={onClose} />
    );
    expect(queryByText(TITLE)).toBeNull();
  });

  it("renders content when open", () => {
    const onClose = vi.fn();
    render(<QuestionnaireInstructionsModal isOpen={true} onClose={onClose} />);
    expect(screen.getByText(TITLE)).toBeInTheDocument();
    // A couple of list items to be sure it mounted correctly
    expect(
      screen.getByText(/Answer the first three questions/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Many questions allow multiple answers/i)
    ).toBeInTheDocument();
  });

  it("does not close when clicking inside the modal content", () => {
    const onClose = vi.fn();
    render(<QuestionnaireInstructionsModal isOpen={true} onClose={onClose} />);
    const inner = screen.getByText(TITLE).closest("div")!; // inner modal container
    fireEvent.click(inner); // this should be stopped by stopPropagation
    expect(onClose).not.toHaveBeenCalled();
  });

  it("closes when clicking the backdrop", () => {
    const onClose = vi.fn();
    const { container } = render(
      <QuestionnaireInstructionsModal isOpen={true} onClose={onClose} />
    );
    // Backdrop is the outer fixed container
    const backdrop = container.querySelector(
      "div.fixed.inset-0"
    ) as HTMLElement;
    expect(backdrop).toBeTruthy();
    fireEvent.click(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes when clicking the × button", () => {
    const onClose = vi.fn();
    render(<QuestionnaireInstructionsModal isOpen={true} onClose={onClose} />);
    const closeBtn = screen.getByRole("button", { name: "×" });
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
