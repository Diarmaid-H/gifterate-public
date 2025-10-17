import { getDb } from "./models/index.js";
import dotenv from "dotenv";

dotenv.config();

if (process.env.NODE_ENV !== "test") {
  throw new Error("test.bootstrap.js must only run in test environment");
}

console.log("🔧 Bootstrapping test database...");

try {
  const db = await getDb();
  const { sequelize } = db;

  await sequelize.sync({ force: true }); // Creates tables from models
  console.log("Test database synced");

  await sequelize.close();
  console.log("Connection closed");
} catch (err) {
  console.error("Failed to sync DB:", err);
  process.exit(1);
}
