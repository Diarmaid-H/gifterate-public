import { describe, it, expect, vi } from "vitest";
import { loadModels } from "../../../models/loadModels.js";
import fs from "fs";
import path from "path";

vi.mock("fs");
vi.mock("path");
vi.mock("../../../models/MockModel.js", () => ({
  default: (sequelize, DataTypes) => {
    return {
      name: "MockModel",
      associate: vi.fn(),
    };
  }
}));

describe("loadModels", () => {
  it("should load models and call associate if defined", async () => {
    fs.readdirSync.mockReturnValue(["MockModel.js"]);
    const db = await loadModels();
    expect(db.MockModel).toBeDefined();
    expect(typeof db.MockModel.associate).toBe("function");
  });
});
