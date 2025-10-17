import winston from "winston";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

let transports;

if (process.env.NODE_ENV === "production") {
  // On Render only log to console
  transports = [new winston.transports.Console()];
} else {
  // Local dev use existing file + console transports
  transports = [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
    new winston.transports.Console(),
  ];
}

const logger = winston.createLogger({
    level: 'info',

    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
            // Get the caller file from the stack trace
            const errorStack = new Error().stack?.split("\n");
            const stackLine = errorStack?.[10] || ""; // Line 10 usually points to caller
            const match = stackLine.match(/\((.*):\d+:\d+\)/);
            const fullPath = match?.[1] || "unknown";
            const filename = path.basename(fullPath);
            return `${timestamp} [${level.toUpperCase()}] [${filename}]: ${message}`;
        })
    ),

    transports,
});

export default logger;