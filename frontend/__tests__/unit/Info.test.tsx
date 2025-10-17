import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import Info from "../../src/components/Info.tsx";

// Mock the navigate function from react-router-dom
const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock image import
vi.mock("../../src/assets/qa.png", () => ({
  default: "mocked-image-path.png",
}));

describe("Info component", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it("renders heading and paragraphs", () => {
    render(<Info />, { wrapper: MemoryRouter });

    expect(
      screen.getByText(/can't think of what to buy\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /we can help/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/if you struggle to come up with gift ideas/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/we're here to help/i)).toBeInTheDocument();
    expect(
      screen.getByText(/personalised list of potential gifts in seconds/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/complete our quick and easy questionnaire/i)
    ).toBeInTheDocument();
  });

  it("renders the image", () => {
    render(<Info />, { wrapper: MemoryRouter });

    const image = screen.getByRole("img");
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute("src", "mocked-image-path.png");
  });

  it("renders the Find Gifts button", () => {
    render(<Info />, { wrapper: MemoryRouter });

    const button = screen.getByRole("button", { name: /find gifts/i });
    expect(button).toBeInTheDocument();
  });

  it("navigates to /questions on button click", () => {
    render(<Info />, { wrapper: MemoryRouter });

    const button = screen.getByRole("button", { name: /find gifts/i });
    fireEvent.click(button);

    expect(mockNavigate).toHaveBeenCalledWith("/questions");
  });
});
