import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { passwordUpdateLimiter, nameUpdateLimiter, emailUpdateLimiter } from "../middleware/rateLimitMiddleware.js";
import logger from "../utils/logger.js";
import { nameUpdateSchema, emailUpdateSchema, passwordUpdateSchema } from "../schemas/authSchemas.js";
import { getDb } from "../models/index.js";
import { UUIDV4 } from "sequelize";
import sendUpdateEmailVerification from "../utils/Email/sendUpdateEmailVerification.js";

dotenv.config();

const router = express.Router();

const frontendUrl = process.env.FRONTEND_URL;

router.get("/", authMiddleware, async (req, res) => {
        try {
            const { User } = await getDb();

            const user = await User.findOne( {
                where: { user_id: req.user.user_id },
                attributes: ["user_id", "user_email", "user_name", "user_created_at", "user_is_google_user", "user_is_admin"],
            });
    
            if(!user) { 
                logger.warn(`User account not found for user id=${req.user?.user_id} ip=${req.ip}`)
                return res.status(400).json( { message: "User not found" } );
            }
            console.log(req.user);
            res.json(user);
        } catch (error) {
            //console.error(error);
            logger.error(`Failed to retrieve user account for user id=${req.user?.user_id} ip=${req.ip}. Error= ${error.message}`);
            res.status(500).json({ message: "We had a server issue finding your account, please try again."});
        }
});
    
router.put("/name", authMiddleware, nameUpdateLimiter, async (req, res) => {
        try {
            const { User } = await getDb();

            const { error, value } = nameUpdateSchema.validate(req.body);
            if(error) {
                logger.warn(`Name update validation error=${error.message} from user_id=${req.user?.user_id} ip=${req.ip}`);
                return res.status(400).json({ message: "Invalid name provided."});
            }

            const { user_name } = value;

            const user = await User.findOne( {
                where: { user_id: req.user.user_id },
            });
    
            if(!user) {
                logger.warn(`User not found for name update for user_id=${req.user.user_id} ip=${req.ip}`);
                return res.status(400).json( { message: "We had an issue updating your name, please try again." } );
            }

            user.user_name = user_name;
            await user.save();

            logger.info(`User name updated for user_id=${user.user_id}, ip=${req.ip} new name=${user.user_name}`);
    
            res.json({ message: "Name updated successfully ", user_name: user.user_name });
        } catch (error) {
            logger.error(`Error updating user name for user_id=${req.user?.user_id} ip=${req.ip} . Error= ${error.message}`);
            res.status(500).json({ message: "We had a server issue updating your name, please try again."});
        }
});

router.put("/email", authMiddleware, emailUpdateLimiter, async (req, res) => {
    try {
        const { User } = await getDb();

        const { error, value } = emailUpdateSchema.validate(req.body);
        if(error) {
            logger.warn(`Email update validation error=${error.message} for user_id=${req.user?.user_id} ip=${req.ip}`);
            return res.status(400).json({ message: "Invalid email provided."});
        }

        const { user_email } = value;

        const existingUser = await User.findOne({
            where: { user_email },
        });

        if (existingUser) {
            logger.warn(
                `Attempted email update to an already registered email for user_id=${existingUser.user_id} from ip=${req.ip}`
            );
            return res.status(400).json({
                message: "Cannot update to this email address.",
            });
        }

        const user = await User.findOne( {
            where: { user_id: req.user.user_id },
        });

        if(!user) { 
            logger.warn(`User not found for email update - user_id=${req.user.user_id} ip=${req.ip}`);
            return res.status(400).json( { message: "We had an issue updating your email, please try again." } );
        }

        if (user.user_password_hash === null) {
            logger.warn(`Google user attempted email update - user_id=${user.user_id} ip=${req.ip}`);
            return res.status(403).json({
                message: "This email is linked to your Google account and cannot be changed."
            });
        }

        const verificationToken = uuidv4();

        user.user_verification_token = verificationToken;
        user.user_temp_email = user_email;
        user.user_is_verified = false;

        //user.user_email = user_email;
        await user.save();

        await sendUpdateEmailVerification(user_email, verificationToken);

        logger.info(`User email updated for user_id=${user.user_id} ip=${req.ip} new email=${user.user_email}`)

        return res.json({ message: "Verification email sent to your new address. Please confirm to complete the update.", user_email});
    } catch (error) {
        logger.error(`Error updating user email for user_id=${req.user?.user_id} ip=${req.ip} Error=${error.message}`);
        res.status(500).json({ message: "We had a server issue updating your email, please try again."});
    }
});

