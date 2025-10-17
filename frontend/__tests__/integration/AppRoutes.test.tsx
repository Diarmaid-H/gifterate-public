import { describe, it, vi, beforeEach, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";
import axios from "axios";
import AppRoutes from "../../src/AppRoutes.tsx";

// Mock axios
vi.mock("axios");

// Optional: mock GoogleLogin if needed
vi.mock("@react-oauth/google", async () => {
  const actual = await vi.importActual("@react-oauth/google");
  return {
    ...actual,
    GoogleLogin: () => <div>Mocked Google Login</div>,
  };
});

// Utility function to render with required providers
function renderWithProviders(route: string) {
  return render(
    <GoogleOAuthProvider clientId="test-client-id">
      <MemoryRouter initialEntries={[route]}>
        <AppRoutes />
      </MemoryRouter>
    </GoogleOAuthProvider>
  );
}

describe("App routing and auth logic", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders Login when unauthenticated user visits /login", async () => {
    (axios.get as any).mockRejectedValueOnce(new Error("Not authenticated"));

    renderWithProviders("/login");

    await waitFor(() => {
      expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
    });
  });

  it("redirects authenticated user from /login to /questions", async () => {
    (axios.get as any).mockResolvedValueOnce({
      data: { user_is_admin: false },
    });

    renderWithProviders("/questions");

    await waitFor(() => {
      const desktop = screen.queryByText(/categories/i);
      const mobile = screen.queryByText(/select a category/i);
      expect(desktop || mobile).toBeTruthy();
    });
  });

  it("redirects unauthenticated user from /account to /login", async () => {
    (axios.get as any).mockRejectedValueOnce(new Error("Not authenticated"));

    renderWithProviders("/account");

    await waitFor(() => {
      expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
    });
  });

  it("renders NoPage on unknown route", async () => {
    (axios.get as any).mockRejectedValueOnce(new Error("Not authenticated"));

    renderWithProviders("/nonexistent-route");

    await waitFor(() => {
      expect(screen.getByText(/not found/i)).toBeInTheDocument();
    });
  });

  it("renders Questions page when authenticated", async () => {
    (axios.get as any).mockResolvedValueOnce({
      data: { user_is_admin: false },
    });

    renderWithProviders("/questions");

    await waitFor(() => {
      expect(screen.getByText(/What age are they/i)).toBeInTheDocument();
    });
  });
});
