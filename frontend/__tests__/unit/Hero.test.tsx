import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import Hero from "../../src/components/Hero.tsx";

const mockNavigate = vi.fn();

// Mock navigate from react-router-dom. This keeps all of the other exports as normal and just mocks useNavigate.
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock react-typed to prevent typing animation in tests
vi.mock("react-typed", () => ({
  ReactTyped: () => <span data-testid="typed-text">Typed Mock</span>,
}));

describe("Hero component", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it("renders heading and description", () => {
    render(<Hero />, { wrapper: MemoryRouter });

    expect(
      screen.getByRole("heading", { name: /gift buying made easy/i })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/find the perfect gift in minutes/i)
    ).toBeInTheDocument();

    expect(screen.getByTestId("typed-text")).toBeInTheDocument();
  });

  it("renders the Find Gifts button", () => {
    render(<Hero />, { wrapper: MemoryRouter });

    const button = screen.getByRole("button", { name: /find gifts/i });
    expect(button).toBeInTheDocument();
  });

  it("navigates to /questions when button is clicked", () => {
    render(<Hero />, { wrapper: MemoryRouter });
    const button = screen.getByRole("button", { name: /find gifts/i });
    button.click();
    expect(mockNavigate).toHaveBeenCalledWith("/questions");
  });
});
