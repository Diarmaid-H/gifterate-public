import { describe, it, expect, vi, beforeEach } from "vitest";
import { getEbayProductPrice } from "../../../../utils/Ebay/getEbayProductPrice.js";

// Import the mocked module
import * as currencyModule from "../../../../utils/getCurrencyRates.js";
import * as loggerModule from "../../../../utils/logger.js";

// Mock getCurrencyRates and logger
vi.mock("../../../../utils/getCurrencyRates.js", () => ({
  getCurrencyRates: vi.fn(),
}));

vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("getEbayProductPrice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null and logs if price or currency is missing", async () => {
    const result = await getEbayProductPrice(null, "USD", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing price or currency for product id123"
    );
  });

  it("returns null and logs if currency rates are missing", async () => {
    currencyModule.getCurrencyRates.mockResolvedValue(null);
    const result = await getEbayProductPrice(100, "CAD", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing conversion rates for CAD. Skipping product id123"
    );
  });

  it("converts GBP to USD and EUR", async () => {
    currencyModule.getCurrencyRates
      .mockResolvedValueOnce({ USD: 1.25, EUR: 1.15 }) // outer scope check
      .mockResolvedValueOnce({ USD: 1.25, EUR: 1.15 }); // GBP-specific block

    const result = await getEbayProductPrice(100, "GBP", "id123");
    expect(result.priceUsd).toBeCloseTo(125.0);
    expect(result.priceEur).toBeCloseTo(115.0);
  });

  it("converts EUR to USD", async () => {
    currencyModule.getCurrencyRates
        .mockResolvedValueOnce({ USD: 1.1, EUR: 1.1 }) // first call (global scope)
        .mockResolvedValueOnce({ USD: 1.1 }); // second call (EUR branch)

    const result = await getEbayProductPrice(100, "EUR", "id123");
    expect(result.priceUsd).toBeCloseTo(110.0);
    expect(result.priceEur).toBeCloseTo(100.0);
  });

  it("converts USD to EUR", async () => {
    currencyModule.getCurrencyRates
        .mockResolvedValueOnce({ USD: 1, EUR: 0.9 }) // first call (global)
        .mockResolvedValueOnce({ EUR: 0.9 }); // second call (USD branch)

    const result = await getEbayProductPrice(100, "USD", "id123");
    expect(result.priceUsd).toBeCloseTo(100.0);
    expect(result.priceEur).toBeCloseTo(90.0);
  });

  it("converts other currencies (e.g. CAD)", async () => {
    currencyModule.getCurrencyRates
        .mockResolvedValueOnce({ USD: 0.8, EUR: 0.7 }) // first call
        .mockResolvedValueOnce({ USD: 0.8, EUR: 0.7 }); // second call

    const result = await getEbayProductPrice(100, "CAD", "id123");
    expect(result.priceUsd).toBeCloseTo(80.0);
    expect(result.priceEur).toBeCloseTo(70.0);
  });

  it("returns null and logs if global currency rates are missing", async () => {
    currencyModule.getCurrencyRates.mockResolvedValue(null);

    const result = await getEbayProductPrice(100, "EUR", "id123");

    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing conversion rates for EUR. Skipping product id123"
    );
  });

  it("returns null and logs if USD or EUR rate is missing for GBP", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.2, EUR: 1.1 }) // global call
                                .mockResolvedValueOnce({});   // GBP call

    const result = await getEbayProductPrice(100, "GBP", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing GBP conversion rates. Skipping product id123"
    );
  });

  it("returns null and logs if USD rate is missing for EUR", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.2, EUR: 1.1  })
                                   .mockResolvedValueOnce({});

    const result = await getEbayProductPrice(100, "EUR", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing EUR->USD rate. Skipping product id123"
    );
  });

  it("returns null and logs if EUR rate is missing for USD", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.0, EUR: 0.9 })
                                   .mockResolvedValueOnce({});

    const result = await getEbayProductPrice(100, "USD", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing USD->EUR rate. Skipping product id123"
    );
  });

  it("returns null and logs if USD or EUR rate is missing for other currencies", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 0.75, EUR: 0.65 })
                                  .mockResolvedValueOnce({}); // fallback case

    const result = await getEbayProductPrice(100, "AUD", "id123");
    expect(result).toBeNull();
    expect(loggerModule.default.warn).toHaveBeenCalledWith(
      "Missing conversion rates for AUD. Skipping product id123"
    );
  });
});
