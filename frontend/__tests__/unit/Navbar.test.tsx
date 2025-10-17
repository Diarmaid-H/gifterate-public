import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Navbar from "../../src/components/Navbar.tsx";

describe("Navbar", () => {
  const setup = (isAuthenticated: boolean | null) => {
    return render(
      <MemoryRouter>
        <Navbar isAuthenticated={isAuthenticated} />
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders Home, Login, Find Gifts links when not authenticated", () => {
    setup(false);
    expect(screen.getAllByText(/home/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/login/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/find gifts/i).length).toBeGreaterThan(0);
  });

  it("renders Account instead of Login when authenticated", () => {
    setup(true);
    expect(screen.getAllByText(/account/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/login/i)).not.toBeInTheDocument();
  });

  it("renders My Results if productIds exist in localStorage", () => {
    localStorage.setItem("productIds", JSON.stringify(["1", "2", "3"]));
    setup(true);
    expect(screen.getAllByText(/my results/i).length).toBeGreaterThan(0);
  });

  it("does not render My Results if productIds are not in localStorage", () => {
    setup(true);
    expect(screen.queryByText(/my results/i)).not.toBeInTheDocument();
  });

  it("reacts to storage events for productIds (shows/hides 'My Results')", async () => {
    localStorage.removeItem("productIds");
    setup(true); // render with isAuthenticated = true

    // Initially hidden
    expect(screen.queryAllByRole("link", { name: /my results/i })).toHaveLength(
      0
    );

    // ➜ simulate "another tab" adding productIds
    localStorage.setItem("productIds", JSON.stringify(["1", "2"]));
    window.dispatchEvent(new Event("storage")); // payload not needed

    // Wait until both desktop + mobile links appear (jsdom doesn’t apply CSS to hide one)
    await waitFor(() =>
      expect(
        screen.queryAllByRole("link", { name: /my results/i }).length
      ).toBeGreaterThanOrEqual(1)
    );

    // simulate "another tab" removing productIds
    localStorage.removeItem("productIds");
    window.dispatchEvent(new Event("storage"));

    // Wait until they’re gone
    await waitFor(() =>
      expect(
        screen.queryAllByRole("link", { name: /my results/i })
      ).toHaveLength(0)
    );
  });

  it("toggles mobile menu when icon is clicked", () => {
    setup(false);
    const menuToggle = screen.getByTestId("mobile-nav-toggle");
    fireEvent.click(menuToggle);

    // After clicking, both mobile + desktop "Home" links are present
    expect(screen.getAllByText(/home/i).length).toBeGreaterThan(1);
  });

  it("closes the mobile menu on resize to >= 768px", async () => {
    setup(false);

    // Open the mobile menu
    fireEvent.click(screen.getByTestId("mobile-nav-toggle"));

    // Grab the actual sliding panel:
    // <div> that wraps the <h1>Gifterate</h1> inside the drawer.
    const h1InPanel = screen
      .getAllByText(/gifterate/i)
      .find((el) => el.tagName === "H1") as HTMLElement;
    const mobilePanel = h1InPanel.parentElement as HTMLElement;

    // Sanity: opened => left-0
    expect(mobilePanel.className).toMatch(/left-0/);

    // Simulate desktop resize
    Object.defineProperty(window, "innerWidth", {
      value: 1024,
      writable: true,
    });
    window.dispatchEvent(new Event("resize"));

    // Wait for the effect to run and state to update
    await waitFor(() => {
      expect(mobilePanel.className).toMatch(/left-\[-100%]/);
    });
  });
});
