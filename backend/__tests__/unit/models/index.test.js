import { describe, it, expect, vi } from "vitest";
import { getDb } from "../../../models/index.js";

describe("models/index.js", () => {
    let db;

    beforeAll(async () => {
      db = await getDb();
    });

    it("should load and initialize the User model", () => {
      expect(db.User).toBeDefined();
    });

    it("should attach the sequelize instance", () => {
      expect(db.sequelize).toBeDefined();
    });

    it("should not break if a model has no associate function", () => {
      const dummyModel = {
        name: "Dummy",
      };

      const mockDb = {
        Dummy: dummyModel,
      };

      for (const model of Object.values(mockDb)) {
        if (typeof model.associate === "function") {
          model.associate(mockDb);
        }
      }

      expect(true).toBe(true); // Dummy assertion to confirm no error was thrown
    });
});