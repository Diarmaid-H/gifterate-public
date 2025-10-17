import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "../../src/pages/Login";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import { vi, describe, expect, beforeEach, it } from "vitest";

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Mock LoginForm
vi.mock("../../src/components/LoginForm", () => ({
  default: ({
    onForgotPassword,
    handleGoogleLogin,
    handleLogin,
    fieldErrors,
  }: any) => (
    <div>
      <button onClick={() => handleGoogleLogin("mock-token")}>
        Google Login
      </button>
      <button onClick={onForgotPassword}>Forgot Password</button>
      <button onClick={() => handleLogin("test@example.com", "secret")}>
        Email Login
      </button>
      <div data-testid="fieldErrors">{JSON.stringify(fieldErrors)}</div>
      <div>LoginForm</div>
    </div>
  ),
}));

// Mock ForgotPasswordForm
vi.mock("../../src/components/ForgotPasswordForm", () => ({
  default: ({ onClose }: any) => (
    <div>
      <button onClick={onClose}>Close Forgot</button>
      <div>ForgotPasswordForm</div>
    </div>
  ),
}));

vi.mock("axios");

describe("Login Page", () => {
  const mockSetIsAuthenticated = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects to /questions if already authenticated", () => {
    render(
      <MemoryRouter>
        <Login
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    expect(screen.queryByText("LoginForm")).not.toBeInTheDocument();
  });

  it("renders LoginForm by default", () => {
    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    expect(screen.getByText("LoginForm")).toBeInTheDocument();
  });

  it("shows verified banner when ?verified=true is present", () => {
    render(
      <MemoryRouter initialEntries={["/login?verified=true"]}>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );
    expect(
      screen.getByText("Your account has been verified! You can now log in.")
    ).toBeInTheDocument();
  });

  it("shows ForgotPasswordForm when 'Forgot Password' is clicked", () => {
    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Forgot Password"));
    expect(screen.getByText("ForgotPasswordForm")).toBeInTheDocument();
  });

  it("returns to LoginForm when 'Close Forgot' is clicked", async () => {
    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Forgot Password"));
    expect(screen.getByText("ForgotPasswordForm")).toBeInTheDocument();

    fireEvent.click(screen.getByText("Close Forgot"));

    await waitFor(() => {
      expect(screen.getByText("LoginForm")).toBeInTheDocument();
    });
  });

  it("handles successful Google login", async () => {
    (axios.post as any).mockResolvedValue({});

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Google Login"));

    await waitFor(() => {
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
      expect(mockNavigate).toHaveBeenCalledWith("/questions");
    });
  });

  it("handles failed Google login", async () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    window.alert = vi.fn();

    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Invalid token" } },
    });

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Google Login"));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Invalid token");
      expect(consoleSpy).toHaveBeenCalled();
    });

    consoleSpy.mockRestore();
  });

  it("handles successful email/password login", async () => {
    (axios.post as any).mockResolvedValue({});

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
      expect(mockNavigate).toHaveBeenCalledWith("/questions");
    });
  });

  it("sets both field errors when credentials are invalid", async () => {
    window.alert = vi.fn();
    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Email or password is invalid" } },
    });

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Email or password is invalid");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({
        user_email: "Email or password is invalid",
        user_password: "Email or password is invalid",
      });
    });
  });

  it("sets email field error when server message mentions email", async () => {
    window.alert = vi.fn();
    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Email not found" } },
    });

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Email not found");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({ user_email: "Email not found" });
    });
  });

  it("sets password field error when server message mentions password", async () => {
    window.alert = vi.fn();
    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Password too short" } },
    });

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Password too short");
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({ user_password: "Password too short" });
    });
  });

  it("clears field errors for server messages that don't mention email or password", async () => {
    window.alert = vi.fn();
    // Message exists, but doesn't contain 'email' or 'password'
    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Account locked" } },
    });

    render(
      <MemoryRouter>
        <Login isAuthenticated={false} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      // Alerts with the server message
      expect(window.alert).toHaveBeenCalledWith("Account locked");
      // fieldErrors should be cleared {}
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({});
    });
  });

  it("shows generic error when no response/message is present", async () => {
    window.alert = vi.fn();
    // Simulate network error / unknown shape
    (axios.post as any).mockRejectedValue(new Error("Network down"));

    render(
      <MemoryRouter>
        <Login
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText("Email Login"));

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith(
        "Something went wrong, please try again"
      );
      // fieldErrors should be {} in this fallback path
      const errs = JSON.parse(
        screen.getByTestId("fieldErrors").textContent || "{}"
      );
      expect(errs).toEqual({});
    });
  });
});
