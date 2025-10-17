import logger from "../utils/logger.js";

const adminMiddleware = (req, res, next) => {
    if(!req.user || !req.user.user_id) {
        logger.warn(`Unauthorised access attempt - No user data`);
        return res.status(401).json({ message: "Unauthorised" });
    }

    if(!req.user.user_is_admin) {
        logger.warn(`Access denied for non-admin user_id: ${req.user.user_id}`);
        return res.status(403).json({ message: "Admin access required" });
    }

    next();
}

export default adminMiddleware;