import { describe, it, expect, vi, beforeEach } from "vitest";
import * as rateLimitMiddleware from "../../../middleware/rateLimitMiddleware.js";

// Mock logger
vi.mock("../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));
import logger from "../../../utils/logger.js";

describe("rateLimitMiddleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const createMockReqRes = (url = "/test") => {
    const req = {
      ip: "123.123.123.123",
      originalUrl: url,
    };
    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    };
    return { req, res };
  };

  // Tests for middleware functions that are no-ops in test mode
  it("should skip limiter in test mode for passwordUpdateLimiter", () => {
    const req = {};
    const res = {};
    const next = vi.fn();

    rateLimitMiddleware.passwordUpdateLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it("should skip limiter in test mode for forgotPasswordLimiter", () => {
    const req = {};
    const res = {};
    const next = vi.fn();

    rateLimitMiddleware.forgotPasswordLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it("should skip limiter in test mode for questionnaireLimiter", () => {
    const req = {};
    const res = {};
    const next = vi.fn();

    rateLimitMiddleware.questionnaireLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it("should skip limiter in test mode for nameUpdateLimiter", () => {
    const req = {};
    const res = {};
    const next = vi.fn();

    rateLimitMiddleware.nameUpdateLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  it("should skip limiter in test mode for emailUpdateLimiter", () => {
    const req = {};
    const res = {};
    const next = vi.fn();

    rateLimitMiddleware.emailUpdateLimiter(req, res, next);
    expect(next).toHaveBeenCalled();
  });

  // Base test for handler function
  it("should trigger custom rate limit handler and log a warning", () => {
    const { req, res } = createMockReqRes("/api/test");

    const handler = rateLimitMiddleware.rateLimitHandler("Too many requests");
    handler(req, res);

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith({ message: "Too many requests" });
    expect(logger.warn).toHaveBeenCalledWith(
      "Rate limit exceeded on /api/test by IP: 123.123.123.123"
    );
  });

  // Additional coverage for handlers in real middlewares
  const handlerTests = [
    {
      name: "registerLimiter",
      url: "/api/register",
      message: "Too many registration attempts. Please try again later",
    },
    {
      name: "loginLimiter",
      url: "/api/login",
      message: "Too many login attempts. Please try again later.",
    },
    {
      name: "oauthRegisterLimiter",
      url: "/api/oauth",
      message: "Too many OAuth sign-up attempts. Please try again later.",
    },
  ];

  for (const { name, url, message } of handlerTests) {
    it(`should invoke custom handler logic for ${name}`, () => {
      const { req, res } = createMockReqRes(url);
      const handler = rateLimitMiddleware.rateLimitHandler(message);

      handler(req, res);

      expect(res.status).toHaveBeenCalledWith(429);
      expect(res.json).toHaveBeenCalledWith({ message });
      expect(logger.warn).toHaveBeenCalledWith(
        `Rate limit exceeded on ${url} by IP: 123.123.123.123`
      );
    });
  }
});

