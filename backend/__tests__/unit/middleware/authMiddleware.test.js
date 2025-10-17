import { describe, it, expect, vi } from "vitest";
import authMiddleware from "../../../middleware/authMiddleware.js";
import jwt from "jsonwebtoken";

function runMiddleware({ token, verifyReturn, verifyError }) { // Parameter object - don't need to pass all three every time.
  const req = {
    cookies: { token },
  };

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  };

  const next = vi.fn();

  if (verifyReturn) {
    vi.spyOn(jwt, "verify").mockReturnValue(verifyReturn);
  }

  if (verifyError) {
    vi.spyOn(jwt, "verify").mockImplementation(() => {
      throw verifyError;
    });
  }

  authMiddleware(req, res, next);

  return { req, res, next };
}

describe("authMiddleware function", () => {
  it("should return 401 if no token is provided", () => {
    const { res, next } = runMiddleware({ token: null }); // Only passing token here. Then destructuring the res and next objects.

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Access denied. No token provided",
    });
    expect(next).not.toHaveBeenCalled();
  });

  it("should decode a valid token and call next", () => {
    const decoded = { user_id: 1, user_email: "test@example.com" };
    const { req, res, next } = runMiddleware({
      token: "valid.token.here",
      verifyReturn: decoded,
    });

    expect(jwt.verify).toHaveBeenCalledWith("valid.token.here", process.env.JWT_SECRET);
    expect(req.user).toEqual(decoded);
    expect(next).toHaveBeenCalled();
  });

  it("should return 401 if token is invalid", () => {
    const error = new Error("Invalid token");
    const { res, next } = runMiddleware({
      token: "bad.token.here",
      verifyError: error,
    });

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      message: "Invalid token " + error,
    });
    expect(next).not.toHaveBeenCalled();
  });
});
