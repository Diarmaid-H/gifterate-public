let latestProps: any = {};
export const getLatestProps = () => latestProps;

// This must come AFTER the variable declaration above
vi.mock("../../src/components/AccountLayout", () => {
  return {
    __esModule: true,
    default: (props: any) => {
      latestProps = props;
      return (
        <div>
          {props.loading && <div>Loading...</div>}
          {props.error && <div>{props.error}</div>}
          <div>{props.user?.user_email}</div>
          <button onClick={props.handleLogout}>Logout</button>
          <div>Account Layout</div>
        </div>
      );
    },
  };
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import Account from "../../src/pages/Account";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import userEvent from "@testing-library/user-event";
import dotenv from "dotenv";

dotenv.config();

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("axios");

describe("Account Page", () => {
  const mockSetIsAuthenticated = vi.fn();

  const API_BASE_URL = process.env.VITE_API_BASE_URL || "/api";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not call API if not authenticated", () => {
    render(
      <MemoryRouter>
        <Account
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    expect(axios.get).not.toHaveBeenCalled();
  });

  it("fetches account info if authenticated", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "test@example.com", user_name: "John" },
    });

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(true);
      expect(screen.getByText("Account Layout")).toBeInTheDocument();
    });
  });

  it("updates user name and reflects it in local state", async () => {
    // 1) initial fetch -> Old Name
    (axios.get as any).mockResolvedValue({
      data: {
        user_email: "user@example.com",
        user_name: "Old Name",
        user_is_google_user: false,
      },
    });

    // 2) name update -> New Name
    (axios.put as any).mockResolvedValue({
      data: { user_name: "New Name" },
    });

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    // 3) wait for handler to be wired
    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdateName).toBe("function");
    });

    // 4) invoke handler directly
    await getLatestProps().handleUpdateName("New Name");

    // 5) request shape
    expect(axios.put).toHaveBeenCalledWith(
      `${API_BASE_URL}/account/name`,
      { user_name: "New Name" },
      { withCredentials: true }
    );

    // 6) state reflected in props passed to AccountLayout
    await waitFor(() => {
      expect(getLatestProps().user.user_name).toBe("New Name");
    });
  });

  it("does not update user name if not authenticated", async () => {
    render(
      <MemoryRouter>
        <Account
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    const props = getLatestProps();
    expect(props).toBeDefined();
    await props.handleUpdateName("Joe Soap");

    expect(axios.put).not.toHaveBeenCalled();
  });

  it("returns backend message when name update fails and logs error", async () => {
    // Make initial GET succeed so AccountLayout renders and props are wired
    (axios.get as any).mockResolvedValue({
      data: {
        user_email: "u@example.com",
        user_name: "Old",
        user_is_google_user: false,
      },
    });

    // Make the PUT reject with a backend message
    const err = { response: { data: { message: "Name too short" } } };
    (axios.put as any).mockRejectedValue(err);

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Account isAuthenticated={true} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    // Wait until the handler is available from the mocked AccountLayout
    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdateName).toBe("function");
    });

    // Call the handler and assert return + log
    const msg = await getLatestProps().handleUpdateName("x");
    expect(msg).toBe("Name too short");
    expect(consoleSpy).toHaveBeenCalledWith("Error updating name: ", err);

    consoleSpy.mockRestore();
  });

  it("updates user email and shows success message", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "old@example.com", user_name: "John" },
    });
    (axios.put as any).mockResolvedValue({
      data: { message: "Email updated successfully!" },
    });
    window.alert = vi.fn();

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdateEmail).toBe("function");
    });

    await getLatestProps().handleUpdateEmail("new@example.com");

    expect(axios.put).toHaveBeenCalledWith(
      `${API_BASE_URL}/account/email`,
      { user_email: "new@example.com" },
      { withCredentials: true }
    );

    expect(window.alert).toHaveBeenCalledWith("Email updated successfully!");
    // Banner is rendered from `emailUpdateMessage`
    await waitFor(() => {
      expect(
        screen.getByText("Email updated successfully!")
      ).toBeInTheDocument();
    });
  });

  it("does not update email if not authenticated", async () => {
    render(
      <MemoryRouter>
        <Account
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    const props = getLatestProps();
    expect(props).toBeDefined();
    await props.handleUpdateEmail("newemail@example.com");

    expect(axios.put).not.toHaveBeenCalled();
  });

  it("returns backend message when email update fails and logs error", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "old@example.com", user_is_google_user: false },
    });
    const err = { response: { data: { message: "Email already in use" } } };
    (axios.put as any).mockRejectedValue(err);
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Account isAuthenticated={true} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdateEmail).toBe("function");
    });

    const msg = await getLatestProps().handleUpdateEmail("new@example.com");
    expect(msg).toBe("Email already in use");
    expect(consoleSpy).toHaveBeenCalledWith("Error updating email ", err);

    consoleSpy.mockRestore();
  });

  it("updates user password when handleUpdatePassword is called", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "user@example.com", user_name: "John" },
    });
    (axios.put as any).mockResolvedValue({
      data: { message: "Password updated successfully" },
    });
    window.alert = vi.fn();

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdatePassword).toBe("function");
    });

    await getLatestProps().handleUpdatePassword(
      "oldPass123",
      "newSecurePassword123"
    );

    expect(axios.put).toHaveBeenCalledWith(
      `${API_BASE_URL}/account/password`,
      { currentPassword: "oldPass123", newPassword: "newSecurePassword123" },
      { withCredentials: true }
    );
    expect(window.alert).toHaveBeenCalledWith("Password updated successfully");
  });

  it("handles error when updating password fails", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "user@example.com", user_name: "John" },
    });

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    (axios.put as any).mockRejectedValue(new Error("Failed"));

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleUpdatePassword).toBe("function");
    });

    // Expect the handler to reject with the fallback message
    await expect(
      getLatestProps().handleUpdatePassword("old", "new")
    ).rejects.toThrow("Error updating password, please try again");

    expect(consoleSpy).toHaveBeenCalledWith(
      "Error updating password: ",
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });

  it("does not update password if not authenticated", async () => {
    render(
      <MemoryRouter>
        <Account
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    const props = getLatestProps();
    expect(props).toBeDefined();
    await props.handleUpdatePassword("password123");

    expect(axios.put).not.toHaveBeenCalled();
  });

  it("deletes account and navigates home", async () => {
    // Mock GET call
    (axios.get as any).mockResolvedValue({
      data: { user_email: "user@example.com", user_name: "John" },
    });

    (axios.delete as any).mockResolvedValue({});
    window.alert = vi.fn();

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleDeleteAccount).toBe("function");
    });

    await getLatestProps().handleDeleteAccount();

    expect(axios.delete).toHaveBeenCalledWith(
      `${API_BASE_URL}/account/delete`,
      { withCredentials: true }
    );

    expect(window.alert).toHaveBeenCalledWith("Account deleted successfully!");
    expect(mockSetIsAuthenticated).toHaveBeenCalledWith(false);
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("does not delete account if not authenticated", async () => {
    render(
      <MemoryRouter>
        <Account
          isAuthenticated={false}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    const props = getLatestProps();
    await props.handleDeleteAccount();

    expect(axios.delete).not.toHaveBeenCalled();
  });

  it("logs an error if deleting account fails", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "user@example.com", user_name: "John" },
    });
    (axios.delete as any).mockRejectedValue(new Error("Boom"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Account isAuthenticated={true} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleDeleteAccount).toBe("function");
    });

    await getLatestProps().handleDeleteAccount();

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error deleting account: ",
        expect.any(Error)
      );
    });

    consoleSpy.mockRestore();
  });

  it("handles 401 error by redirecting to login", async () => {
    (axios.get as any).mockRejectedValue({
      response: { status: 401 },
    });

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(false);
      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });
  });

  it("logs the user out, clears state, and navigates to login", async () => {
    // 1) Make the awaited POST resolve so the code after it runs
    (axios.post as any).mockResolvedValue({});

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    // 2) Click the Logout button (your mocked AccountLayout exposes it)
    fireEvent.click(screen.getByText("Logout"));

    // 3) Wait for the async handler to complete before asserting
    await waitFor(() => {
      expect(mockSetIsAuthenticated).toHaveBeenCalledWith(false);
      expect(mockNavigate).toHaveBeenCalledWith("/login");
    });

    // (Optional) also assert the request shape
    expect(axios.post).toHaveBeenCalledWith(
      `${API_BASE_URL}/auth/logout`,
      null,
      { withCredentials: true }
    );
  });

  it("logs an error if logout request fails", async () => {
    (axios.get as any).mockResolvedValue({
      data: { user_email: "user@example.com", user_name: "John" },
    });
    (axios.post as any).mockRejectedValue(new Error("Network"));
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <MemoryRouter>
        <Account isAuthenticated={true} setIsAuthenticated={vi.fn()} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(typeof getLatestProps().handleLogout).toBe("function");
    });

    await getLatestProps().handleLogout();

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error during logout: ",
        expect.any(Error)
      );
    });

    consoleSpy.mockRestore();
  });

  it("handles unexpected error and shows message", async () => {
    (axios.get as any).mockRejectedValue(new Error("Server error"));

    render(
      <MemoryRouter>
        <Account
          isAuthenticated={true}
          setIsAuthenticated={mockSetIsAuthenticated}
        />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("Could not load account details")
      ).toBeInTheDocument();
    });
  });
});
