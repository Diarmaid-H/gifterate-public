import { describe, it, expect } from "vitest";
import sequelize from "../../../config/sequelizeInstance.js";
import configFile from "../../../config/sequelizeConfig.js";
import dotenv from "dotenv";

dotenv.config();

const env = process.env.NODE_ENV || "development";
const config = configFile[env];

describe("Sequelize Instance", () => {
  it("should be initialized with correct config", () => {
    expect(sequelize).toBeDefined();
    expect(typeof sequelize.authenticate).toBe("function");
  });

  it("should connect to the database", async () => {
    await expect(sequelize.authenticate()).resolves.not.toThrow();
  });

  it("should be configured with the correct database name", () => {
    expect(sequelize.config.database).toBe(config.database);
    expect(sequelize.config.username).toBe(config.username);
  });

  afterAll(async () => {
    await sequelize.close();
  });
});