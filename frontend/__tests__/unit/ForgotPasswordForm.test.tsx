import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ForgotPasswordForm from "../../src/components/ForgotPasswordForm";
import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

//  Mock axios POST
vi.mock("axios");
const mockedAxios = axios as unknown as {
  post: ReturnType<typeof vi.fn>;
};

describe("ForgotPasswordForm", () => {
  const API_BASE_URL = process.env.VITE_API_BASE_URL || "/api";

  const onCloseMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders email input and submit button", () => {
    render(<ForgotPasswordForm onClose={onCloseMock} />);
    expect(screen.getByPlaceholderText("Email address")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send reset link/i })
    ).toBeInTheDocument();
  });

  it("submits form and shows success message", async () => {
    mockedAxios.post.mockResolvedValueOnce({});

    render(<ForgotPasswordForm onClose={onCloseMock} />);
    const emailInput = screen.getByPlaceholderText("Email address");
    const submitButton = screen.getByRole("button", {
      name: /send reset link/i,
    });

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/auth/forgot-password`,
        {
          user_email: "test@example.com",
        }
      );
      expect(screen.getByText(/If this email exists/i)).toBeInTheDocument();
    });
  });

  it("shows error message when API call fails", async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error("API Error"));

    render(<ForgotPasswordForm onClose={onCloseMock} />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "error@example.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalled();
      expect(screen.getByText(/Something went wrong/i)).toBeInTheDocument();
    });
  });

  it("calls onClose when ✕ button is clicked", () => {
    render(<ForgotPasswordForm onClose={onCloseMock} />);
    fireEvent.click(screen.getByRole("button", { name: "✕" }));
    expect(onCloseMock).toHaveBeenCalled();
  });
});
