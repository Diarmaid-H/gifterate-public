import { useNavigate } from "react-router-dom";
import { useState } from "react";
import SignupForm from "../components/SignupForm";
import axios from "axios";
import SignUpConfirmation from "../components/SignUpConfirmation";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Only for E2E tests so cypress can access handleGoogleLogin
declare global {
  interface Window {
    Cypress?: any;
    handleGoogleSignup?: (token: string) => void;
  }
}

interface SignUpProps {
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuth: boolean) => void;
}

const SignUp = ({ setIsAuthenticated /* isAuthenticated */ }: SignUpProps) => {
  const navigate = useNavigate();
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [signedUp, setSignedUp] = useState(false);

  const handleSignUp = async (
    email: string,
    password: string,
    name: string
  ) => {
    try {
      setFieldErrors({});

      const response = await axios.post(`${API_BASE_URL}/auth/register`, {
        user_email: email,
        user_password: password,
        user_name: name,
      });

      console.log("Signed up successfully! ", response.data);

      // window.alert(
      //   "Signed up successfully! Please check your email to verify your account."
      // );
      setSignedUp(true);
      //navigate("/questions");
    } catch (error: any) {
      if (
        error.response &&
        error.response.data &&
        error.response.data.message
      ) {
        const errorMsg = error.response.data.message;

        // Detect which field caused the error
        if (errorMsg.toLowerCase().includes("name")) {
          setFieldErrors({ user_name: errorMsg });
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
      console.error("Error signing up: ", error);
    }
  };

  const handleGoogleSignUp = async (googleToken: string) => {
    try {
      await axios.post(
        `${API_BASE_URL}/auth/google`,
        { token: googleToken },
        { withCredentials: true }
      );

      window.alert("Signed up with Google!");
      setIsAuthenticated(true);
      navigate("/questions");
    } catch (error: any) {
      if (error.response?.data?.message) {
        window.alert(error.response.data.message);
      } else {
        window.alert("Something went wrong. Try again.");
      }
      console.error("Google sign-up error:", error);
    }
  };

  if ((window as any).Cypress) {
    (window as any).handleGoogleSignUp = handleGoogleSignUp;
  }

  return (
    <div className="flex w-full sm:min-h-[500px] bg-slate-100">
      <div className="w-full flex items-center justify-center sm:my-4">
        {signedUp ? (
          <SignUpConfirmation />
        ) : (
          <SignupForm
            handleSignUp={handleSignUp}
            handleGoogleSignUp={handleGoogleSignUp}
            fieldErrors={fieldErrors}
            setSignedUp={setSignedUp}
          />
        )}
      </div>
    </div>
  );
};

export default SignUp;
