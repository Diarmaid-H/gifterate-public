import { describe, it, expect, vi, beforeEach } from "vitest";

// Important: mock before importing the function under test
// vi.mock("openai", () => import("../../../../__mocks__/mockOpenAICreate.js"));

// Mock axios
vi.mock("axios", () => ({
  default: {
    post: vi.fn(),
  },
}));
import axios from "axios";

import { mockCreate } from "../../../../__mocks__/mockOpenAICreate.js";
import { generateProductDescriptionFromOpenAI } from "../../../../utils/OpenAI/generateProductDescriptionFromOpenAI.js";

// Mock logger
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));
import logger from "../../../../utils/logger.js";

describe("generateProductDescriptionFromOpenAI", () => {
  const title = "Smart Fitness Tracker";

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the trimmed content from OpenAI response", async () => {
    (axios.post).mockResolvedValueOnce({
      data: { choices: [{ message: { content: "  A great product description.  " }, }, ], },
    });

    const result = await generateProductDescriptionFromOpenAI({ title });
    expect(result).toBe("A great product description.");
  });

  it("returns empty string if message content is missing", async () => {
    (axios.post).mockResolvedValueOnce({
      data: { choices: [{ message: {} }] },
    });

    const result = await generateProductDescriptionFromOpenAI({ title });
    expect(result).toBe("");
  });

  it("logs an error and returns empty string on API failure", async () => {
    (axios.post).mockRejectedValueOnce(new Error("API failure"));

    const result = await generateProductDescriptionFromOpenAI({ title });
    expect(result).toBe("");
    expect(logger.error).toHaveBeenCalledWith(
      "Error generating product description from OpenAI for product: ",
      title,
      "API failure"
    );
  });
});
