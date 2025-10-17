import { useState } from "react";
import { useLocation } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import { Navigate, useNavigate } from "react-router-dom";
import ForgotPasswordForm from "../components/ForgotPasswordForm";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Only for E2E tests so cypress can access handleGoogleLogin
declare global {
  interface Window {
    Cypress?: any;
    handleGoogleLogin?: (token: string) => void;
  }
}

interface LoginProps {
  setIsAuthenticated: (value: boolean) => void;
  isAuthenticated: boolean | null;
}

const Login = ({ setIsAuthenticated, isAuthenticated }: LoginProps) => {
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const isVerified = queryParams.get("verified") === "true";
  const navigate = useNavigate();

  const handleLogin = async (email: string, password: string) => {
    try {
      setFieldErrors({});

      await axios.post(
        `${API_BASE_URL}/auth/login`,
        {
          user_email: email,
          user_password: password,
        },
        {
          withCredentials: true,
        }
      );

      setIsAuthenticated(true);

      navigate("/questions");
    } catch (error: any) {
      //window.alert(error instanceof Error ? error.message : "Login Failed");
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        const errorMsg = error.response.data.message;

        // Detect which field caused the error
        if (errorMsg === "Email or password is invalid") {
          // Set error on both fields since we don't know which one is incorrect
          setFieldErrors({
            user_email: errorMsg,
            user_password: errorMsg,
          });
        } else if (errorMsg.toLowerCase().includes("email")) {
          setFieldErrors({ user_email: errorMsg });
        } else if (errorMsg.toLowerCase().includes("password")) {
          setFieldErrors({ user_password: errorMsg });
        } else {
          setFieldErrors({});
        }

        window.alert(errorMsg);
      } else {
        window.alert("Something went wrong, please try again");
      }
      console.error("Error signing in: ", error);
    }
  };

  const handleGoogleLogin = async (googleToken: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/auth/google`,
        {
          token: googleToken,
        },
        {
          withCredentials: true,
        }
      );

      setIsAuthenticated(true);
      navigate("/questions");
    } catch (error: any) {
      window.alert(error.response?.data?.message || "Something went wrong");
      console.error("Google login error:", error);
    }
  };

  if (window.Cypress) {
    window.handleGoogleLogin = handleGoogleLogin;
  }

  if (isAuthenticated) return <Navigate to="/questions" />;

  return (
    <>
      <div className="flex w-full sm:min-h-screen bg-slate-100">
        <div className="w-full flex flex-col items-center justify-center">
          {isVerified && (
            <div className="my-4 p-4 font-bold px-8 text-green-800 bg-green-100 border border-green-200 rounded-md text-center shadow-sm">
              Your account has been verified! You can now log in.
            </div>
          )}
          {showForgotPassword ? (
            <ForgotPasswordForm onClose={() => setShowForgotPassword(false)} />
          ) : (
            <LoginForm
              setIsAuthenticated={setIsAuthenticated}
              onForgotPassword={() => setShowForgotPassword(true)}
              handleGoogleLogin={handleGoogleLogin}
              handleLogin={handleLogin}
              fieldErrors={fieldErrors}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Login;
