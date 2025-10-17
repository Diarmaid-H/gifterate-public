import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AccountLayout from "../../src/components/AccountLayout.tsx";
import { describe, it, expect, vi, beforeEach } from "vitest";

// 🧪 Unit Test: AccountLayout - Update Name
describe("AccountLayout", () => {
  const mockUser = { user_email: "test@example.com", user_name: "TestUser" };

  const mockHandlers = {
    handleUpdateName: vi.fn().mockResolvedValue(null),
    handleUpdateEmail: vi.fn().mockResolvedValue(null),
    handleUpdatePassword: vi.fn(),
    handleLogout: vi.fn(),
    handleDeleteAccount: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders user name and email", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    expect(screen.getByText(/Account first name/i)).toBeInTheDocument();
    expect(screen.getByText(/Account email/i)).toBeInTheDocument();
    expect(screen.getByText(mockUser.user_email)).toBeInTheDocument();
    expect(screen.getByText(mockUser.user_name)).toBeInTheDocument();
  });

  it("shows loading message when loading is true", () => {
    render(
      <AccountLayout
        user={null}
        loading={true}
        error={null}
        {...mockHandlers}
      />
    );
    expect(screen.getByText(/Loading account details/i)).toBeInTheDocument();
  });

  it("shows error message when error is provided", () => {
    render(
      <AccountLayout
        user={null}
        loading={false}
        error="Something went wrong"
        {...mockHandlers}
      />
    );
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("calls handleUpdateName with the entered name", async () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.change(screen.getByPlaceholderText("Enter your first name"), {
      target: { value: "NewName" },
    });
    fireEvent.click(screen.getByText("Update name"));

    await waitFor(() =>
      expect(mockHandlers.handleUpdateName).toHaveBeenCalledWith("NewName")
    );
  });

  it("renders a name error if handler returns an error string", async () => {
    mockHandlers.handleUpdateName.mockResolvedValueOnce("Invalid name");

    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your first name"), {
      target: { value: "x" },
    });
    fireEvent.click(screen.getByText("Update name"));

    expect(await screen.findByText("Invalid name")).toBeInTheDocument();
  });

  it("calls handleUpdateEmail with the entered email", async () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    const emailInput = screen.getByPlaceholderText(
      "Enter your email"
    ) as HTMLInputElement;
    fireEvent.change(emailInput, { target: { value: "new@example.com" } });
    fireEvent.click(screen.getByText("Update email"));

    await waitFor(() =>
      expect(mockHandlers.handleUpdateEmail).toHaveBeenCalledWith(
        "new@example.com"
      )
    );

    // on success, the component clears the field
    await waitFor(() => expect(emailInput.value).toBe(""));
  });

  it("renders an email error if handler returns an error string", async () => {
    mockHandlers.handleUpdateEmail.mockResolvedValueOnce(
      "Invalid email provided."
    );

    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    fireEvent.change(screen.getByPlaceholderText("Enter your email"), {
      target: { value: "bad" },
    });
    fireEvent.click(screen.getByText("Update email"));

    expect(
      await screen.findByText("Invalid email provided.")
    ).toBeInTheDocument();
  });

  it("shows error if current password is missing", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    // Don't enter current password
    fireEvent.change(screen.getByPlaceholderText("Enter new password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm new password"), {
      target: { value: "abc12345" },
    });
    fireEvent.click(screen.getByText("Update password"));

    expect(
      screen.getByText("Please enter your current password.")
    ).toBeInTheDocument();
  });

  it("shows error if passwords do not match", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.change(screen.getByPlaceholderText("Enter current password"), {
      target: { value: "current123!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter new password"), {
      target: { value: "abc12345" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm new password"), {
      target: { value: "different" },
    });
    fireEvent.click(screen.getByText("Update password"));

    expect(screen.getByText("Passwords do not match!")).toBeInTheDocument();
  });

  it("shows an error when handleUpdatePassword rejects", async () => {
    const mockHandlers = {
      handleUpdateName: vi.fn(),
      handleUpdateEmail: vi.fn(),
      // Force the catch block to run:
      handleUpdatePassword: vi
        .fn()
        .mockRejectedValue(new Error("Current password is incorrect")),
      handleLogout: vi.fn(),
      handleDeleteAccount: vi.fn(),
    };

    render(
      <AccountLayout
        user={{ user_email: "test@example.com", user_name: "Test User" }}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    // Fill out the password fields so we bypass the early validation returns
    fireEvent.change(screen.getByPlaceholderText("Enter current password"), {
      target: { value: "oldPass1!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter new password"), {
      target: { value: "NewPass123!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm new password"), {
      target: { value: "NewPass123!" },
    });

    fireEvent.click(screen.getByText("Update password"));

    // The error message comes from error.message in the catch block
    expect(
      await screen.findByText("Current password is incorrect")
    ).toBeInTheDocument();

    // And the handler was called with current + new password
    expect(mockHandlers.handleUpdatePassword).toHaveBeenCalledWith(
      "oldPass1!",
      "NewPass123!"
    );
  });

  it("calls handleUpdatePassword with current + new password and shows success", async () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    fireEvent.change(screen.getByPlaceholderText("Enter current password"), {
      target: { value: "currPass1!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Enter new password"), {
      target: { value: "NewPass1!" },
    });
    fireEvent.change(screen.getByPlaceholderText("Confirm new password"), {
      target: { value: "NewPass1!" },
    });
    fireEvent.click(screen.getByText("Update password"));

    await waitFor(() =>
      expect(mockHandlers.handleUpdatePassword).toHaveBeenCalledWith(
        "currPass1!",
        "NewPass1!"
      )
    );

    // success badge
    expect(
      await screen.findByText("Password updated successfully!")
    ).toBeInTheDocument();
  });

  it("calls handleLogout when logout button is clicked", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
    expect(mockHandlers.handleLogout).toHaveBeenCalled();
  });

  it("shows delete confirmation modal", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
  });

  it("calls handleDeleteAccount when confirm is clicked", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    fireEvent.click(screen.getByText("Confirm"));
    expect(mockHandlers.handleDeleteAccount).toHaveBeenCalled();
  });

  it("closes confirmation modal on cancel", () => {
    render(
      <AccountLayout
        user={mockUser}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));
    fireEvent.click(screen.getByText("Cancel"));
    expect(screen.queryByText("Are you sure?")).not.toBeInTheDocument();
  });

  it("hides email/password change for Google users and shows note", () => {
    render(
      <AccountLayout
        user={{ ...mockUser, user_is_google_user: true }}
        loading={false}
        error={null}
        {...mockHandlers}
      />
    );

    // email input & update button are not rendered
    expect(
      screen.queryByPlaceholderText("Enter your email")
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Update email")).not.toBeInTheDocument();

    // password inputs are not rendered
    expect(
      screen.queryByPlaceholderText("Enter current password")
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Update password")).not.toBeInTheDocument();

    // note is rendered
    expect(
      screen.getByText(
        /Your email is linked to your Google account and cannot be changed/i
      )
    ).toBeInTheDocument();
  });
});
