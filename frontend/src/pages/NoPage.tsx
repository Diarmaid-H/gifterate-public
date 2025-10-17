import Button from "../components/Button";
import { useNavigate } from "react-router-dom";

const NoPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-100 text-center">
      <div className="mt-[-100px]">
        <h1 className="text-6xl font-bold text-[#0a1931]">404</h1>
        <p className="text-xl text-gray-700 my-4">Oops! Page not found.</p>
        <Button
          onClick={() => navigate("/")}
          className="bg-[#4e39d8] text-white py-3 px-14"
        >
          Home
        </Button>
      </div>
    </div>
  );
};

export default NoPage;
