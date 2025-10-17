import { describe, it, expect, vi, beforeEach } from "vitest";
import { getUpdatedEbayProductPrice } from "../../../../utils/Ebay/getUpdatedEbayProductPrice.js";

// Mock getCurrencyRates
import * as currencyModule from "../../../../utils/getCurrencyRates.js";

vi.mock("../../../../utils/getCurrencyRates.js", () => ({
  getCurrencyRates: vi.fn(),
}));

describe("getUpdatedEbayProductPrice", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const baseItem = {
    price: {
      value: "100",
      currency: "GBP",
    },
  };

  it("returns updated price and conversions for GBP if price has changed", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.25, EUR: 1.15 });

    const result = await getUpdatedEbayProductPrice(baseItem, 90);

    expect(result).toEqual({
      price: 100,
      priceUsd: 125,
      priceEur: 115,
    });
  });

  it("does not return 'price' key for GBP if price is unchanged", async () => {
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.2, EUR: 1.1 });

    const result = await getUpdatedEbayProductPrice(baseItem, 100);

    expect(result).toEqual({
      priceUsd: 120,
      priceEur: 110,
    });
  });

  it("returns converted and updated price for non-GBP (e.g. EUR) if changed", async () => {
    const eurItem = {
      price: {
        value: "50",
        currency: "EUR",
      },
    };

    currencyModule.getCurrencyRates
      .mockResolvedValueOnce({ GBP: 0.85 })         // convert to GBP
      .mockResolvedValueOnce({ USD: 1.3, EUR: 1.15 }); // convert GBP to USD/EUR

    const result = await getUpdatedEbayProductPrice(eurItem, 40);

    expect(result).toEqual({
      price: 42.5,              // 50 * 0.85
      priceUsd: 55.25,          // 42.5 * 1.3
      priceEur: 48.87,         // 42.5 * 1.15
    });
  });

  it("returns no 'price' if converted price matches current for non-GBP", async () => {
    const item = {
      price: {
        value: "50",
        currency: "CAD",
      },
    };

    currencyModule.getCurrencyRates
      .mockResolvedValueOnce({ GBP: 0.9 }) // convert to GBP
      .mockResolvedValueOnce({ USD: 1.1, EUR: 1.05 });

    const result = await getUpdatedEbayProductPrice(item, 45); // 50 * 0.9 = 45

    expect(result).toEqual({
      priceUsd: 49.5,
      priceEur: 47.25,
    });
  });

  it("returns empty object if required exchange rates are missing", async () => {
    currencyModule.getCurrencyRates
        .mockResolvedValueOnce(null); 

    const result = await getUpdatedEbayProductPrice(baseItem, 90);

    expect(result).toEqual({});
  });

  it("handles null or undefined item.price.value safely", async () => {
    const item = { price: { value: null, currency: "GBP" } };
    currencyModule.getCurrencyRates.mockResolvedValueOnce({ USD: 1.25, EUR: 1.15 });

    const result = await getUpdatedEbayProductPrice(item, null);

    expect(result).toEqual({});
  });
});
