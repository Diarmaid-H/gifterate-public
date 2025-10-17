import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import authMiddleware from "../middleware/authMiddleware.js"
import { forgotPasswordLimiter, loginLimiter, registerLimiter, oauthRegisterLimiter } from "../middleware/rateLimitMiddleware.js";
import { v4 as uuidv4 } from "uuid";
import sendVerificationEmail from "../utils/Email/sendEmail.js";
import crypto from "crypto";
import nodemailer from "nodemailer";
import sendResetEmail from "../utils/Email/sendResetEmail.js";
import { Op } from "sequelize";
import client from "../utils/Google/googleClient.js";
import logger from "../utils/logger.js";
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from "../schemas/authSchemas.js";
import { getDb } from "../models/index.js";
import { getTestToken } from "../utils/Helpers/testTokens.js";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const disposableDomains = require("disposable-email-domains");

dotenv.config();

const router = express.Router();

const frontendUrl = process.env.FRONTEND_URL;

const IS_PROD = process.env.NODE_ENV === "production";

function isDisposableEmail(email) {
    const domain = email.split('@')[1].toLowerCase();
    return disposableDomains.includes(domain);
}

router.post("/register", registerLimiter, async (req, res) => {
    try {
        const { error, value } = registerSchema.validate(req.body);
        if(error) {
            logger.warn(`Validation error: ${error.message} from IP: ${req.ip}`);
            return res.status(400).json({ message: 
                // "Invalid name, email or password format. Must use a valid name, email, and password must be at least 8 characters long, include one uppercase, one lowercase character, a number, and a special character."
                error.details[0].message,    
            });
        }

        const { user_email, user_password, user_name } = value;

        const { User } = await getDb();

        const existingUser = await User.findOne({ where: { user_email } });
        if(existingUser) {
            logger.warn(`User attempted to register a pre-registered account - user_email: ${user_email}`);
            return res.status(400).json({ message: "Unable to create account. Please check your details and try again. If you signed up with Google, you need to sign in using Google." });
        }

        if(isDisposableEmail(user_email)) {
            logger.warn(`Registration attempt using disposable email: ${user_email} from IP: ${req.ip}`);
            return res.status(400).json({ message: "Disposable email addresses are not allowed." });
        }

        const hashedPassword = await bcrypt.hash(user_password, 12);

        const verificationToken = uuidv4();

        const newUser = await User.create({
            user_email,
            user_password_hash: hashedPassword,
            user_name,
            user_is_verified: false,
            user_verification_token: verificationToken
        });

        logger.info(`User account created successfully for user_id=${newUser.user_id} ip=${req.ip}`);

        await sendVerificationEmail(user_email, verificationToken);

        res.status(201).json({ 
            message: "User registered successfully! Check your email to verify your account.", 
            user_id: newUser.user_id, 
        });
    } catch (error) {
        logger.error(`Error creating account from IP: ${req.ip}. Error - ${error.message}`);
        res.status(500).json({ message: "We had a server issue creating your account, please try again."});
    }
});

router.post("/google", oauthRegisterLimiter, async (req, res) => {
    const { token } = req.body; // This is the token sent from Google

    try {
        // This checks the token Google sends after a user has connected their gmail, to ensure it's a valid token.
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        // const ticket = await verifyIdToken(token);

        let userCreated = false;

        const payload = ticket.getPayload();
        const email = payload.email;

        const { User } = await getDb();

        let user = await User.findOne({ where: { user_email: email } });

        if(user) {
            if (user.user_password_hash !== null) {
                logger.warn(`User attempted Google registration/login with an existing manual signup account. User email - ${email}`);
                return res.status(403).json({
                    message: "This email is already registered with a password. Please sign in manually."
                });
            }
        } else {
            user = await User.create({
                user_email: email,
                user_password_hash: null,
                user_is_verified: true,
                user_verification_token: null,
                user_is_google_user: true,
            });
            userCreated = true;
        }

        const jwtToken = jwt.sign({ user_id: user.user_id, user_is_admin: user.user_is_admin }, process.env.JWT_SECRET, {
            expiresIn: "28d",
        });

        if(userCreated) { 
            logger.info(`User signed up with Google, user_id=${user.user_id}, ip=${req.ip}`);
        } else {
            logger.info(`User signed in with Google, user_id=${user.user_id}, ip=${req.ip}`);
        }

        res.cookie("token", jwtToken, {
            httpOnly: true,
            secure: IS_PROD,
            sameSite: "Lax",
            path: "/",
            maxAge: 30 * 24 * 60 * 60 * 1000,
        });
        res.status(200).json({
            message: userCreated ? "Signed up with Google" : "Signed in with Google"
        });
        
    } catch (error) {
        logger.error(`Error signing in or registering account with Google from IP: ${req.ip}. Error - ${error.message}`);
        res.status(401).json({ message: "Invalid Google token" });
    }
});

