import { describe, it, expect, vi, beforeEach } from "vitest";
import nodemailer from "nodemailer";
import sendResetEmail from "../../../../utils/Email/sendResetEmail.js";

// Mock nodemailer and logger
vi.mock("nodemailer");
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
  }
}));

import logger from "../../../../utils/logger.js";

describe("sendResetEmail", () => {
  beforeEach(() => {
    nodemailer.mock.reset();
    vi.clearAllMocks();
    process.env.EMAIL_USER = "test@example.com";
    process.env.EMAIL_PASSWORD = "password123";
  });

  it("should not send if email or token is missing", async () => {
    await sendResetEmail(null, "token123");
    await sendResetEmail("user@example.com", null);
    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledTimes(2);
  });

  it("should send the correct reset email", async () => {
    process.env.APP_ENV = "";
    const email = "test@example.com";
    const token = "abc123";

    await sendResetEmail(email, token);

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(1);
    const emailObj = sent[0];

    expect(emailObj.to).toBe(email);
    expect(emailObj.from).toContain(process.env.EMAIL_USER);
    expect(emailObj.subject).toContain("Reset Your Gifterate Password");
    expect(emailObj.html).toContain(`/reset-password/${encodeURIComponent(token)}`);
    process.env.APP_ENV = "test";
  });

  it("should handle sending errors gracefully", async () => {
    process.env.APP_ENV = "";
    nodemailer.mock.setShouldFailOnce();

    await sendResetEmail("fail@example.com", "failtoken");

    expect(logger.error).toHaveBeenCalledWith(
      "Failed to send reset email: ",
      expect.any(Error)
    );
    process.env.APP_ENV = "test";
  });
});
