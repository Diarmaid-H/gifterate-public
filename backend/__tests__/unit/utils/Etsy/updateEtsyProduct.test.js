import { describe, it, expect, vi, beforeEach } from "vitest";
import { updateEtsyProduct } from "../../../../utils/Etsy/updateEtsyProduct.js";
import * as logger from "../../../../utils/logger.js";
import * as currencyUtils from "../../../../utils/getCurrencyRates.js";
import * as logModule from "../../../../utils/Etsy/logEtsyProduct.js";

// Mocks
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("../../../../utils/getCurrencyRates.js", () => ({
  getCurrencyRates: vi.fn(),
}));

vi.mock("../../../../utils/Etsy/logEtsyProduct.js", () => ({
  logUpdatedProduct: vi.fn(),
}));

describe("updateEtsyProduct", () => {
  const mockProduct = {
    title: "Macrame Plant Hanger",
    externalId: "etsy123",
    update: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("updates product without price changes", async () => {
    const changes = { title: "Updated Title" };

    await updateEtsyProduct(mockProduct, changes);

    expect(mockProduct.update).toHaveBeenCalledWith(changes);
    expect(logModule.logUpdatedProduct).toHaveBeenCalledWith(mockProduct, changes);
    expect(logger.default.info).toHaveBeenCalledWith(
      `Successfully updated: ${mockProduct.title} (${mockProduct.externalId})`
    );
  });

  it("updates price and calculates currency values when rates are available", async () => {
    const changes = { price: 50 };
    currencyUtils.getCurrencyRates.mockResolvedValueOnce({ USD: 1, EUR: 0.9 });

    await updateEtsyProduct(mockProduct, changes);

    expect(currencyUtils.getCurrencyRates).toHaveBeenCalledWith("USD");
    expect(changes.priceUsd).toBe(50);
    expect(changes.priceEur).toBe(45);
    expect(mockProduct.update).toHaveBeenCalledWith(changes);
  });

  it("logs a warning if currency rates are missing", async () => {
    const changes = { price: 75 };
    currencyUtils.getCurrencyRates.mockResolvedValueOnce({});

    await updateEtsyProduct(mockProduct, changes);

    expect(logger.default.warn).toHaveBeenCalledWith(
      "Missing currency rates for USD. Skipping currency updates."
    );
    expect(mockProduct.update).toHaveBeenCalledWith(changes);
    expect(changes).not.toHaveProperty("priceUsd");
    expect(changes).not.toHaveProperty("priceEur");
  });

  it("logs and rethrows errors from product.update()", async () => {
    const error = new Error("DB update failed");
    const changes = { title: "Bad Update" };
    mockProduct.update.mockRejectedValueOnce(error);

    await expect(updateEtsyProduct(mockProduct, changes)).rejects.toThrow("DB update failed");

    expect(logger.default.error).toHaveBeenCalledWith(
      `Failed to update product ${mockProduct.externalId}: ${error.message}`
    );
    expect(logModule.logUpdatedProduct).not.toHaveBeenCalled();
  });
});
