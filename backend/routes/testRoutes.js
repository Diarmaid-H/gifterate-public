import express from "express";
import { getTestToken } from "../utils/Helpers/testTokens.js";
import dotenv from "dotenv";
import { getDb } from "../models/index.js";
import logger from "../utils/logger.js";

dotenv.config();

const router = express.Router();

router.get("/testing/verification-token", (req, res) => {
    const email = req.query.email;
    const token = getTestToken(email);

    console.log("[TEST ROUTE]", {
        email,
        token: getTestToken(email)
    });

    if(!token) {
        logger.error("Token not found for /verification-token route");
        return res.status(404).json({ message: "Token not found" });
    }

    res.status(200).json({ token });
});

router.get("/testing/reset-token", (req, res) => {

  const email = String(req.query.email || "");

  if (!email) {
    logger.error("Email not found for /reset-token route");
    return res.status(400).json({ message: "email is required" });
  }

  // sendResetEmail saves under `${email}::reset` during E2E runs
  const token = getTestToken(`${email}::reset`);
  if (!token) {
    logger.error("Token not found for /reset-token route");
    return res.status(404).json({ message: "Token not found" });
  }

  logger.info("Email and token found in /testing/reset-token. Token now being returned");

  return res.status(200).json({ token });
});

// router.post("/testing/reset-db", async (req, res) => {
//   console.log("/api/testing/reset-db called");
//   try {
//     const db = await getDb();

//     const modelNames = Object.keys(db.sequelize.models);
//     console.log("Truncating models:", modelNames);

//     for (const name of modelNames) {
//       const model = db.sequelize.models[name];
//       await model.truncate({ cascade: true, restartIdentity: true });
//     }

//     res.status(200).send({ ok: true });
//   } catch (err) {
//     console.error("DB reset failed:", err);
//     res.status(500).json({ error: err.message });
//   }
// });

export default router;