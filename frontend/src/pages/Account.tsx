import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import AccountLayout from "../components/AccountLayout";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface AccountProps {
  isAuthenticated: boolean | null;
  setIsAuthenticated: (value: boolean | null) => void;
}

interface UserData {
  user_email: string;
  user_name?: string;
  user_is_google_user: boolean;
}

const Account = ({ isAuthenticated, setIsAuthenticated }: AccountProps) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [emailUpdateMessage, setEmailUpdateMessage] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!isAuthenticated) return; //Prevents any unnecessary API calls

    const fetchAccount = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/account`, {
          withCredentials: true,
        });

        setIsAuthenticated(true);
        setUser(response.data);
      } catch (error: any) {
        console.error("Error loading account:", error);

        if (error.response && error.response.status === 401) {
          setIsAuthenticated(false);
          navigate("/login");
        } else {
          setError("Could not load account details");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, []);

  const handleUpdateName = async (newName: string): Promise<string | null> => {
    if (!isAuthenticated) return null;

    try {
      const response = await axios.put(
        `${API_BASE_URL}/account/name`,
        { user_name: newName },
        { withCredentials: true }
      );

      setUser((prevUser) =>
        prevUser ? { ...prevUser, user_name: response.data.user_name } : null
      );
      return null;
    } catch (error: any) {
      console.error("Error updating name: ", error);

      const backendMessage =
        error.response?.data?.message || "Error updating name.";
      return backendMessage;
    }
  };

  const handleUpdateEmail = async (
    newEmail: string
  ): Promise<string | null> => {
    if (!isAuthenticated) return null;

    try {
      const response = await axios.put(
        `${API_BASE_URL}/account/email`,
        { user_email: newEmail },
        { withCredentials: true }
      );

      // setUser((prevUser) =>
      //   prevUser ? { ...prevUser, user_email: response.data.user_email } : null
      // );
      alert(response.data.message);
      setEmailUpdateMessage(response.data.message);
      return null;
    } catch (error: any) {
      console.error("Error updating email ", error);
      const backendMessage =
        error.response?.data?.message ||
        "Error updating email, please try again.";
      return backendMessage;
    }
  };

  const handleUpdatePassword = async (
    currentPassword: string,
    newPassword: string
  ) => {
    if (!isAuthenticated) return;

    try {
      await axios.put(
        `${API_BASE_URL}/account/password`,
        { currentPassword, newPassword },
        { withCredentials: true }
      );

      alert("Password updated successfully");
    } catch (error: any) {
      console.error("Error updating password: ", error);

      const backendMessage =
        error.response?.data?.message ||
        "Error updating password, please try again";
      throw new Error(backendMessage);
    }
  };

  const handleLogout = async () => {
    try {
      await axios.post(`${API_BASE_URL}/auth/logout`, null, {
        withCredentials: true,
      });

      setIsAuthenticated(false);
      setUser(null);
      navigate("/login");
    } catch (error) {
      console.error("Error during logout: ", error);
    }
  };

  const handleDeleteAccount = async () => {
    if (!isAuthenticated) return;

    try {
      await axios.delete(`${API_BASE_URL}/account/delete`, {
        withCredentials: true,
      });

      alert("Account deleted successfully!");
      setIsAuthenticated(false);
      setUser(null);
      navigate("/");
    } catch (error) {
      console.error("Error deleting account: ", error);
    }
  };

  return (
    <div className="bg-slate-100 pb-12">
      {emailUpdateMessage && (
        <div className="my-4 p-4 text-green-800 bg-green-100 border border-green-200 rounded-md text-center shadow-sm">
          {emailUpdateMessage}
        </div>
      )}
      <AccountLayout
        user={user}
        handleUpdateName={handleUpdateName}
        handleUpdateEmail={handleUpdateEmail}
        handleUpdatePassword={handleUpdatePassword}
        handleLogout={handleLogout}
        handleDeleteAccount={handleDeleteAccount}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default Account;
