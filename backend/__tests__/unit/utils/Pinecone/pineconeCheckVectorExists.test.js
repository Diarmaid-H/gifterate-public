import { describe, it, expect, vi, beforeEach } from "vitest";
import mockLogger from "../../../../__mocks__/mockLogger.js";
//import { mockPineconeFetch } from "../../../__mocks__/mockPineconeFetch.js";
import { getPineconeIndex, mockPineconeFetch } from "../../../../__mocks__/mockPineconeConfig.js";

// ✅ Mock BEFORE importing function under test
vi.mock("../../../../utils/logger.js", () => ({
  default: mockLogger,
}));

vi.mock("../../../../utils/Pinecone/pineconeConfig.js", () => ({
  getPineconeIndex,
}));

import { pineconeCheckVectorExists } from "../../../../utils/Pinecone/pineconeCheckVectorExists.js";

describe("pineconeCheckVectorExists", () => {
  const vectorId = "abc123";

  beforeEach(() => {
    vi.clearAllMocks();
    mockPineconeFetch.mockReset();
  });

  it("logs vector info when the vector exists", async () => {
    mockPineconeFetch.mockResolvedValue({
      vectors: {
        [vectorId]: { id: vectorId, values: [1, 2, 3] },
      },
    });

    await pineconeCheckVectorExists(vectorId);

    expect(mockLogger.info).toHaveBeenCalledWith(`Vector ${vectorId} exists:`);
  });

  it("logs a warning when the vector does not exist", async () => {
    mockPineconeFetch.mockResolvedValue({ vectors: {} });

    await pineconeCheckVectorExists(vectorId);

    expect(mockLogger.warn).toHaveBeenCalledWith(`Vector ${vectorId} not found in Pinecone.`);
  });

  it("logs an error when fetch throws", async () => {
    mockPineconeFetch.mockRejectedValue(new Error("Fetch failed"));

    await pineconeCheckVectorExists(vectorId);

    expect(mockLogger.error).toHaveBeenCalledWith(
      "Error fetching vector from Pinecone:",
      "Fetch failed"
    );
  });
});
