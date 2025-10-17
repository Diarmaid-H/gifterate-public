import { describe, it, expect, vi, beforeEach } from "vitest";
import { deleteEtsyProduct } from "../../../../utils/Etsy/deleteEtsyProduct.js";
import * as pineconeUtils from "../../../../utils/Pinecone/pineconeDeleteOne.js";
import * as logModule from "../../../../utils/Etsy/logEtsyProduct.js";
import logger from "../../../../utils/logger.js";
import dotenv from "dotenv";

dotenv.config();

// Mock dependencies
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("../../../../utils/Pinecone/pineconeDeleteOne.js", () => ({
  PineconeDeleteOne: vi.fn(),
}));

vi.mock("../../../../utils/Etsy/logEtsyProduct.js", () => ({
  logDeletedProduct: vi.fn(),
}));

describe("deleteEtsyProduct", () => {
  let mockProduct;

  beforeEach(() => {
    vi.clearAllMocks();

    mockProduct = {
      title: "Vintage Poster",
      externalId: "abc123",
      destroy: vi.fn(),
    };
  });

  it("deletes product from Pinecone, database, and logs deletion", async () => {
    process.env.NODE_ENV = "development";
    await deleteEtsyProduct(mockProduct);

    expect(logger.info).toHaveBeenCalledWith(
      "Deleting ended listing: Vintage Poster (abc123)"
    );

    expect(pineconeUtils.PineconeDeleteOne).toHaveBeenCalledWith("abc123");
    expect(mockProduct.destroy).toHaveBeenCalled();
    expect(logModule.logDeletedProduct).toHaveBeenCalledWith(mockProduct);
    process.env.NODE_ENV = "test";
  });

  it("skips Pinecone delete in test env", async () => {
      await deleteEtsyProduct(mockProduct);
  
      expect(pineconeUtils.PineconeDeleteOne).not.toHaveBeenCalled();
      expect(logModule.logDeletedProduct).toHaveBeenCalledWith(mockProduct);
  });

  it("logs and rethrows errors", async () => {
    process.env.NODE_ENV = "development";

    const error = new Error("Failed to delete");
    mockProduct.destroy.mockRejectedValueOnce(error);

    await expect(deleteEtsyProduct(mockProduct)).rejects.toThrow("Failed to delete");

    expect(logger.error).toHaveBeenCalledWith(
      `Failed to delete abc123: ${error.message}`
    );

    expect(pineconeUtils.PineconeDeleteOne).toHaveBeenCalled(); // Still tries
    expect(mockProduct.destroy).toHaveBeenCalled(); // Fails here
    expect(logModule.logDeletedProduct).not.toHaveBeenCalled(); // Not reached

    process.env.NODE = "test";
  });
});
