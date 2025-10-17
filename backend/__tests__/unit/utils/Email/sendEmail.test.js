import { describe, it, expect, vi, beforeEach } from 'vitest';
import nodemailer from 'nodemailer';
import sendVerificationEmail from '../../../../utils/Email/sendEmail.js';

// Mock nodemailer and logger
vi.mock('nodemailer');
vi.mock('../../../../utils/logger.js', () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
  }
}));

vi.mock('../../../../utils/Helpers/testTokens.js', () => ({
  saveTestToken: vi.fn(),
}));

import { saveTestToken } from '../../../../utils/Helpers/testTokens.js';

import logger from '../../../../utils/logger.js';

describe('sendVerificationEmail function', () => {
  beforeEach(() => {
    nodemailer.mock.reset();
    vi.clearAllMocks(); // reset logger calls too
  });

  it('should call sendMail with correct options', async () => {
    process.env.APP_ENV = "";

    const user_email = 'test@example.com';
    const verificationToken = '123456';

    await sendVerificationEmail(user_email, verificationToken);

    const sentEmails = nodemailer.mock.getSentMail();
    expect(sentEmails.length).toBe(1);
    expect(sentEmails[0].to).toBe(user_email);
    expect(sentEmails[0].from).toBe(process.env.EMAIL_USER);
    expect(sentEmails[0].subject).toBe('Verify Your Account');
    expect(sentEmails[0].html).toContain("Verify My Email");

    process.env.APP_ENV = "test";
  });

  it("should call saveTestToken if APP_ENV is test", async () => {
    process.env.APP_ENV = "test";

    const user_email = "cypress@example.com";
    const token = "token123";

    await sendVerificationEmail(user_email, token);

    expect(logger.info).toHaveBeenCalledWith(`[CYPRESS] Storing verification token for ${user_email}`);
    expect(saveTestToken).toHaveBeenCalledWith(user_email, token);
  });

  it('should not send email if user_email is missing', async () => {
    await sendVerificationEmail(undefined, "abc");

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledWith("Email or verification token missing. Email not sent.");
  });

  it('should not send email if verificationToken is missing', async () => {
    await sendVerificationEmail("user@example.com", undefined);

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledWith("Email or verification token missing. Email not sent.");
  });

  it("should not send email if both are missing", async () => {
    await sendVerificationEmail(undefined, undefined);

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledWith("Email or verification token missing. Email not sent.");
  });

  it('should handle errors gracefully', async () => {
    process.env.APP_ENV = "";
    nodemailer.mock.setShouldFailOnce();

    await sendVerificationEmail("error@example.com", "badToken");

    expect(logger.error).toHaveBeenCalledWith(
      "Error sending verification email:",
      expect.any(Error)
    );
    process.env.APP_ENV = "test";
  });
});
