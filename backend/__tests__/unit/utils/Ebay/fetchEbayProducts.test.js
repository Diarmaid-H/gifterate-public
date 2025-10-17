import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { fetchEbayProducts } from "../../../../utils/Ebay/fetchEbayProducts.js";
import * as tokenModule from "../../../../utils/Ebay/getEbayAccessToken.js";
import logger from "../../../../utils/logger.js";

// Mock axios
vi.mock("axios");

// Mock getEbayAccessToken
vi.mock("../../../../utils/Ebay/getEbayAccessToken.js");

// Mock logger to suppress logs during tests
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("fetchEbayProducts", () => {
  const mockToken = "mocked-token";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns filtered items on success", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue(mockToken);
    axios.get.mockResolvedValue({
      data: {
        itemSummaries: [
          {
            title: "Brand New Shoes",
            estimatedAvailableQuantity: 5,
          },
          {
            title: "Used Item",
            estimatedAvailableQuantity: 10,
          },
          {
            title: "Erotic Novel",
            estimatedAvailableQuantity: 5,
          },
          {
            title: "Cheap Gadget",
            estimatedAvailableQuantity: 1,
          },
        ],
      },
    });

    const result = await fetchEbayProducts({ query: "shoes", limit: 10 });

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Brand New Shoes");
  });

  it("returns empty array if token fetch fails", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue(null);

    const result = await fetchEbayProducts({ query: "shoes", limit: 5 });

    expect(result).toEqual([]);
    expect(logger.error).toHaveBeenCalledWith("Failed to get OAuth Token in fetchEbayProducts");
  });

  it("returns empty array and logs error if axios fails", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue(mockToken);
    axios.get.mockRejectedValue({ response: { data: "API failure" } });

    const result = await fetchEbayProducts({ query: "shoes", limit: 5 });

    expect(result).toEqual([]);
    expect(logger.error).toHaveBeenCalledWith("Error fetching from Browse API:", "API failure");
  });

  it("returns empty array when no items returned", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue(mockToken);
    axios.get.mockResolvedValue({ data: {} });

    const result = await fetchEbayProducts({ query: "shoes", limit: 5 });

    expect(result).toEqual([]);
  });
});
