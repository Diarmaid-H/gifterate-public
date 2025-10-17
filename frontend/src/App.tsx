import { BrowserRouter } from "react-router-dom";
import AppRoutes from "./AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

// import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// import Footer from "./components/Footer";
// import Navbar from "./components/Navbar";
// import Account from "./pages/Account";
// import Questions from "./pages/Questions";
// import Home from "./pages/Home";
// import Login from "./pages/Login";
// import SignUp from "./pages/SignUp";
// import NoPage from "./pages/NoPage";
// import { useEffect, useState } from "react";
// import ResetPassword from "./pages/ResetPassword";
// import AllProducts from "./pages/AllProducts";
// import RecommendedProducts from "./pages/RecommendedProducts";
// import axios from "axios";

// function App() {
//   const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

//   useEffect(() => {
//     const checkAuth = async () => {
//       try {
//         await axios.get("http://localhost:5000/api/account", {
//           withCredentials: true,
//         });

//         setIsAuthenticated(true);
//       } catch (error) {
//         setIsAuthenticated(false);
//       }
//     };

//     checkAuth();
//   }, []);

//   return (
//     <div className="flex flex-col min-h-screen ">
//       <BrowserRouter>
//         <Navbar isAuthenticated={isAuthenticated} />
//         <Routes>
//           <Route index element={<Home />} />
//           <Route path="/home" element={<Home />} />
//           <Route
//             path="/login"
//             element={
//               isAuthenticated === null ? null : isAuthenticated ? (
//                 <Navigate to="/account" />
//               ) : (
//                 <Login
//                   isAuthenticated={isAuthenticated}
//                   setIsAuthenticated={setIsAuthenticated}
//                 />
//               )
//             }
//           />
//           <Route path="/signup" element={<SignUp />} />
//           <Route
//             path="/account"
//             element={
//               isAuthenticated === null ? null : isAuthenticated ? (
//                 <Account
//                   isAuthenticated={isAuthenticated}
//                   setIsAuthenticated={setIsAuthenticated}
//                 />
//               ) : (
//                 <Navigate to="/login" />
//               )
//             }
//           />
//           <Route
//             path="/questions"
//             element={
//               isAuthenticated === null ? null : isAuthenticated ? (
//                 <Questions isAuthenticated={isAuthenticated} />
//               ) : (
//                 <Navigate to="/login" />
//               )
//             }
//           />
//           <Route
//             path="/products/all"
//             element={
//               isAuthenticated === null ? null : isAuthenticated ? (
//                 <AllProducts />
//               ) : (
//                 <Navigate to="/login" />
//               )
//             }
//           />
//           <Route
//             path="/products/recommended"
//             element={<RecommendedProducts />}
//           />

//           <Route path="/reset-password/:token" element={<ResetPassword />} />
//           <Route path="*" element={<NoPage />} />
//         </Routes>
//         <Footer />
//       </BrowserRouter>
//     </div>
//   );
// }

// export default App;