router.get("/verify-new-email/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const decodedToken = decodeURIComponent(token);

    const { User } = await getDb();

    const user = await User.findOne({ where: { user_verification_token: decodedToken } });

    if (!user || !user.user_temp_email) {
      return res.status(400).json({ message: "Invalid or expired verification link." });
    }

    user.user_email = user.user_temp_email;
    user.user_temp_email = null;
    user.user_is_verified = true;
    user.user_verification_token = null;

    await user.save();

    logger.info(`User email updated and verified for user_id=${user.user_id} ip=${req.ip}`);

    res.redirect(`${frontendUrl}/account?email_verified=true`);
  } catch (error) {
    logger.error(`Error verifying new email from ip=${req.ip} Error=${error.message}`);
    res.status(500).json({ message: "We had a server issue verifying your new email, please try again." });
  }
});

router.put("/password", authMiddleware, passwordUpdateLimiter, async (req, res) => {
    try {
        const { User } = await getDb();

        const { error, value } = passwordUpdateSchema.validate(req.body);
        if(error) {
            logger.warn(`Password update validation error=${error.message} from user_id=${req.user?.user_id} ip=${req.ip}`);
            return res.status(400).json({ message: error.message });
        }

        const { currentPassword, newPassword } = value;

        const user = await User.findOne( {
            where: { user_id: req.user.user_id },
        });

        if(!user) { 
            logger.warn(`User not found for password update for user_id=${req.user.user_id} ip=${req.ip}`);
            return res.status(400).json( { message: "We had an issue updating your password, please try again." } );
        }

        const isValid = await bcrypt.compare(currentPassword, user.user_password_hash);
        if(!isValid) {
            logger.warn(`Password update - Invalid current password for user_id=${req.user.user_id} ip=${req.ip}`);
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.user_password_hash);
        if (isSamePassword) {
            logger.warn(`User password update is the same as old password for user_id=${req.user.user_id} ip=${req.ip}`);
            return res.status(400).json({ message: "New password cannot be the same as the old one" });
        }
        
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.user_password_hash = hashedPassword;

        await user.save();

        logger.info(`Password updated for user_id=${req.user.user_id} ip=${req.ip}`);

        res.status(201).json({ message: "Password updated successfully!" });
    } catch (error) {
        logger.error(`Password update error for user_id=${req.user?.user_id} ip=${req.ip}. Error=${error.message}`);
        res.status(500).json({ message: "We had a server issue updating your password, please try again."});
    }
});

router.delete("/delete", authMiddleware, async (req, res) => {
    try {
        const { User } = await getDb();

        const user = await User.findOne( {
            where: { user_id: req.user.user_id },
        });

        if(!user) {
            logger.warn(`User not found for account deletion for user_id=${req.user.user_id} ip=${req.ip}`);
            return res.status(400).json( { message: "We had an issue deleting your account, please try again." } );
        }

        const id = req.user.user_id;

        await user.destroy();

        logger.info(`Account successfully deleted for user_id=${id} ip=${req.ip}`);

        res.status(200).json({ message: "Account deleted successfully!" });
    } catch (error) {
        logger.error(`Error deleting account for user_id=${req.user?.user_id} ip=${req.ip} Error= ${error.message}`);
        res.status(500).json({ message: "We had a server issue deleting your account, please try again." });
    }   
});

export default router;