import nodemailer from "nodemailer";
import dotenv from "dotenv";
import logger from "../logger.js";

dotenv.config();

const baseUrl = process.env.FRONTEND_URL;

const sendUpdateEmailVerification = async (new_email, verificationToken) => {
  if (!new_email || !verificationToken) {
    logger.warn("Email or verification token missing. Email not sent.");
    return;
  }

  const verificationLink = `${baseUrl}/api/account/verify-new-email/${encodeURIComponent(verificationToken)}`;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  const mailOptions = {
    from: `"Gifterate" <${process.env.EMAIL_USER}>`,
    to: new_email,
    subject: "Confirm Your New Email Address",
    html: `
      <p>Hi there,</p>
      <p>You requested to change your email for your Gifterate account.</p>
      <p>Please confirm your new email by clicking the button below:</p>
      <p><a href="${verificationLink}" style="background-color:#4CAF50;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;">Confirm New Email</a></p>
      <p>If you didn’t request this change, you can ignore this email and your account will remain unchanged.</p>
      <p>Thanks,<br/>The Gifterate Team</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    logger.info("Verification email sent to", new_email);
  } catch (error) {
    logger.error("Error sending verification email:", error);
  }
};

export default sendUpdateEmailVerification;
