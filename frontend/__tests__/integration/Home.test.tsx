import { render, screen } from "@testing-library/react";
import { vi, describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Home from "../../src/pages/Home";

describe("Home Page", () => {
  it("renders all main sections", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    // Add safe text-based assertions
    expect(screen.getByText(/how it works/i)).toBeInTheDocument();
    expect(screen.getByText(/think of what to buy/i)).toBeInTheDocument();
  });
});
