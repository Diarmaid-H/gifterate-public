import { describe, it, expect, vi, beforeEach } from "vitest";
import generateEmbeddings from "../../../../utils/OpenAI/generateEmbeddings.js";

// Mock axios
vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
  },
}));
import axios from "axios";

// Mock logger
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));
import logger from "../../../../utils/logger.js";

describe("generateEmbeddings", () => {
  const mockText = "Gift idea for a 25-year-old sister";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns embedding when OpenAI responds successfully", async () => {
    const mockEmbedding = Array(1536).fill(0.1234); // dummy embedding of correct length

    axios.post.mockResolvedValue({
      data: {
        data: [
          { embedding: mockEmbedding },
        ],
      },
    });

    const result = await generateEmbeddings(mockText);

    expect(result).toEqual(mockEmbedding);
    expect(axios.post).toHaveBeenCalledWith(
      "https://api.openai.com/v1/embeddings",
      {
        model: "text-embedding-3-small",
        input: mockText,
        dimensions: 1536,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
      }
    );

    expect(logger.error).not.toHaveBeenCalled();
  });

  it("logs an error and returns null when API request fails with response data", async () => {
    axios.post.mockRejectedValue({
      response: {
        data: { error: "Invalid request" },
      },
    });

    const result = await generateEmbeddings(mockText);

    expect(result).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      "Error generating embedding:",
      { error: "Invalid request" }
    );
  });

  it("logs an error and returns null when API request fails without response data", async () => {
    axios.post.mockRejectedValue(new Error("Network error"));

    const result = await generateEmbeddings(mockText);

    expect(result).toBeNull();
    expect(logger.error).toHaveBeenCalledWith(
      "Error generating embedding:",
      "Network error"
    );
  });
});
