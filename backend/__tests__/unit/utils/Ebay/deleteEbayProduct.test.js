import { describe, it, expect, vi, beforeEach } from "vitest";
import { deleteEbayProduct } from "../../../../utils/Ebay/deleteEbayProduct.js";

// Import full modules to control mocks
import * as pineconeModule from "../../../../utils/Pinecone/pineconeDeleteOne.js";
import * as logModule from "../../../../utils/Ebay/logEbayProduct.js";
import * as loggerModule from "../../../../utils/logger.js";

import dotenv from "dotenv";
dotenv.config();

// Mock the modules
vi.mock("../../../../utils/Pinecone/pineconeDeleteOne.js", () => ({
  PineconeDeleteOne: vi.fn(),
}));

vi.mock("../../../../utils/Ebay/logEbayProduct.js", () => ({
  logDeletedProduct: vi.fn(),
}));

vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

const mockProduct = {
  externalId: "abc123",
  title: "Test Product",
  destroy: vi.fn(),
};

describe("deleteEbayProduct", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deletes a product and logs all steps", async () => {
    process.env.NODE_ENV = "development";
    console.log("NODE_ENV: ", process.env.NODE_ENV);
    await deleteEbayProduct(mockProduct);

    expect(loggerModule.default.info).toHaveBeenCalledWith(
      "Deleting eBay product: Test Product (abc123)"
    );
    expect(pineconeModule.PineconeDeleteOne).toHaveBeenCalledWith("abc123");
    expect(mockProduct.destroy).toHaveBeenCalled();
    expect(logModule.logDeletedProduct).toHaveBeenCalledWith(mockProduct);
    expect(loggerModule.default.info).toHaveBeenCalledWith("Deleted: Test Product");
    process.env.NODE_ENV = "test";
  });

  it("skips Pinecone delete in test env", async () => {
    await deleteEbayProduct(mockProduct);

    expect(pineconeModule.PineconeDeleteOne).not.toHaveBeenCalled();
    expect(loggerModule.default.info).toHaveBeenCalledWith(
      "Skipping Pinecone delete for Test Product in test mode"
    );
  });

  it("logs and throws if PineconeDeleteOne fails", async () => {
    process.env.NODE_ENV = "development";
    const error = new Error("Pinecone failed");
    pineconeModule.PineconeDeleteOne.mockRejectedValue(error);

    await expect(deleteEbayProduct(mockProduct)).rejects.toThrow("Pinecone failed");

    expect(loggerModule.default.error).toHaveBeenCalledWith(
      "Failed to delete eBay product abc123: Pinecone failed"
    );
    process.env.NODE_ENV = "test";
  });

  it("logs and throws if destroy fails", async () => {
    pineconeModule.PineconeDeleteOne.mockResolvedValue();
    mockProduct.destroy.mockRejectedValue(new Error("DB error"));

    await expect(deleteEbayProduct(mockProduct)).rejects.toThrow("DB error");

    expect(loggerModule.default.error).toHaveBeenCalledWith(
      "Failed to delete eBay product abc123: DB error"
    );
  });

  it("logs and throws if logDeletedProduct fails", async () => {
    pineconeModule.PineconeDeleteOne.mockResolvedValue();
    mockProduct.destroy.mockResolvedValue();
    logModule.logDeletedProduct.mockRejectedValue(new Error("Log failed"));

    await expect(deleteEbayProduct(mockProduct)).rejects.toThrow("Log failed");

    expect(loggerModule.default.error).toHaveBeenCalledWith(
      "Failed to delete eBay product abc123: Log failed"
    );
  });
});
