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
} from "../../../../utils/Ebay/logEbayProduct.js";

describe("logEbayProduct", () => {
  const product = {
    title: "Handmade Soap",
    externalId: "xyz123",
    source: "ebay",
    price: 15.5,
    link: "https://ebay.com/listing/xyz123",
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


// // __tests__/unit/utils/Ebay/logEbayProduct.test.js

// import { describe, it, expect, vi, beforeEach } from "vitest";
// import fs from "fs";
// import * as logModule from "../../../../utils/Ebay/logEbayProduct";

// vi.mock("fs");

// describe("logEbayProduct", () => {
//   const baseProduct = {
//     title: "Test Product",
//     externalId: "123456",
//     link: "https://example.com/product",
//   };

//   beforeEach(() => {
//     vi.clearAllMocks();
//   });

//   it("logs deleted product correctly", () => {
//     logModule.logDeletedProduct(baseProduct);

//     expect(fs.appendFileSync).toHaveBeenCalledTimes(1);

//     const logEntry = fs.appendFileSync.mock.calls[0][1];
//     expect(logEntry).toMatch(/DELETED: Test Product/);
//     expect(logEntry).toContain("externalId: 123456");
//     expect(logEntry).toContain("source: ebay");
//     expect(logEntry).toContain("link: https://example.com/product");
//   });

//   it("logs updated product correctly with changes", () => {
//     const changes = { price: 20.0, priceUsd: 25.0 };

//     logModule.logUpdatedProduct(baseProduct, changes);

//     expect(fs.appendFileSync).toHaveBeenCalledTimes(1);

//     const logEntry = fs.appendFileSync.mock.calls[0][1];
//     expect(logEntry).toMatch(/UPDATED: Test Product/);
//     expect(logEntry).toContain("externalId: 123456");
//     expect(logEntry).toContain('"price":20');
//     expect(logEntry).toContain('"priceUsd":25');
//     expect(logEntry).toContain("source: ebay");
//     expect(logEntry).toContain("link: https://example.com/product");
//   });
// });
