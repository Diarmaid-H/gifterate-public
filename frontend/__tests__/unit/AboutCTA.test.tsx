// __tests__/unit/components/AboutCTA.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import AboutCTA from "../../src/components/AboutCTA";
import { vi, beforeEach, describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Hold a single navigate mock in module scope
const navigateMock = vi.fn();

// Properly mock react-router-dom once, returning our navigate mock
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe("AboutCTA", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders headings and calls navigate on button click", () => {
    render(
      <MemoryRouter>
        <AboutCTA />
      </MemoryRouter>
    );

    // Headings render
    expect(
      screen.getByText(/Ready to find the perfect gift\?/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Start your journey with Gifterate today/i)
    ).toBeInTheDocument();

    // Click CTA -> navigate('/questions')
    fireEvent.click(
      screen.getByRole("button", { name: /Start Finding Gifts/i })
    );
    expect(navigateMock).toHaveBeenCalledWith("/questions");
  });
});
