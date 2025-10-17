import { useState } from "react";
import Button from "./Button";

interface AccountLayoutProps {
  user: {
    user_email: string;
    user_name?: string;
    user_is_google_user?: boolean;
  } | null;
  handleUpdateName: (newName: string) => Promise<string | null>;
  handleUpdateEmail: (newEmail: string) => Promise<string | null>;
  handleUpdatePassword: (currentPassword: string, newPassword: string) => void;
  handleLogout: () => void;
  handleDeleteAccount: () => void;
  loading: boolean;
  error: string | null;
}

const AccountLayout = ({
  user,
  handleUpdateName,
  handleUpdateEmail,
  handleUpdatePassword,
  handleLogout,
  handleDeleteAccount,
  loading,
  error,
}: AccountLayoutProps) => {
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  //const navigate = useNavigate();
  const isGoogleUser = user?.user_is_google_user;

  const handlePasswordUpdate = async () => {
    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match!");
      return;
    }

    setPasswordError(null);
    setPasswordSuccess(null);

    try {
      await handleUpdatePassword(currentPassword, newPassword);

      setPasswordSuccess("Password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
      setCurrentPassword("");
    } catch (error: any) {
      setPasswordError(error.message);
    }
  };

  return (
    <div>
      <div className="min-h-screen max-w-screen-xl xl:mx-auto px-6 sm:px-8 lg:px-22 bg-slate-100 py-8 mb-0">
        <h1
          data-testid="account-heading"
          className="text-[#0a1931] py-6 text-4xl font-semibold"
        >
          Account
        </h1>
        <hr className="mt-4 mb-6 mr-8 md:mr-0 text-gray-400" />

        <div className="grid grid-cols-8 pt-3 sm:grid-cols-10">
          {/* Sidebar Navigation (for layout consistency) */}
          <div className="col-span-2 hidden sm:block">
            <ul>
              <li className="mt-5 cursor-pointer border-l-2 border-l-[#4e39d8] px-2 py-2 font-semibold text-[#4e39d8]">
                Settings
              </li>
            </ul>
          </div>

          {/* Content Section */}
          <div className="col-span-8 overflow-hidden rounded-xl sm:bg-gray-50 sm:px-8 sm:shadow">
            {loading ? (
              <p className="mt-6 text-gray-600">Loading account details...</p>
            ) : error ? (
              <p className="mt-6 text-red-500">{error}</p>
            ) : (
              <div className="py-6 pb-12">
                <h2 className="text-[#0a1931] py-2 text-2xl font-semibold">
                  Account Settings
                </h2>
                <hr className="mt-4 mb-6 mr-8 md:mr-0 text-gray-400" />
                <div className="flex items-center">
                  <p className="text-[#0a1931] py-2 text-xl font-semibold">
                    First Name
                  </p>
                  {nameError && (
                    <p className="text-red-500 text-sm mt-1 ml-8">
                      {nameError}
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                  <p className="text-gray-500">
                    Account first name:{" "}
                    <strong>{user?.user_name || "Not set"}</strong>
                  </p>
                </div>
                <div className="mt-2 mb-4">
                  <form onSubmit={(e) => e.preventDefault()}>
                    <div className="flex flex-col md:flex-row md:items-center sm:justify-between">
                      <input
                        type="text"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="w-full border-2 bg-slate-50 border-gray-300 rounded-xl p-2 mt-1 max-w-[300px]"
                        placeholder="Enter your first name"
                      ></input>
                      <Button
                        type="button"
                        onClick={async () => {
                          const error = await handleUpdateName(newName);
                          if (error) {
                            setNameError(error);
                          } else {
                            setNameError(null); // Clear error on success
                            setNewName(""); // Optional: reset field
                          }
                        }}
                        className="bg-[#4e39d8] text-white font-light py-2 md:min-w-[180px] md:max-w-[300px] w-[180px] mt-6 md:mt-0 md:ml-4"
                      >
                        Update name
                      </Button>
                    </div>
                  </form>
                </div>

                <hr className="mt-10 mb-6 mr-8 md:mr-0 text-gray-400" />
                <div className="flex items-center">
                  <p className="text-[#0a1931] py-2 text-xl font-semibold">
                    Email
                  </p>
                  {emailError && (
                    <p className="text-red-500 text-sm mt-1 ml-8">
                      {emailError}
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
                  <p className="text-gray-500">
                    Account email:{" "}
                    <strong>{user?.user_email || "Not set"}</strong>
                  </p>
                </div>
                {!isGoogleUser && (
                  <div className="mt-2 mb-4">
                    <form onSubmit={(e) => e.preventDefault()}>
                      <div className="flex flex-col md:flex-row md:items-center sm:justify-between">
                        <input
                          type="email"
                          value={newEmail}
                          onChange={(e) => setNewEmail(e.target.value)}
                          className="w-full border-2 bg-slate-50 border-gray-300 rounded-xl p-2 mt-1 max-w-[300px]"
                          placeholder="Enter your email"
                        ></input>
                        <Button
                          type="button"
                          onClick={async () => {
                            const error = await handleUpdateEmail(newEmail);
                            if (error) {
                              setEmailError(error);
                            } else {
                              setEmailError(null);
                              setNewEmail("");
                            }
                          }}
                          className="bg-[#4e39d8] text-white font-light py-2 md:min-w-[180px] md:max-w-[300px] w-[180px] mt-6 md:mt-0 md:ml-4"
                        >
                          Update email
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
                {isGoogleUser && (
                  <p className="text-sm text-gray-500 italic mt-2">
                    Your email is linked to your Google account and cannot be
                    changed.
                  </p>
                )}

                <hr className="mt-10 mb-6 mr-8 md:mr-0 text-gray-400" />

                {!isGoogleUser && (
                  <div>
                    <div className="flex items-center">
                      <p className="text-[#0a1931] py-2 text-xl font-semibold">
                        Password
                      </p>
                      {passwordSuccess && (
                        <span className="bg-green-600 text-white rounded-lg p-2 px-4 text-sm ml-8">
                          {passwordSuccess}
                        </span>
                      )}
                      {passwordError && (
                        <p className="text-red-500 text-sm mt-1 ml-8">
                          {passwordError}
                        </p>
                      )}
                    </div>
                    <div className="mt-2 mb-4">
                      <form onSubmit={(e) => e.preventDefault()}>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full border-2 bg-slate-50 border-gray-300 rounded-xl p-2 mt-1 max-w-[300px]"
                          placeholder="Enter current password"
                        />
                        <div className="flex flex-col lg:flex-row lg:items-center sm:justify-between mt-4">
                          <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full border-2 bg-slate-50 border-gray-300 rounded-xl p-2 mt-1 max-w-[300px]"
                            placeholder="Enter new password"
                          />
                        </div>
                        <div className="flex flex-col lg:flex-row lg:items-center sm:justify-between mt-4">
                          <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full border-2 bg-slate-50 border-gray-300 rounded-xl p-2 mt-1 max-w-[300px]"
                            placeholder="Confirm new password"
                          ></input>
                          <Button
                            type="submit"
                            onClick={handlePasswordUpdate}
                            className="bg-[#4e39d8] text-white font-light py-2 md:min-w-[180px] md:max-w-[300px] w-[180px] mt-6 lg:mt-0 lg:ml-4"
                          >
                            Update password
                          </Button>
                        </div>
                      </form>
                    </div>
                    <hr className="mt-10 mb-6 mr-8 md:mr-0 text-gray-400" />
                  </div>
                )}

                <p className="text-[#0a1931] py-2 text-xl font-semibold">
                  Logout
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    onClick={handleLogout}
                    className=" bg-[#4e39d8dc] text-white font-light py-2 md:min-w-[180px] md:max-w-[300px] w-[180px] mt-4"
                  >
                    Logout
                  </Button>
                </div>

                <hr className="mt-10 mb-6 mr-8 md:mr-0 text-gray-400" />

                <p className="text-[#0a1931] py-2 text-xl font-semibold">
                  Delete account
                </p>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                  <Button
                    onClick={() => setShowConfirm(true)}
                    className=" bg-red-500 text-white font-light py-2 md:min-w-[180px] md:max-w-[300px] w-[180px] mt-4"
                  >
                    Delete account
                  </Button>

                  {showConfirm && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
                      <div className="bg-white p-6 rounded-lg shadow-lg w-80">
                        <div className="flex justify-between">
                          <h2 className="text-lg font-semibold text-[#0a1931]">
                            Are you sure?
                          </h2>
                          <Button
                            onClick={() => setShowConfirm(false)}
                            className=" font-light"
                          >
                            X
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600 mt-2">
                          This action cannot be undone.
                        </p>
                        <div className="flex justify-end mt-16">
                          <Button
                            onClick={() => setShowConfirm(false)}
                            className="bg-[#4e39d8] text-gray-100 py-2 px-5 mr-4 font-light"
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => {
                              setShowConfirm(false);
                              handleDeleteAccount();
                            }}
                            className="bg-red-500 text-gray-100 py-2 px-4 font-light"
                          >
                            Confirm
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
