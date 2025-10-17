import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LoginForm from "../../src/components/LoginForm";
import { BrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

// Wrap with GoogleOAuthProvider and Router
const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <GoogleOAuthProvider clientId="test-client-id">
      <BrowserRouter>{ui}</BrowserRouter>
    </GoogleOAuthProvider>
  );
};

vi.mock("@react-oauth/google", () => {
  return {
    GoogleOAuthProvider: ({ children }: { children: React.ReactNode }) => (
      <div>{children}</div>
    ),
    GoogleLogin: ({ onSuccess, onError }: any) => (
      <div>
        <button onClick={() => onSuccess({ credential: "token123" })}>
          Mock Google Success
        </button>
        <button onClick={() => onError()}>Mock Google Error</button>
      </div>
    ),
  };
});

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<any>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate, // <-- spy this
  };
});

const mockSetIsAuthenticated = vi.fn();
const mockOnForgotPassword = vi.fn();
const mockHandleLogin = vi.fn();
const mockHandleGoogleLogin = vi.fn();

let fieldErrors: { [key: string]: string } = {};

beforeEach(() => {
  vi.clearAllMocks();
  fieldErrors = {};
});

describe("LoginForm", () => {
  it("renders input fields and buttons", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={mockSetIsAuthenticated}
        onForgotPassword={mockOnForgotPassword}
        handleLogin={mockHandleLogin}
        handleGoogleLogin={mockHandleGoogleLogin}
        fieldErrors={fieldErrors}
      />
    );

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /forgot password/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
  });

  it("calls onForgotPassword when forgot password button is clicked", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={mockSetIsAuthenticated}
        onForgotPassword={mockOnForgotPassword}
        handleLogin={mockHandleLogin}
        handleGoogleLogin={mockHandleGoogleLogin}
        fieldErrors={fieldErrors}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /forgot password/i }));
    expect(mockOnForgotPassword).toHaveBeenCalledTimes(1);
  });

  it("lets user type email and password", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={mockSetIsAuthenticated}
        onForgotPassword={mockOnForgotPassword}
        handleLogin={mockHandleLogin}
        handleGoogleLogin={mockHandleGoogleLogin}
        fieldErrors={fieldErrors}
      />
    );

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "secret" } });

    expect(emailInput).toHaveValue("test@example.com");
    expect(passwordInput).toHaveValue("secret");
  });

  describe("LoginForm", () => {
    it("calls handleLogin with email and password on form submit", () => {
      renderWithProviders(
        <LoginForm
          setIsAuthenticated={vi.fn()}
          onForgotPassword={vi.fn()}
          handleLogin={mockHandleLogin}
          handleGoogleLogin={vi.fn()}
          fieldErrors={{}}
        />
      );

      // Fill in email and password fields
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: "test@example.com" },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: "Secret123!" },
      });

      // Submit the form
      fireEvent.submit(screen.getByRole("button", { name: /sign in/i }));

      // Assert handleLogin was called with the correct arguments
      expect(mockHandleLogin).toHaveBeenCalledWith(
        "test@example.com",
        "Secret123!"
      );
    });
  });

  it("toggles password visibility when Show/Hide is clicked", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={vi.fn()}
        onForgotPassword={vi.fn()}
        handleLogin={vi.fn()}
        handleGoogleLogin={vi.fn()}
        fieldErrors={{}}
      />
    );

    const passwordInput = screen.getByLabelText(
      /password/i
    ) as HTMLInputElement;

    // initial: hidden
    expect(passwordInput).toHaveAttribute("type", "password");
    const showBtn = screen.getByRole("button", { name: /\(show\)/i });
    expect(showBtn).toBeInTheDocument();

    // click -> show
    fireEvent.click(showBtn);
    expect(passwordInput).toHaveAttribute("type", "text");
    const hideBtn = screen.getByRole("button", { name: /\(hide\)/i });
    expect(hideBtn).toBeInTheDocument();

    // click again -> hide
    fireEvent.click(hideBtn);
    expect(passwordInput).toHaveAttribute("type", "password");
    expect(
      screen.getByRole("button", { name: /\(show\)/i })
    ).toBeInTheDocument();
  });

  it("navigates to /signup when 'Sign up' is clicked", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={vi.fn()}
        onForgotPassword={vi.fn()}
        handleLogin={vi.fn()}
        handleGoogleLogin={vi.fn()}
        fieldErrors={{}}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /sign up/i }));
    expect(mockNavigate).toHaveBeenCalledWith("/signup");
  });

  it("handles Google login success and error", () => {
    const mockHandleGoogleLogin = vi.fn();
    const alertSpy = vi.spyOn(window, "alert").mockImplementation(() => {});

    renderWithProviders(
      <LoginForm
        setIsAuthenticated={vi.fn()}
        onForgotPassword={vi.fn()}
        handleLogin={vi.fn()}
        handleGoogleLogin={mockHandleGoogleLogin}
        fieldErrors={{}}
      />
    );

    // success path
    fireEvent.click(screen.getByText(/mock google success/i));
    expect(mockHandleGoogleLogin).toHaveBeenCalledWith("token123");

    // error path
    fireEvent.click(screen.getByText(/mock google error/i));
    expect(alertSpy).toHaveBeenCalledWith("Google sign-in failed");

    alertSpy.mockRestore();
  });

  it("renders field error messages from props", () => {
    renderWithProviders(
      <LoginForm
        setIsAuthenticated={vi.fn()}
        onForgotPassword={vi.fn()}
        handleLogin={vi.fn()}
        handleGoogleLogin={vi.fn()}
        fieldErrors={{
          user_email: "Email or password is invalid",
          user_password: "Email or password is invalid",
        }}
      />
    );

    expect(
      screen.getAllByText("Email or password is invalid").length
    ).toBeGreaterThan(0);
  });
});
