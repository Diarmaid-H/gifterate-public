import nodemailer from "nodemailer";
import dotenv from "dotenv";
import logger from "../logger.js";
import { saveTestToken } from "../Helpers/testTokens.js";

dotenv.config();

//Setup connection to to email service. 
//transporter now has access to the sendMail() function.
const transporter = nodemailer.createTransport({
    // service: "gmail",
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    },
});

const sendVerificationEmail = async (user_email, verificationToken) => {
    if (!user_email || !verificationToken) {
        logger.warn("Email or verification token missing. Email not sent.");
        return;
    }

    const baseUrl = process.env.FRONTEND_URL;

    const verificationLink = `${baseUrl}/api/auth/verify/${encodeURIComponent(verificationToken)}`;
    logger.info(`Verification link: ${verificationLink}`);

    const isE2E = ["staging", "test"].includes(process.env.APP_ENV);

    if (isE2E) {
        logger.info(`[CYPRESS] Storing verification token for ${user_email}`);
        saveTestToken(user_email, verificationToken);
        return;
    }

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: user_email,
        subject: "Verify Your Account",
        // html: `<p>Click <a href="${verificationLink}">here</a> to verify your account.</p>`,
        html: `
            <p>Hi there,</p>
            <p>Welcome to <strong>Gifterate</strong> – we’re excited to have you on board!</p>
            <p>To get started, please verify your email address by clicking the link below:</p>
            <p><a href="${verificationLink}" style="background-color:#4CAF50;color:white;padding:10px 20px;text-decoration:none;border-radius:5px;">Verify My Email</a></p>
            <p>If you didn’t sign up for this account, you can safely ignore this email.</p>
            <p>Thanks and welcome again!<br/>The Gifterate Team</p>
            `
    };

    try {
        await transporter.sendMail(mailOptions); // This sends the email using mailOptions from above.
        logger.info(`Verification email sent to:  ${user_email}`);
    } catch (error) {
        logger.error("Error sending verification email:", error);
    }
};

export default sendVerificationEmail;