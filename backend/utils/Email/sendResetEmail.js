import nodemailer from "nodemailer";
import dotenv from "dotenv";
import logger from "../logger.js";
import { saveTestToken } from "../Helpers/testTokens.js";

dotenv.config();

const frontendUrl = process.env.FRONTEND_URL;

const sendResetEmail = async (user_email, resetToken) => {
    if(!user_email || !resetToken) {
        logger.warn("Email or reset token missing. Email not sent.");
        return;
    }

    const resetLink = `${frontendUrl}/reset-password/${encodeURIComponent(resetToken)}`;

    logger.info(`Password reset link: ${resetLink}`);

    const isE2E = ["staging", "test"].includes(process.env.APP_ENV);

    if (isE2E) {
        logger.info(`[CYPRESS] Storing reset token for ${user_email}`);
        saveTestToken(`${user_email}::reset`, resetToken);
        return;
    }
    

    // Check Cypress header instead of env var
    // const isE2E = req?.headers?.["x-cypress-test"] === "true";
    // if (isE2E) {
    //     logger.info(`[CYPRESS] Storing reset token for ${user_email}`);
    //     saveTestToken(`${user_email}::reset`, resetToken);
    // }

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASSWORD,
        },
    });

    const mailOptions = {
        from: `"Gifterate" <${process.env.EMAIL_USER}>`,
        to: user_email,
        subject: "Reset Your Gifterate Password",
        html: `
          <p>You requested a password reset.</p>
          <p>Click the link below to set a new password (valid for 30 minutes):</p>
          <a href="${resetLink}">${resetLink}</a>
          <br/><br/>
          <p>If you didn’t request this, you can safely ignore this email.</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        logger.info("Reset password email sent to: ", user_email);
    } catch (error) {
        logger.error("Failed to send reset email: ", error);
    }
}

export default sendResetEmail;