import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import logger from "../utils/logger.js";

dotenv.config();

const authMiddleware = (req, res, next) => {
    const token = req.cookies.token;

    // console.log("Received token:", token);

    if(!token) { 
        logger.warn("Access denied. No token provided");
        return res.status(401).json({ message: "Access denied. No token provided" });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        logger.error(`Invalid token error: ${error.message}`);
        res.status(401).json({ message: "Invalid token " + error});
    }
};

export default authMiddleware;