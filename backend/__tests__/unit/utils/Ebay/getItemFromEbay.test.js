import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { getItemFromEbay } from "../../../../utils/Ebay/getItemFromEbay.js";
import { getEbayAppToken } from "../../../../utils/Ebay/getEbayAccessToken.js";
import logger from "../../../../utils/logger.js";

vi.mock("axios");
vi.mock("../../../../utils/Ebay/getEbayAccessToken.js", () => ({
  getEbayAppToken: vi.fn(),
}));
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("getItemFromEbay", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return item data on success", async () => {
    getEbayAppToken.mockResolvedValue("mocked-token");
    axios.get.mockResolvedValue({ data: { itemId: "123", title: "Test" } });

    const result = await getItemFromEbay("123");

    expect(result).toEqual({ itemId: "123", title: "Test" });
    expect(logger.info).toHaveBeenCalledWith("Response received for 123");
  });

  it("should log warning if response is missing itemId", async () => {
    getEbayAppToken.mockResolvedValue("mocked-token");
    axios.get.mockResolvedValue({ data: { title: "No ID" } }); // missing itemId

    const result = await getItemFromEbay("no-id");

    expect(result).toEqual({ title: "No ID" });
    expect(logger.warn).toHaveBeenCalledWith("Unexpected API response format for no-id");
  });

  it("should return null and logs error if token is missing", async () => {
    getEbayAppToken.mockResolvedValue(null);
    const result = await getItemFromEbay("xyz");

    expect(result).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      "Failed to retrieve eBay OAuth token - getItemFromEbay"
    );
  });

  it("should return null and log warning for 404 error", async () => {
    getEbayAppToken.mockResolvedValue("mocked-token");
    axios.get.mockRejectedValue({ response: { status: 404 } });

    const result = await getItemFromEbay("404-id");

    expect(result).toBeNull();
    expect(logger.warn).toHaveBeenCalledWith("eBay listing 404-id not found (404)");
  });

  it("should throw an error and logs if axios fails", async () => {
    getEbayAppToken.mockResolvedValue("token");
    axios.get.mockRejectedValue({ response: { data: { message: "Not found" } } });

    await expect(getItemFromEbay("456")).rejects.toThrow(
      "Error fetching eBay item 456: Not found"
    );

    expect(logger.error).toHaveBeenCalledWith(
      "Error fetching eBay item 456: Not found"
    );
  });
});
