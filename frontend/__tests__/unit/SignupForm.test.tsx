import { render, screen, fireEvent } from "@testing-library/react";
import SignupForm from "../../src/components/SignupForm";
import { describe, it, vi, beforeEach, expect } from "vitest";
import { BrowserRouter } from "react-router-dom";

// Mock GoogleLogin
vi.mock("@react-oauth/google", () => ({
  GoogleLogin: ({ onSuccess }: any) => (
    <button onClick={() => onSuccess({ credential: "mock-token" })}>
      Sign up with Google
    </button>
  ),
}));

// Mock GoogleLogin with both success & error buttons
vi.mock("@react-oauth/google", () => ({
  GoogleLogin: ({ onSuccess, onError }: any) => (
    <div>
      <button onClick={() => onSuccess({ credential: "mock-token" })}>
        Sign up with Google
      </button>
      <button onClick={() => onError?.()}>Google Error</button>
    </div>
  ),
}));

// Spy-able navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<any>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockHandleSignUp = vi.fn();
const mockHandleGoogleSignUp = vi.fn();
const mockSetSignedUp = vi.fn();

const fieldErrors = {};

const renderComponent = () =>
  render(
    <BrowserRouter>
      <SignupForm
        handleSignUp={mockHandleSignUp}
        handleGoogleSignUp={mockHandleGoogleSignUp}
        setSignedUp={mockSetSignedUp}
        fieldErrors={fieldErrors}
      />
    </BrowserRouter>
  );

describe("SignupForm Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all form fields and buttons", () => {
    renderComponent();

    expect(
      screen.getByPlaceholderText(/enter your first name/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/enter your email/i)
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText(/enter your password/i)
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Up" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Sign up with Google" })
    ).toBeInTheDocument();
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
    expect(screen.getByText(/sign in/i)).toBeInTheDocument();
  });

  it("calls handleSignUp with correct name, email and password", () => {
    renderComponent();

    const nameInput = screen.getByPlaceholderText(/enter your first name/i);
    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const signUpButton = screen.getByRole("button", { name: "Sign Up" });

    fireEvent.change(nameInput, { target: { value: "TestUser" } });
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "testpass123" } });
    fireEvent.click(signUpButton);

    expect(mockHandleSignUp).toHaveBeenCalledWith(
      "test@example.com",
      "testpass123",
      "TestUser"
    );
  });

  it("calls handleGoogleSignUp with Google token", () => {
    renderComponent();

    const googleButton = screen.getByText(/sign up with google/i);
    fireEvent.click(googleButton);

    expect(mockHandleGoogleSignUp).toHaveBeenCalledWith("mock-token");
  });

  it("navigates to login page when Sign in is clicked", () => {
    renderComponent();

    const signInButton = screen.getByText(/sign in/i);
    fireEvent.click(signInButton);

    // We can't assert URL changes directly here without mocking `useNavigate`
    // But we can spy on navigation in an integration test
    // For now, just ensure the button is clickable without errors
    expect(mockNavigate).toHaveBeenCalledWith("/login");
  });

  it("toggles password visibility when (Show)/(Hide) is clicked", () => {
    renderComponent();

    const input = screen.getByPlaceholderText(
      /enter your password/i
    ) as HTMLInputElement;
    expect(input).toHaveAttribute("type", "password");

    const showBtn = screen.getByRole("button", { name: /\(show\)/i });
    fireEvent.click(showBtn);

    expect(input).toHaveAttribute("type", "text");

    const hideBtn = screen.getByRole("button", { name: /\(hide\)/i });
    fireEvent.click(hideBtn);

    expect(input).toHaveAttribute("type", "password");
  });

  // it("opens Terms & Conditions modal and closes it", () => {
  //   renderComponent();

  //   // Open
  //   screen.getByRole("button", { name: /terms & conditions/i }).click();
  //   expect(
  //     screen.getByRole("dialog", { name: /terms & conditions/i })
  //   ).toBeInTheDocument();

  //   // Close via the × button
  //   screen.getByRole("button", { name: /×/ }).click();

  //   expect(
  //     screen.queryByRole("dialog", { name: /terms & conditions/i })
  //   ).not.toBeInTheDocument();
  // });

  it("handles Google signup success and error", () => {
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});
    renderComponent();

    // success
    screen.getByRole("button", { name: /sign up with google/i }).click();
    expect(mockHandleGoogleSignUp).toHaveBeenCalledWith("mock-token");

    // error
    screen.getByText(/google error/i).click();
    expect(alertSpy).toHaveBeenCalledWith(
      "Google sign-in failed. Please try again."
    );

    alertSpy.mockRestore();
  });

  it("renders field error messages and red borders when fieldErrors are provided", () => {
    const fieldErrors = {
      user_name: "Name is required",
      user_email: "Invalid email",
      user_password: "Weak password",
    };

    render(
      <BrowserRouter>
        <SignupForm
          handleSignUp={mockHandleSignUp}
          handleGoogleSignUp={mockHandleGoogleSignUp}
          setSignedUp={mockSetSignedUp}
          fieldErrors={fieldErrors}
        />
      </BrowserRouter>
    );

    // Messages
    expect(screen.getByText("Name is required")).toBeInTheDocument();
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
    expect(screen.getByText("Weak password")).toBeInTheDocument();

    // Borders are conditional in className; just accessing those elements executes the branch
    const nameInput = screen.getByPlaceholderText(/enter your first name/i);
    const emailInput = screen.getByPlaceholderText(/enter your email/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);

    expect(nameInput.className).toMatch(/border-red-500/);
    expect(emailInput.className).toMatch(/border-red-500/);
    expect(passwordInput.className).toMatch(/border-red-500/);
  });
});
