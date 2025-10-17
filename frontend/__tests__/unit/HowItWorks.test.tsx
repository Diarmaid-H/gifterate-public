import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import HowItWorks from "../../src/components/HowItWorks.tsx";

// Create mock function for navigation
const mockNavigate = vi.fn();

// Mock react-router-dom's useNavigate
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe("HowItWorks component", () => {
  beforeEach(() => {
    mockNavigate.mockReset();
  });

  it("renders main headings and steps", () => {
    render(<HowItWorks />, { wrapper: MemoryRouter });

    // Headings
    expect(screen.getByText(/want to know more/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /here's how it works/i })
    ).toBeInTheDocument();

    // Step labels
    expect(screen.getByText(/step 1/i)).toBeInTheDocument();
    expect(screen.getByText(/step 2/i)).toBeInTheDocument();
    expect(screen.getByText(/step 3/i)).toBeInTheDocument();
  });

  it("renders step descriptions", () => {
    render(<HowItWorks />, { wrapper: MemoryRouter });

    expect(
      screen.getByText(/click on the find gifts button below to sign in/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/answer a few short and simple questions/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/we will figure out the best gift ideas for you/i)
    ).toBeInTheDocument();
  });
});
