import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ResetPassword from "../../src/pages/ResetPassword";
import { MemoryRouter } from "react-router-dom";
import {
  describe,
  it,
  beforeEach,
  afterEach,
  expect,
  vi,
  type Mock,
} from "vitest";
import axios from "axios";

// Create the mock outside to assert on it later
const mockNavigate = vi.fn();

// Manual mock of react-router-dom
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => ({ token: "test-token" }),
  };
});

vi.mock("axios");

describe("ResetPassword Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("renders form elements", () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    expect(screen.getByPlaceholderText("New password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Confirm password")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reset Password" })
    ).toBeInTheDocument();
  });

  it("shows error if passwords are empty", async () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(
        screen.getByText("Please enter the password in both fields.")
      ).toBeInTheDocument();
    });
  });

  it("shows error if passwords do not match", async () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("New password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    });
  });

  it("clears a previous success message when a subsequent submission fails", async () => {
    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    // 1) First submission: success
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      data: { message: "Password reset successful." },
    });

    fireEvent.change(screen.getByPlaceholderText("New password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "abc12345" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    expect(
      await screen.findByText("Password reset successful.")
    ).toBeInTheDocument();

    // 2) Second submission: fail (no response.message → generic)
    (axios.post as unknown as Mock).mockRejectedValueOnce(new Error("Nope"));

    // Submit again (inputs already set)
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(screen.getByText("Something went wrong.")).toBeInTheDocument();
      expect(screen.queryByText("Password reset successful.")).toBeNull(); // setMessage(null) executed
    });
  });

  it("shows the default success message when backend omits `data.message`", async () => {
    // Resolve without a message so the fallback path runs
    (axios.post as unknown as Mock).mockResolvedValueOnce({
      data: {},
    });

    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("New password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "abc12345" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    // Assert fallback text is rendered (covers the || branch on line 33)
    await waitFor(() => {
      expect(
        screen.getByText("Password reset successful.")
      ).toBeInTheDocument();
    });

    // (Optional) ensure we haven’t navigated yet; redirect happens after 3s
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("submits valid form and shows success", async () => {
    (axios.post as any).mockResolvedValue({
      data: { message: "Password reset successful." },
    });

    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("New password"), {
      target: { value: "mypassword" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "mypassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(
        screen.getByText("Password reset successful.")
      ).toBeInTheDocument();
    });
  });

  it("shows error if backend returns an error", async () => {
    (axios.post as any).mockRejectedValue({
      response: { data: { message: "Invalid or expired token." } },
    });

    render(
      <MemoryRouter>
        <ResetPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("New password"), {
      target: { value: "mypassword" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm password"), {
      target: { value: "mypassword" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Reset Password" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid or expired token.")).toBeInTheDocument();
    });
  });
});
