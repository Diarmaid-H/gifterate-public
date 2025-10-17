import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { getEbayAppToken } from "../../../../utils/Ebay/getEbayAccessToken.js";
import logger from "../../../../utils/logger.js";

// Mock axios
vi.mock("axios");

// Mock logger
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

describe("getEbayAppToken", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    vi.resetModules();
    process.env = { ...OLD_ENV };
    process.env.EBAY_CLIENT_ID = "test-client-id";
    process.env.EBAY_CLIENT_SECRET = "test-client-secret";
    vi.clearAllMocks();
  });

  it("returns token on success", async () => {
    axios.post.mockResolvedValue({
      data: {
        access_token: "mocked-ebay-token",
      },
    });

    const token = await getEbayAppToken();
    expect(token).toBe("mocked-ebay-token");

    expect(axios.post).toHaveBeenCalledWith(
      "https://api.ebay.com/identity/v1/oauth2/token",
      new URLSearchParams({
        grant_type: "client_credentials",
        scope: "https://api.ebay.com/oauth/api_scope",
      }),
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: expect.stringContaining("Basic "),
        }),
      })
    );
  });

  it("returns null and logs error on failure", async () => {
    axios.post.mockRejectedValue({
      response: { data: "Invalid credentials" },
    });

    const token = await getEbayAppToken();

    expect(token).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      "Failed to get eBay token:",
      "Invalid credentials"
    );
  });

  it("returns null and logs error if env vars are missing", async () => {
    process.env.EBAY_CLIENT_ID = undefined;
    process.env.EBAY_CLIENT_SECRET = undefined;

    // Redefine function to pick up the new env
    const { getEbayAppToken: getTokenWithMissingEnv } = await import(
      "../../../../utils/Ebay/getEbayAccessToken.js"
    );

    axios.post.mockResolvedValue({ data: { access_token: "should not be called" } });

    const token = await getTokenWithMissingEnv();

    expect(logger.error).toHaveBeenCalledWith("Missing eBay API credentials: EBAY_CLIENT_ID or EBAY_CLIENT_SECRET is not set.");
    expect(axios.post).not.toHaveBeenCalled();
  });
});
