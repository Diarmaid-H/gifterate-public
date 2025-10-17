import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { enrichEtsyProducts } from "../../../../utils/Etsy/enrichEtsyProducts.js";
import logger from "../../../../utils/logger.js";

// Mocks
vi.mock("axios");
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("enrichEtsyProducts", () => {
  const baseProducts = [
    { listing_id: 1 },
    { listing_id: 2 },
    { listing_id: 3 },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns enriched products with image and location", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        results: [
          {
            listing_id: 1,
            images: [{ url_fullxfull: "http://img.com/1.jpg" }],
            shop: { shipping_from_country_iso: "IE" },
          },
          {
            listing_id: 2,
            images: [{ url_fullxfull: "http://img.com/2.jpg" }],
            shop: { shipping_from_country_iso: "US" },
          },
          {
            listing_id: 3,
            images: [{ url_fullxfull: "http://img.com/3.jpg" }],
            shop: { shipping_from_country_iso: "DE" },
          },
        ],
      },
    });

    const result = await enrichEtsyProducts(baseProducts);

    expect(result).toEqual([
      { listing_id: 1, image: "http://img.com/1.jpg", location: "IE" },
      { listing_id: 2, image: "http://img.com/2.jpg", location: "US" },
      { listing_id: 3, image: "http://img.com/3.jpg", location: "DE" },
    ]);

    expect(logger.info).toHaveBeenCalledWith("Batch API returned 3 enriched results");
    expect(logger.info).toHaveBeenCalledWith("Successfully enriched 3 products");
  });

  it("skips products with missing image or location", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        results: [
          {
            listing_id: 1,
            images: null,
            shop: { shipping_from_country_iso: "IE" },
          },
          {
            listing_id: 2,
            images: [{ url_fullxfull: "http://img.com/2.jpg" }],
            shop: null,
          },
          {
            listing_id: 3,
            images: [{ url_fullxfull: "http://img.com/3.jpg" }],
            shop: { shipping_from_country_iso: "DE" },
          },
        ],
      },
    });

    const result = await enrichEtsyProducts(baseProducts);

    expect(result).toEqual([
      { listing_id: 3, image: "http://img.com/3.jpg", location: "DE" },
    ]);

    expect(logger.warn).toHaveBeenCalledTimes(2);
    expect(logger.info).toHaveBeenCalledWith("Successfully enriched 1 products");
  });

  it("returns empty array and logs error if API call fails", async () => {
    axios.get.mockRejectedValueOnce(new Error("Etsy API failure"));

    const result = await enrichEtsyProducts(baseProducts);

    expect(result).toEqual([]);
    expect(logger.error).toHaveBeenCalledWith(
      "Failed to enrich Etsy products: Etsy API failure"
    );
  });
});