router.get("/verify/:token", async (req, res) => {
    try{
        const { token } = req.params;
        const decodedToken = decodeURIComponent(token);

        const { User } = await getDb();

        const user = await User.findOne({ where: { user_verification_token: decodedToken } });

        if (!user) {
            logger.warn(`Invalid/expired verification attempt from IP: ${req.ip}`);
            return res.status(400).json({ message: "Invalid or expired verification link" });
        }

        // If the user exists but is already verified
        if (user.user_is_verified) {
            logger.info(`User already verified, user_id=${user.user_id}, ip=${req.ip}`);
            return res.redirect(`${frontendUrl}/login?verified=true`);
        }

        user.user_is_verified = true;
        user.user_verification_token = null;
        await user.save();

        logger.info(`User account verified for user_id=${user.user_id} ip=${req.ip}`);

        logger.info(`[VERIFY] Redirecting to ${frontendUrl}/login?verified=true for user_id=${user.user_id} ip=${req.ip}`);
        res.redirect(`${frontendUrl}/login?verified=true`);
    } catch (error) {
        logger.error(`Error verifying user account from IP: ${req.ip}`);
        res.status(500).json({ message: "We had a server issue verifying your account, please try again." });
    }
});

router.post("/login", loginLimiter, async (req, res) => {
    let user_email = "";
    try {
        const { error, value } = loginSchema.validate(req.body);
        if(error) {
            logger.warn(`Login validation error= ${error.message} from ip=${req.ip}`);
            return res.status(400).json({ message: 
                error.details[0].message,    
            });
        }

        user_email = value.user_email;
        const { user_password } = value;

        const { User } = await getDb();

        const user = await User.findOne( { where: { user_email } } );
        if(!user) { 
            logger.warn(`Login attempt failed from ip=${req.ip} - invalid email or password`);
            return res.status(400).json({ message: "Email or password is invalid" });
        }

        const isMatch = await bcrypt.compare(user_password, user.user_password_hash);
        if(!isMatch) { 
            logger.warn(`Login attempt failed - incorrect password for user_id=${user.user_id}`);
            return res.status(400).json({ message: "Email or password is invalid" });
        }

        const token = jwt.sign({ 
            user_id: user.user_id, user_is_admin: user.user_is_admin }, 
            process.env.JWT_SECRET, { expiresIn: "28d" }
        );

        logger.info(`User logged in with user_id=${user.user_id} ip=${req.ip}`);

        res.cookie("token", token, {
            httpOnly: true,
            secure: IS_PROD,
            sameSite: "Lax",
            path: "/",
            maxAge: 30 * 24 * 60 * 60 * 1000
        });

        res.status(200).json({ 
            message: "Login successful", 
            user: { user_id: user.user_id, user_email: user.user_email, user_is_admin: user.user_is_admin } 
        });
        
    } catch (error) {
        logger.error(`Error logging in user with user_email=${user_email} ip=${req.ip}. Error - ${error.message}`);
        res.status(500).json({ message: "We had a server issue logging in, please try again." });
    }
});

