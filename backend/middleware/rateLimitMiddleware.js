//This file contains rate limiters for register, login, and updating account details.

import rateLimit from "express-rate-limit";
import logger from "../utils/logger.js";
import dotenv from "dotenv";

dotenv.config();

const isTest = process.env.NODE_ENV === "test";
const isProduction = process.env.NODE_ENV === "production";
const isDevelopment = process.env.NODE_ENV === "development";

// Fallback middleware for bypassing rate limits
const noopMiddleware = (req, res, next) => next();

function createRateLimitHandler(message) {
  return (req, res) => {
    logger.warn(`Rate limit exceeded on ${req.originalUrl} by IP: ${req.ip}`);
    res.status(429).json({ message });
  };
}

function createLimiter(options) {
  return isProduction ? rateLimit({
    ...options,
    handler: createRateLimitHandler(options.message),
  })
  : noopMiddleware;
}

export const registerLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 8,
  message: "Too many registration attempts. Please try again later.",
});

export const loginLimiter = createLimiter({
  windowMs: 90 * 60 * 1000,
  max: 7,
  message: "Too many login attempts. Please try again later.",
  headers: true,
});

export const passwordUpdateLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: "Too many password change attempts. Please try again later.",
  headers: true,
});

export const forgotPasswordLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many password reset attempts. Please try again in an hour.",
  standardHeaders: true,
  legacyHeaders: false,
});

export const oauthRegisterLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 7,
  message: "Too many OAuth sign-up attempts. Please try again later.",
});

export const questionnaireLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: "Too many questionnaire submissions. Please wait before trying again.",
});

export const nameUpdateLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: "Too many name updates. Please wait before trying again.",
});

export const emailUpdateLimiter = createLimiter({
  windowMs: 60 * 60 * 1000,
  max: 3,
  message: "Too many email updates. Please wait before trying again.",
});

export const rateLimitHandler = createRateLimitHandler;
