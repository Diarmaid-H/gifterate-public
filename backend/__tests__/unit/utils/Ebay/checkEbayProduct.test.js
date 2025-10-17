import { describe, it, expect, vi, beforeEach } from "vitest";
import { checkEbayProduct } from "../../../../utils/Ebay/checkEbayProduct.js";

// Importing the entire module as an object so we can call the mock functions within them to customise their behaviour in the tests.
// These imports don't create the mocks yet, they just import the modules that will be mocked.
import * as getItemModule from "../../../../utils/Ebay/getItemFromEbay.js";
import * as getPriceModule from "../../../../utils/Ebay/getUpdatedEbayProductPrice.js";
import * as loggerModule from "../../../../utils/logger.js";

vi.mock("he", () => ({
  default: {
    decode: vi.fn((str) => str), // basic passthrough
  },
}));

// Mocks
// These vi.mock() calls replace the real module implementations before they are imported, 
// so we can use the mocks instead of the real logic.
// The modules are imported purely so that we are accessing the correct module and function for the mocks in the tests.
// These are hoisted.

// vi.mock mocks the entire module, and by defining our mocks and the functions implementations, 
// we define exactly what should happen when those functions are called - in our case vi.fn() so a default function, 
// until we decide to override this in the tests with our specific implementation.
vi.mock("../../../../utils/Ebay/getItemFromEbay.js", () => ({
  getItemFromEbay: vi.fn(),
}));

vi.mock("../../../../utils/getCurrencyRates.js", () => ({
  getCurrencyRates: vi.fn().mockResolvedValue({ USD: 1 }),
}));

vi.mock("../../../../utils/Ebay/getUpdatedEbayProductPrice.js", () => ({
  getUpdatedEbayProductPrice: vi.fn(),
}));

vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

const baseProduct = {
  externalId: "123",
  title: "Original Title",
  price: 100,
  imageUrl: "http://example.com/old.jpg",
  location: "UK",
  available: true,
};

describe("checkEbayProduct", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns exists: false if item is not found", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue(null);

    const result = await checkEbayProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("returns updated title if different after decoding", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({ title: "Updated Title" });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result.changes.title).toBe("Updated Title");
  });

  it("includes price changes from getUpdatedEbayProductPrice", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({ title: "Original Title" });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({ price: 120 });

    const result = await checkEbayProduct(baseProduct);

    expect(result.changes.price).toBe(120);
  });

  it("returns updated image if image URL has changed", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      image: { imageUrl: "http://example.com/s-l225.jpg" },
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result.changes.imageUrl).toBe("http://example.com/s-l1600.jpg");
  });

  it("returns updated location if changed", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      itemLocation: { country: "US" },
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result.changes.location).toBe("US");
  });

  it("marks product as outdated if status is ENDED", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      status: "ENDED",
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("marks product as outdated if status is WITHDRAWN", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      status: "WITHDRAWN",
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("marks product as outdated if status is EXPIRED", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      status: "EXPIRED",
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("returns exists: false when product is not in stock", async () => {
    getItemModule.getItemFromEbay.mockResolvedValue({
      title: "Original Title",
      estimatedAvailabilities: [{ estimatedAvailabilityStatus: "OUT_OF_STOCK" }],
    });
    getPriceModule.getUpdatedEbayProductPrice.mockResolvedValue({});

    const result = await checkEbayProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("handles 404 error gracefully", async () => {
    const error = { response: { status: 404 } };
    getItemModule.getItemFromEbay.mockRejectedValue(error);

    const result = await checkEbayProduct(baseProduct);

    expect(loggerModule.default.warn).toHaveBeenCalled();
    expect(result).toEqual({ exists: false });
  });

  it("throws non-404 errors and logs them", async () => {
    const error = new Error("Network error");
    getItemModule.getItemFromEbay.mockRejectedValue(error);

    await expect(checkEbayProduct(baseProduct)).rejects.toThrow("Network error");
    expect(loggerModule.default.error).toHaveBeenCalled();
  });
});
