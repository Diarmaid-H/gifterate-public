import { useState } from "react";
import axios from "axios";
import Button from "./Button";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const ForgotPasswordForm = ({ onClose }: { onClose: () => void }) => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await axios.post(`${API_BASE_URL}/auth/forgot-password`, {
        user_email: email,
      });

      setMessage("If this email exists, a reset link has been sent to it.");
      setTimeout(() => onClose(), 5000);
      setError(null);
    } catch (error) {
      setError("Something went wrong. Please try again.");
      setMessage(null);
    }
  };

  return (
    <div className="w-full bg-white px-10 py-10 rounded-3xl max-w-[500px] border-2 border-gray-100 relative shadow-lg">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 cursor-pointer"
      >
        ✕
      </button>
      <h1 className="text-[#0a1931] text-3xl font-semibold">Forgot Password</h1>
      <p className="text-gray-500 mt-2 mb-4">
        Enter your email to receive a reset link
      </p>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email address"
          className="w-full border-2 border-gray-100 rounded-xl p-2 mt-1"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        {error && <p className="text-red-500 mt-2">{error}</p>}
        {message && <p className="text-green-600 mt-2">{message}</p>}
        <Button
          type="submit"
          className="bg-[#4e39d8] text-white mt-6 w-full py-3"
        >
          Send Reset Link
        </Button>
      </form>
    </div>
  );
};

export default ForgotPasswordForm;
