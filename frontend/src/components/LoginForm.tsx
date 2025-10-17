import Button from "./Button";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

interface LoginFormProps {
  setIsAuthenticated: (value: boolean) => void;
  onForgotPassword: () => void;
  handleLogin: (email: string, password: string) => void;
  handleGoogleLogin: (token: string) => void;
  fieldErrors: { [key: string]: string };
}

const LoginForm = ({
  //setIsAuthenticated,
  onForgotPassword,
  handleLogin,
  handleGoogleLogin,
  fieldErrors,
}: LoginFormProps) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  //const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleLogin(email, password);
  };

  return (
    <div className="w-full bg-white px-4 sm:px-12 py-10 rounded-none sm:rounded-3xl max-w-[500px] border-2 sm:mb-8 border-gray-100 shadow-lg">
      <h1 className="text-[#0a1931] text-4xl font-semibold">Welcome Back!</h1>
      <p className="font-medium text-lg text-gray-500 mt-2">
        Please enter your login details
      </p>
      <div className="mt-4">
        <form onSubmit={onSubmit}>
          <div>
            <label
              htmlFor="email"
              className="text-[#0a1931] text-lg font-medium"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              className={`w-full border-2 border-gray-300 rounded-xl p-2 mt-1 ${
                fieldErrors.user_email
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-100 focus:border-gray-100"
              }`}
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            {fieldErrors.user_email && (
              <p className="text-red-500 text-sm mt-1">
                {fieldErrors.user_email}
              </p>
            )}
          </div>
          <div className="mt-4 relative">
            <div className="relative">
              <label
                htmlFor="password"
                className="text-[#0a1931] text-lg font-medium"
              >
                Password
              </label>
              <input
                id="password"
                className={`w-full border-2 bg-transparent border-gray-300 rounded-xl p-2 mt-1 pr-12 ${
                  fieldErrors.user_password
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-100 focus:border-gray-100"
                }`}
                placeholder="Enter your password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute top-3/4 right-3 transform -translate-y-1/2 text-sm text-gray-500 cursor-pointer"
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
          </div>
          {/* {error && <p className="text-red-500 mt-2">{error}</p>}{" "} */}
          {/* Show error message */}
          <div className="mt-4 flex justify-between items-center">
            <button
              type="button"
              onClick={onForgotPassword}
              className="font-medium text-base text-[#4e39d8] cursor-pointer"
            >
              Forgot password?
            </button>
          </div>
          <div className="mt-6 flex flex-col gap-y-4">
            <Button
              type="submit"
              className="bg-[#4e39d8] text-white py-2 rounded-b-md rounded-t-md"
            >
              Sign In
            </Button>
            <div data-testid="google-login-button">
              <GoogleLogin
                data-testid="google-login"
                onSuccess={(res) => handleGoogleLogin(res.credential!)}
                onError={() => window.alert("Google sign-in failed")}
                text="signin_with" // or "continue_with"
              />
            </div>
          </div>
        </form>
        <div className="mt-8 flex justify-center items-center">
          <p className="text-[#0a1931] font-medium text-base">
            Don't have an account?
          </p>
          <button
            onClick={() => navigate("/signup")}
            className="text-[#4e39d8] text-base font-medium ml-2 cursor-pointer"
          >
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
