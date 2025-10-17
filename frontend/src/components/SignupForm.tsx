import { useState } from "react";
import Button from "./Button";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import TermsModal from "./TermsModal";

interface signUpProps {
  handleSignUp: (email: string, password: string, name: string) => void;
  handleGoogleSignUp: (token: string) => void;
  fieldErrors: { [key: string]: string };
  setSignedUp: (value: boolean) => void;
}

const SignupForm = ({
  handleSignUp,
  handleGoogleSignUp,
  fieldErrors,
}: signUpProps) => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await handleSignUp(email, password, name);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full bg-white px-4 sm:px-12 py-8 rounded-none sm:rounded-3xl max-w-[500px] border-2 border-gray-100 shadow-lg">
      <h1 className="text-[#0a1931] text-4xl font-semibold">Sign Up</h1>
      <p className="font-medium text-lg text-gray-500 mt-2">
        Please enter your name, email and password
      </p>
      <div className="mt-3 relative">
        {/* Name input field */}
        <div className="relative">
          <label
            htmlFor="nameSignUp"
            className="text-[#0a1931] text-lg font-medium"
          >
            First Name
          </label>
          <input
            id="nameSignUp"
            className={`w-full border-2 bg-transparent rounded-xl p-2 mt-1 ${
              fieldErrors.user_name
                ? "border-red-500 focus:border-red-500"
                : "border-gray-300 focus:border-[#4e39d8]"
            }`}
            placeholder="Enter your first name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {fieldErrors.user_name && (
            <p className="text-red-500 text-sm mt-1">{fieldErrors.user_name}</p>
          )}
        </div>
        {/* Email input field */}
        <div className="relative mt-3">
          <label
            htmlFor="emailSignUp"
            className="text-[#0a1931] text-lg font-medium"
          >
            Email
          </label>
          <input
            id="emailSignUp"
            className={`w-full border-2 bg-transparent rounded-xl p-2 mt-1 ${
              fieldErrors.user_email
                ? "border-red-500 focus:border-red-500"
                : "border-gray-300 focus:border-[#4e39d8]"
            }`}
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {fieldErrors.user_email && (
            <p className="text-red-500 text-sm mt-1">
              {fieldErrors.user_email}
            </p>
          )}
        </div>
        {/* Password input field */}
        <div className="relative mt-3">
          <label
            htmlFor="passwordSignUp"
            className="text-[#0a1931] text-lg font-medium"
          >
            Password
          </label>
          <input
            id="passwordSignUp"
            className={`w-full border-2 bg-transparent rounded-xl p-2 mt-1 ${
              fieldErrors.user_password
                ? "border-red-500 focus:border-red-500"
                : "border-gray-300 focus:border-[#4e39d8]"
            }`}
            placeholder="Enter your password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute top-14 right-3 transform -translate-y-1/2 text-sm text-gray-500 cursor-pointer"
          >
            {showPassword ? "(Hide)" : "(Show)"}
          </button>
        </div>
        <div>
          {fieldErrors.user_password && (
            <p className="text-red-500 text-sm mt-1">
              {fieldErrors.user_password}
            </p>
          )}
        </div>
        {/* <div className="mt-3 mx-0">
          <p className="text-sm text-gray-400">
            Password must have at least one of each;
          </p>
          <p className="text-sm text-gray-400">
            Uppercase, Lowercase, Number, Special Character
          </p>
        </div> */}

        {/* Terms & Conditions */}
        <div className="mt-3 flex justify-between items-center">
          <div className="flex items-center">
            <p className="text-sm text-gray-500 mt-2 text-center">
              By signing up, you agree to our{" "}
              <button
                data-testid="terms-modal"
                type="button"
                onClick={() => setShowTerms(true)}
                className="text-[#4e39d8] hover:text-[#3229a1] focus:outline-none cursor-pointer"
              >
                Terms & Conditions
              </button>
            </p>
          </div>
        </div>

        {/* Modal */}
        <TermsModal isOpen={showTerms} onClose={() => setShowTerms(false)} />

        {/* Sign Up Button */}
        <div className="mt-6 flex flex-col gap-y-4">
          <Button
            onClick={handleClick}
            // disabled={!acceptedTerms}
            data-testid="signup-button"
            className={`${
              isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-[#4e39d8]"
            }
               text-white py-2 rounded-b-md rounded-t-md`}
          >
            Sign Up
          </Button>

          {isLoading && (
            <p className="text-black text-sm text-center mt-2">
              Please wait while we create your account...
            </p>
          )}

          {/* Google Sign Up Button */}
          {/* When a user clicks the GoogleLogin button, Google's SDK takes over temporarily to;
              - Display the Google account popup
              - Manage user selection (email/login)
              - Authenticate the user with their gmail account credentials
              - Returns a secure ID token in response called credential (Google token, not a jwt yet) */}
          <GoogleLogin
            onSuccess={(credentialResponse) => {
              const token = credentialResponse.credential;
              if (token) {
                handleGoogleSignUp(token); // pass Google token to Google sign up function.
              }
            }}
            onError={() => {
              window.alert("Google sign-in failed. Please try again.");
            }}
            text="signup_with"
          />
        </div>
        {/* Sign in option */}
        <div className="mt-8 flex justify-center items-center">
          <p className="text-[#0a1931] font-medium text-base">
            Already have an account?
          </p>
          <button
            onClick={() => navigate("/login")}
            className="text-[#4e39d8] text-base font-medium ml-2 cursor-pointer"
          >
            Sign in
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignupForm;
