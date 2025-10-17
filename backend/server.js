// This file creates an instance of the express app to attach middleware, define routes, configure settings, and start the server.

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sequelize from "./config/sequelizeInstance.js";
import authRoutes from "./routes/authRoutes.js";
import accountRoutes from "./routes/accountRoutes.js";
import questionsRoutes from "./routes/questionsRoutes.js";
import productsRoutes from "./routes/productsRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import logger from "./utils/logger.js";
import helmet from 'helmet';
import cookieParser from "cookie-parser";

dotenv.config();

const app = express();

const NODE_ENV = (process.env.NODE_ENV || "").trim().toLowerCase();
const APP_ENV = (process.env.APP_ENV || "").trim().toLowerCase();

// Behind Render's proxy, so secure cookies & IPs work
app.set("trust proxy", 1);

// CSP tells the browser what sources of content it can load — scripts, styles, images....
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"], // Only allow content from the same origin.
    scriptSrc: ["'self'", "https://accounts.google.com", "https://www.gstatic.com"], // allows scripts from your domain and Google login scripts.
    frameSrc: ["https://www.google.com", "https://www.gstatic.com"],
    connectSrc: ["'self'", "https://oauth2.googleapis.com"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https://i.ebayimg.com", "https://i.etsystatic.com" ],
    objectSrc: ["'none'"], // Prevents embedding things like Flash or Java applets.
    upgradeInsecureRequests: [],
  }
}));

// Reads cookies from request header and makes them available as JS objects on req.cookies
app.use(cookieParser());

// Parses incoming requests if sent in JSON format into JS objects, and attaches them to req.body.
app.use(express.json());
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "x-cypress-test"],
    methods: ["GET","POST","PUT","PATCH","DELETE","OPTIONS"]
}));

app.get("/healthz", (req, res) => {
  res.status(200).send("ok");
});

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/questions", questionsRoutes);
app.use("/api/products", productsRoutes);

if (["staging", "test"].includes(process.env.APP_ENV)) {
  app.use("/api", testRoutes);
}
// app.use("/api", testRoutes);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Connected to PostgreSQL");

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Running in: ${NODE_ENV}`);
      logger.info(`[SERVER START] APP_ENV = ${APP_ENV}`);
    });
  } catch (error) {
    logger.error("PostgreSQL connection error:", error);
    process.exit(1);
  }
};

// --- Decide whether to listen ---
if (NODE_ENV === "test") {
  if (APP_ENV === "e2e") {
    // Cypress E2E: run real server against TEST DB
    startServer();
  } else {
    // Vitest / unit tests: don’t start listener, just export app
    logger.info("Running in test mode (no server listener)");
  }
} else {
  // Development / Production: always start
  startServer();
}

export default app; 