import { Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import Account from "./pages/Account";
import Questions from "./pages/Questions";
import Home from "./pages/Home";
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import NoPage from "./pages/NoPage";
import ResetPassword from "./pages/ResetPassword";
import AllProducts from "./pages/AllProducts";
import RecommendedProducts from "./pages/RecommendedProducts";
import About from "./pages/About";
import AdminImportProducts from "./pages/AdminImportProducts";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export default function AppRoutes() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/account`, {
          withCredentials: true,
        });

        setIsAuthenticated(true);
        setIsAdmin(response.data.user_is_admin);
      } catch {
        setIsAuthenticated(false);
        setIsAdmin(false);
      }
    };

    checkAuth();
  }, []);

  return (
    <div className="flex flex-col min-h-screen ">
      <Navbar isAuthenticated={isAuthenticated} />
      <div className="flex-1">
        <Routes>
          <Route index element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route
            path="/login"
            element={
              isAuthenticated === null ? null : isAuthenticated ? ( //If isAuth is null, return null, and wait. If isAuth is not null, render.
                <Navigate to="/questions" />
              ) : (
                <Login
                  isAuthenticated={isAuthenticated}
                  setIsAuthenticated={setIsAuthenticated}
                />
              )
            }
          />
          {/* <Route path="/signup" element={<SignUp />} /> */}
          <Route
            path="/signup"
            element={
              isAuthenticated === null ? null : isAuthenticated ? (
                <Navigate to="/questions" />
              ) : (
                <SignUp
                  isAuthenticated={isAuthenticated}
                  setIsAuthenticated={setIsAuthenticated}
                />
              )
            }
          />
          <Route
            path="/account"
            element={
              isAuthenticated === null ? null : isAuthenticated ? (
                <Account
                  isAuthenticated={isAuthenticated}
                  setIsAuthenticated={setIsAuthenticated}
                />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/questions"
            element={
              isAuthenticated === null ? null : isAuthenticated ? (
                <Questions isAuthenticated={isAuthenticated} />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/products/all"
            element={
              isAuthenticated === null ? null : isAuthenticated && isAdmin ? (
                <AllProducts />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route
            path="/products/recommended"
            element={
              isAuthenticated === null ? null : isAuthenticated ? (
                <RecommendedProducts />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="/about" element={<About />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route
            path="/products/import"
            element={
              isAuthenticated === null ? null : isAuthenticated && isAdmin ? (
                <AdminImportProducts />
              ) : (
                <Navigate to="/login" />
              )
            }
          />
          <Route path="*" element={<NoPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
