import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateEbayProduct } from "../../../../utils/Ebay/updateEbayProduct.js";
import * as logModule from "../../../../utils/Ebay/logEbayProduct.js";
import logger from "../../../../utils/logger.js";

// Mock logger methods
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

// Spy on logUpdatedProduct
vi.mock("../../../../utils/Ebay/logEbayProduct.js", () => ({
  logUpdatedProduct: vi.fn(),
}));

describe("updateEbayProduct", () => {
  let mockProduct;
  let changes;

  beforeEach(() => {
    vi.clearAllMocks();

    mockProduct = {
      title: "Sample Product",
      externalId: "1234567890",
      update: vi.fn(),
    };

    changes = { price: 99.99, available: true };
  });

  it("should call update and logUpdatedProduct and log success messages", async () => {
    await updateEbayProduct(mockProduct, changes);

    expect(mockProduct.update).toHaveBeenCalledWith(changes);
    expect(logModule.logUpdatedProduct).toHaveBeenCalledWith(mockProduct, changes);
    expect(logger.info).toHaveBeenCalledWith(
      `Updating eBay product ${mockProduct.title} (${mockProduct.externalId}) with changes: ${JSON.stringify(changes)}`
    );
    expect(logger.info).toHaveBeenCalledWith(
      `Successfully updated: ${mockProduct.title} (${mockProduct.externalId})`
    );
  });

  it("should log and throw an error if update fails", async () => {
    const error = new Error("Database failure");
    mockProduct.update.mockRejectedValueOnce(error);

    await expect(updateEbayProduct(mockProduct, changes)).rejects.toThrow("Database failure");

    expect(logger.error).toHaveBeenCalledWith(
      `Failed to update eBay product ${mockProduct.externalId}: ${error.message}`
    );

    expect(logModule.logUpdatedProduct).not.toHaveBeenCalled();
  });
});
