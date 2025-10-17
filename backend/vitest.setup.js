import { afterEach, vi } from "vitest";
import { getDb } from "./models/index.js";
import dotenv from "dotenv";

dotenv.config();

if (process.env.NODE_ENV !== "test") {
  throw new Error("vitest.setup.js must only run when NODE_ENV is 'test'");
}

let sequelize;

beforeEach(async () => {
  const db = await getDb();
  sequelize = db.sequelize;
  await sequelize.truncate({ cascade: true }); // Clear data
});

afterAll(async () => {
  if (sequelize) {
    await sequelize.close();
    console.log("🔌 DB connection closed after tests");
  }
});
