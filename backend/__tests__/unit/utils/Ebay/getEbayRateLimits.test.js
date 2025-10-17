import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import { getRateLimits } from "../../../../utils/Ebay/getEbayRateLimits.js";
import * as tokenModule from "../../../../utils/Ebay/getEbayAccessToken.js";
import logger from "../../../../utils/logger.js";

// Mocks
vi.mock("axios");
vi.mock("../../../../utils/Ebay/getEbayAccessToken.js");
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe("getRateLimits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("logs rate info when FindingService entry exists", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue("mock-token");
    axios.get.mockResolvedValue({
      data: {
        rateLimits: [
          {
            resource: "FindingService",
            limit: 5000,
            remaining: 4999,
            reset: "2025-05-27T00:00:00Z",
          },
          {
            resource: "BrowseAPI",
            limit: 10000,
            remaining: 9000,
            reset: "2025-05-27T00:00:00Z",
          },
        ],
      },
    });

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await getRateLimits();

    expect(logger.info).toHaveBeenCalledWith("Available resources:");
    expect(logSpy).toHaveBeenCalledWith("FindingService");

    expect(logger.info).toHaveBeenCalledWith("FindingService API Usage:");
    expect(logger.info).toHaveBeenCalledWith("Limit: 5000");
    expect(logger.info).toHaveBeenCalledWith("Remaining: 4999");
    expect(logger.info).toHaveBeenCalledWith("Resets at: 2025-05-27T00:00:00Z");

    logSpy.mockRestore();
  });

  it("logs error when FindingService entry is missing", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue("mock-token");
    axios.get.mockResolvedValue({
      data: {
        rateLimits: [
          { resource: "BrowseAPI" }
        ],
      },
    });

    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    await getRateLimits();

    expect(logger.info).toHaveBeenCalledWith("Available resources:");
    expect(logSpy).toHaveBeenCalledWith("BrowseAPI");

    expect(logger.error).toHaveBeenCalledWith("Could not find rate info for FindingService.");

    logSpy.mockRestore();
  });

  it("does nothing if token is missing", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue(null);

    await getRateLimits();

    expect(axios.get).not.toHaveBeenCalled();
    expect(logger.error).not.toHaveBeenCalled();
    expect(logger.info).not.toHaveBeenCalled();
  });

  it("logs error if axios fails", async () => {
    tokenModule.getEbayAppToken.mockResolvedValue("mock-token");
    axios.get.mockRejectedValue({ response: { data: "API error" } });

    await getRateLimits();

    expect(logger.error).toHaveBeenCalledWith(
      "Error fetching rate limits:",
      "API error"
    );
  });
});
