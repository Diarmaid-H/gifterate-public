import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock axios and the *actual* logger path used by the SUT
vi.mock("axios", () => ({ default: { post: vi.fn() } }));
vi.mock("../../../../utils/logger.js", () => ({
  default: { 
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(), 
  },
}));

import axios from "axios";
import logger from "../../../../utils/logger.js";
import { generateGiftIdeasEmbeddingsBatch } from "../../../../utils/OpenAI/generateGiftIdeasEmbeddingsBatch.js";

beforeEach(() => {
  vi.clearAllMocks();
  process.env.OPENAI_API_KEY = "test-key";
});

describe("generateGiftIdeasEmbeddingsBatch", () => {
  it("calls OpenAI embeddings with the correct payload and headers, returns aligned embeddings", async () => {
    axios.post.mockResolvedValueOnce({
      data: { data: [{ embedding: [1, 2] }, { embedding: [3, 4] }] },
    });

    const texts = ["a watch", "a book"];
    const result = await generateGiftIdeasEmbeddingsBatch(texts);

    expect(axios.post).toHaveBeenCalledWith(
      "https://api.openai.com/v1/embeddings",
      {
        model: "text-embedding-3-small",
        input: ["a watch", "a book"],
        dimensions: 1536,
      },
      { headers: { Authorization: "Bearer test-key" } }
    );
    expect(result).toEqual([[1, 2], [3, 4]]);
  });

  it("handles empty input (still calls API with []) and returns []", async () => {
    axios.post.mockResolvedValueOnce({ data: { data: [] } });

    const result = await generateGiftIdeasEmbeddingsBatch([]);
    expect(axios.post).toHaveBeenCalledWith(
      "https://api.openai.com/v1/embeddings",
      {
        model: "text-embedding-3-small",
        input: [],
        dimensions: 1536,
      },
      { headers: { Authorization: "Bearer test-key" } }
    );
    expect(result).toEqual([]);
  });

  it("logs error with response.data and returns null when axios rejects with a response", async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { error: "Unauthorized" } },
      message: "401",
    });

    const out = await generateGiftIdeasEmbeddingsBatch(["x"]);
    expect(logger.error).toHaveBeenCalledWith(
      "Error generating batch embeddings:",
      { error: "Unauthorized" }
    );
    expect(out).toBeNull();
  });

  it("logs error.message and returns null when axios rejects without response", async () => {
    const err = new Error("Network down");
    axios.post.mockRejectedValueOnce(err);

    const out = await generateGiftIdeasEmbeddingsBatch(["y"]);
    expect(logger.error).toHaveBeenCalledWith(
      "Error generating batch embeddings:",
      "Network down"
    );
    expect(out).toBeNull();
  });
});
