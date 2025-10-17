// __tests__/integration/SignUp.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignUp from "../../src/pages/SignUp";
import axios from "axios";
import { vi, describe, expect, beforeEach, it, type Mock } from "vitest";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock SignupForm with name/email/password + fieldErrors passthrough
vi.mock("../../src/components/SignupForm", () => ({
  default: ({
    handleSignUp,
    handleGoogleSignUp,
    fieldErrors,
  }: {
    handleSignUp: (email: string, password: string, name: string) => void;
    handleGoogleSignUp: (token: string) => void;
    fieldErrors: Record<string, string>;
  }) => {
    return (
      <div>
        <input placeholder="Enter your name" defaultValue="Test User" />
        <input placeholder="Enter your email" defaultValue="test@example.com" />
        <input placeholder="Enter your password" defaultValue="Password123!" />
        <button
          onClick={() =>
            handleSignUp("test@example.com", "Password123!", "Test User")
          }
        >
          Sign Up
        </button>
        <button onClick={() => handleGoogleSignUp("mock-google-token")}>
          Sign up with Google
        </button>
        <div data-testid="fieldErrors">{JSON.stringify(fieldErrors)}</div>
        <div>SignupForm</div>
      </div>
    );
  },
}));

// Stub SignUpConfirmation so we can assert it’s shown
vi.mock("../../src/components/SignUpConfirmation", () => ({
  default: () => (
    <div data-testid="signup-confirmation">SignUpConfirmation</div>
  ),
}));

vi.mock("axios");

describe("SignUp Page", () => {
  const mockSetIsAuthenticated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockReset();

    window.alert = vi.fn();
  });

  it("renders form elements", () => {
    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("SignupForm")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your name")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Enter your email")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Enter your password")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
  });

  it("submits form successfully and shows SignUpConfirmation (no navigate, no alert)", async () => {
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      data: { message: "Created" },
    });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    // Shows confirmation
    await waitFor(() => {
      expect(screen.getByTestId("signup-confirmation")).toBeInTheDocument();
    });

    // No immediate navigate or success alert for email/password flow
    expect(mockNavigate).not.toHaveBeenCalled();
    expect(window.alert).not.toHaveBeenCalled();
  });

  it("maps server name error to user_name field and alerts the message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce({
      response: { data: { message: "Name is required" } },
    });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Name is required");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({ user_name: "Name is required" });
    });
  });

  it("maps server email error to user_email field and alerts the message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce({
      response: { data: { message: "Email already in use" } },
    });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Email already in use");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({ user_email: "Email already in use" });
    });
  });

  it("maps server password error to user_password field and alerts the message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce({
      response: { data: { message: "Password too short" } },
    });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Password too short");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({ user_password: "Password too short" });
    });
  });

  it("keeps fieldErrors empty and alerts when backend message is not tied to a specific field", async () => {
    // Message has no 'name', 'email', or 'password'
    (axios.post as unknown as Mock).mockRejectedValueOnce({
      response: { data: { message: "Account creation blocked" } },
    });

    render(
      <MemoryRouter>
        <SignUp isAuthenticated={false} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      // Alert shows the backend message
      expect(window.alert).toHaveBeenCalledWith("Account creation blocked");

      // fieldErrors is cleared (covers lines 53–54)
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({});
    });

    // No navigation on error
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("shows generic error when backend has no response/message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce(new Error("Network"));

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Sign Up" }));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        "Something went wrong, please try again"
      );
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({});
    });
  });

  it("handles successful Google sign-up (alerts, sets auth, navigates)", async () => {
    (axios.post as unknown as Mock).mockResolvedValueOnce({ data: {} });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/sign up with google/i));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Signed up with Google!");
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
      expect(mockNavigate).toHaveBeenCalledWith("/questions");
    });
  });

  it("handles Google sign-up failure with specific message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce({
      response: { data: { message: "Google token invalid" } },
    });

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/sign up with google/i));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Google token invalid");
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  it("shows fallback error when Google signup fails without response message", async () => {
    (axios.post as unknown as Mock).mockRejectedValueOnce({}); // no response/message

    render(
      <MemoryRouter>
        <SignUp
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/sign up with google/i));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        "Something went wrong. Try again."
      );
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });
});
