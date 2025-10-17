import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Button from "../components/Button";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    // e: React.FormEvent???
    e.preventDefault(); // ?

    if (!newPassword || !confirmPassword) {
      return setError("Please enter the password in both fields.");
    }

    if (newPassword !== confirmPassword) {
      return setError("Passwords do not match");
    }

    try {
      const response = await axios.post(
        `${API_BASE_URL}/auth/reset-password/${token}`,
        { newPassword }
      );

      setMessage(response.data.message || "Password reset successful.");
      setError(null);

      setTimeout(() => navigate("/login"), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || "Something went wrong.");
      setMessage(null);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-slate-100">
      <div className="bg-white px-10 py-10 rounded-3xl max-w-[500px] w-full border-2 border-gray-100 shadow-lg">
        <h1 className="text-[#0a1931] text-3xl font-semibold mb-2">
          Reset Password
        </h1>
        <p className="text-gray-500 mb-6">
          Enter and confirm your new password.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="New password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl p-2 mb-4"
          />
          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl p-2 mb-4"
          />

          {error && <p className="text-red-500 mb-2">{error}</p>}
          {message && <p className="text-green-600 mb-2">{message}</p>}

          <Button
            type="submit"
            className="w-full py-3 mt-2 bg-[#4e39d8] text-white"
          >
            Reset Password
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