router.post("/forgot-password", forgotPasswordLimiter, async (req, res) => {

    const { error, value } = forgotPasswordSchema.validate(req.body);
    if(error) {
        logger.warn(`Validation error: ${error.message} from IP: ${req.ip}`);
        return res.status(400).json({ message: "Invalid email format."});
    }

    const { user_email } = value;

    try {
        const { User } = await getDb();

        const user = await User.findOne({ where: { user_email } });

        if(!user) {
            logger.warn(`Forgot password failed - user not found with email=${user_email} ip=${req.ip}`);
            return res.status(200).json({
                message: "If this email exists, a reset link has been sent."
            });
        }

        const now = new Date();
        const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

        if(user.user_reset_request_time && user.user_reset_request_time > oneHourAgo) {
            if(user.user_reset_request_count >= 3) {
                logger.warn(`Password reset failed - too many requests. Email=${user_email} ip=${req.ip}`);
                return res.status(429).json({
                    message: "Too many password reset requests. Please try again later"
                });
            }
            user.user_reset_request_count += 1;
        } else {
            user.user_reset_request_count = 1;
            user.user_reset_request_time = now;
        }

        const token = crypto.randomBytes(32).toString("hex");
        const expires = new Date(Date.now() + 30 * 60 * 1000);

        user.user_password_reset_token = token;
        user.user_password_reset_expires = expires;

        logger.info(`Password reset token being saved to DB for user_id=${user.user_id} ip=${req.ip}.`);

        await user.save();

        await sendResetEmail(user_email, token);

        logger.info(`Password reset link sent to user_id=${user.user_id} ip=${req.ip}`)

        return res.status(200).json({
            message: "If this email exists, a reset link has been sent."
        });
    } catch (error) {
        logger.error(`Password reset error from email=${user_email} ip=${req.ip}. Error = ${error.message}`);
        return res.status(500).json({
            message: "We had a server issue with forgot password. Please try again.",
        });
    }
});

router.post("/reset-password/:token", async (req, res) => {
    const { token } = req.params;
    //const { newPassword } = req.body;

    const { error, value } = resetPasswordSchema.validate(req.body);
    if(error) {
        logger.warn(`Reset password validation error=${error.message} from IP=${req.ip}`);
        return res.status(400).json({ message: "Invalid password, must be at least 8 characters long, and include uppercase, lowercase, a number, and a special character."});
    }

    const { newPassword } = value;

    try {
        const { User } = await getDb();

        const user = await User.findOne({
            where: {
              user_password_reset_token: token,
            },
          });
          
          if (!user) {
            logger.warn(`Password reset failed - no user found from IP: ${req.ip}`);
            return res.status(400).json({ message: "Invalid or expired token." });
          }
          
          if (user.user_password_reset_expires < new Date()) {
            logger.warn(`Password reset failed - user account found, but token is expired, user_id=${user.user_id} Token - ${token}`);
            return res.status(400).json({ message: "Token has expired." });
          }

        // console.log("DB token:", user.user_password_reset_token);
        // console.log("DB expiry:", user.user_password_reset_expires);
        // console.log("Now:", new Date());

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        user.user_password_hash = hashedPassword;
        user.user_password_reset_token = null;
        user.user_password_reset_expires = null;

        await user.save();

        logger.info(`Password reset success for user_id=${user.user_id}`);

        return res.status(200).json({
            message: "Password has been successfully reset.",
        });
    } catch (error) {
        logger.error(`Password reset error from IP=${req.ip}. Error= ${error.message}`);
        return res.status(500).json({
            message: "We had a server issue resetting your password. Please try again.",
        });
    }
});

router.post("/logout", authMiddleware, async (req, res) => {

  // Add in try catch block?
  
  res.clearCookie("token", {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "Lax",
    path: "/",
  });

  logger.info(`User logged out successfully for user_id=${req.user.user_id} ip=${req.ip}`);
  return res.status(200).json({ message: "Logged out successfully!" });
});


export default router;