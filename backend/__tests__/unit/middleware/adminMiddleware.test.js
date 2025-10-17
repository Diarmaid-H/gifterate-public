import { describe, it, expect, vi, beforeEach } from "vitest";
import adminMiddleware from "../../../middleware/adminMiddleware.js";

// Mock logger
vi.mock("../../../utils/logger.js", () => ({
  default: {
    warn: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

import logger from "../../../utils/logger.js";

describe("adminMiddleware", () => {
  let req, res, next;

  beforeEach(() => {
    req = {};
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    next = vi.fn();
    vi.clearAllMocks();
  });

  it("should return 401 if req.user is missing", () => {
    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Unauthorised" });
    expect(logger.warn).toHaveBeenCalledWith(
      "Unauthorised access attempt - No user data"
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 401 if user_id is missing", () => {
    req.user = {};
    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ message: "Unauthorised" });
    expect(logger.warn).toHaveBeenCalledWith(
      "Unauthorised access attempt - No user data"
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("should return 403 if user is not an admin", () => {
    req.user = { user_id: 1, user_is_admin: false };
    adminMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ message: "Admin access required" });
    expect(logger.warn).toHaveBeenCalledWith(
      "Access denied for non-admin user_id: 1"
    );
    expect(next).not.toHaveBeenCalled();
  });

  it("should call next() if user is an admin", () => {
    req.user = { user_id: 1, user_is_admin: true };
    adminMiddleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
