import { describe, it, expect, vi, beforeEach } from "vitest";

// Hoisted mock — must not reference top-level variables
const mockCreateLog = vi.fn();

vi.mock("../../../../models/index.js", () => ({
  getDb: async () => ({
    ProductLog: {
      create: mockCreateLog,
    },
  }),
}));

import {
  logDeletedProduct,
  logUpdatedProduct,
} from "../../../../utils/Etsy/logEtsyProduct.js";

describe("logEtsyProduct", () => {
  const product = {
    title: "Handmade Soap",
    externalId: "xyz123",
    source: "etsy",
    price: 15.5,
    link: "https://etsy.com/listing/xyz123",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs deleted product to correct file", async () => {
    await logDeletedProduct(product);

    expect(mockCreateLog).toHaveBeenCalledTimes(1);
    expect(mockCreateLog).toHaveBeenCalledWith({
      externalId: product.externalId,
      title: product.title,
      price: product.price,
      action: "deleted",
    });
  });

  it("logs updated product with changes to correct file", async() => {
    const changes = { price: 20 };

    await logUpdatedProduct(product, changes);

    expect(mockCreateLog).toHaveBeenCalledTimes(1);
    expect(mockCreateLog).toHaveBeenCalledWith({
      externalId: product.externalId,
      title: product.title,
      price: product.price,
      action: "updated",
      changes,
    });
  });
});
