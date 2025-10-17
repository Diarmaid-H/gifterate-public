// __tests__/unit/components/HomeCTA.test.tsx
import { render, screen, fireEvent } from "@testing-library/react";
import HomeCTA from "../../src/components/HomeCTA";
import { vi, beforeEach, describe, it, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";

// Shared navigate mock captured by the vi.mock factory
const navigateMock = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<typeof import("react-router-dom")>(
    "react-router-dom"
  );
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

describe("HomeCTA", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders headings and calls navigate on button click", () => {
    render(
      <MemoryRouter>
        <HomeCTA />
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
