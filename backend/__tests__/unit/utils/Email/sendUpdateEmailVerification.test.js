import { describe, it, expect, vi, beforeEach } from 'vitest';
import nodemailer from 'nodemailer';
import sendUpdateEmailVerification from '../../../../utils/Email/sendUpdateEmailVerification.js';

vi.mock('nodemailer');
vi.mock('../../../../utils/logger.js', () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import logger from '../../../../utils/logger.js';

describe('sendUpdateEmailVerification function', () => {
  beforeEach(() => {
    nodemailer.mock.reset();  // for nodemailer-mock
    vi.clearAllMocks();       // for logger
  });

  it('should send email with correct content and subject', async () => {
    const new_email = 'new@example.com';
    const token = 'abc123';

    await sendUpdateEmailVerification(new_email, token);

    const sentEmails = nodemailer.mock.getSentMail();
    expect(sentEmails.length).toBe(1);
    const email = sentEmails[0];

    expect(email.to).toBe(new_email);
    expect(email.from).toContain(process.env.EMAIL_USER);
    expect(email.subject).toBe("Confirm Your New Email Address");
    expect(email.html).toContain(`verify-new-email/${encodeURIComponent(token)}`);
    expect(email.html).toContain("Confirm New Email");

    expect(logger.info).toHaveBeenCalledWith("Verification email sent to", new_email);
  });

  it('should log a warning and skip if new_email is missing', async () => {
    await sendUpdateEmailVerification(undefined, "someToken");

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledWith("Email or verification token missing. Email not sent.");
  });

  it('should log a warning and skip if token is missing', async () => {
    await sendUpdateEmailVerification("someone@example.com", undefined);

    const sent = nodemailer.mock.getSentMail();
    expect(sent.length).toBe(0);
    expect(logger.warn).toHaveBeenCalledWith("Email or verification token missing. Email not sent.");
  });

  it('should handle sendMail failure gracefully', async () => {
    nodemailer.mock.setShouldFailOnce(); // trigger error

    await sendUpdateEmailVerification("fail@example.com", "badToken");

    expect(logger.error).toHaveBeenCalledWith(
      "Error sending verification email:",
      expect.any(Error)
    );
  });
});
