import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { checkEtsyProduct } from "../../../../utils/Etsy/checkEtsyProduct.js";

// Mock axios
vi.mock("axios");

describe("checkEtsyProduct", () => {
  const baseProduct = {
    externalId: "123456",
    title: "Cool Mug",
    price: 20,
    imageUrl: "http://example.com/image.jpg",
    location: "Ireland",
    available: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns no changes when Etsy data matches", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        title: "Cool Mug",
        price: { amount: 2000 }, // cents
        image: "http://example.com/image.jpg",
        Shop: { shop_location: "Ireland" },
        state: "active",
        quantity: 10,
      },
    });

    const result = await checkEtsyProduct(baseProduct);

    expect(result).toEqual({
      exists: true,
      changes: {},
    });
  });

  it("detects and returns changes when Etsy data differs", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        title: "Awesome Mug",
        price: { amount: 2500 },
        image: "http://example.com/updated.jpg",
        Shop: { shop_location: "Germany" },
        state: "active",
        quantity: 5,
      },
    });

    const result = await checkEtsyProduct(baseProduct);

    expect(result).toEqual({
      exists: true,
      changes: {
        title: "Awesome Mug",
        price: 25,
        imageUrl: "http://example.com/updated.jpg",
        location: "Germany",
      },
    });
  });

  it("returns exists: false when product is inactive or out of stock", async () => {
    axios.get.mockResolvedValueOnce({
      data: {
        title: "Cool Mug",
        price: { amount: 2000 },
        image: "http://example.com/image.jpg",
        Shop: { shop_location: "Ireland" },
        state: "inactive", // not active
        quantity: 0,       // no stock
      },
    });

    const result = await checkEtsyProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("returns exists: false when Etsy returns 404", async () => {
    axios.get.mockRejectedValueOnce({
      response: { status: 404 },
    });

    const result = await checkEtsyProduct(baseProduct);

    expect(result).toEqual({ exists: false });
  });

  it("throws error on other request failures", async () => {
    const error = new Error("Network error");
    axios.get.mockRejectedValueOnce(error);

    await expect(checkEtsyProduct(baseProduct)).rejects.toThrow("Network error");
  });
});
