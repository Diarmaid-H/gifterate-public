import { vi, describe, expect, it } from "vitest";
import { MemoryRouter, Routes, Route, Navigate } from "react-router-dom";
import { render, screen } from "@testing-library/react";

import NoPage from "../../src/pages/NoPage";
import Home from "../../src/pages/Home";
import Login from "../../src/pages/Login";
import Account from "../../src/pages/Account";
import Questions from "../../src/pages/Questions";
import AllProducts from "../../src/pages/AllProducts";
import RecommendedProducts from "../../src/pages/RecommendedProducts";
import ResetPassword from "../../src/pages/ResetPassword";

// You can mock or simplify props as needed
const DummyComponent = () => <div>Dummy</div>;

describe("App routing fallback", () => {
  it("renders NoPage on unmatched route", async () => {
    render(
      <MemoryRouter initialEntries={["/banana"]}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Home />} />
          <Route
            path="/login"
            element={
              <Login isAuthenticated={false} setIsAuthenticated={() => {}} />
            }
          />
          <Route path="/signup" element={<DummyComponent />} />
          <Route
            path="/account"
            element={
              <Account isAuthenticated={true} setIsAuthenticated={() => {}} />
            }
          />
          <Route
            path="/questions"
            element={<Questions isAuthenticated={true} />}
          />
          <Route path="/products/all" element={<AllProducts />} />
          <Route
            path="/products/recommended"
            element={<RecommendedProducts />}
          />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="*" element={<NoPage />} />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByText("404")).toBeInTheDocument();
    expect(screen.getByText("Oops! Page not found.")).toBeInTheDocument();
  });
});
