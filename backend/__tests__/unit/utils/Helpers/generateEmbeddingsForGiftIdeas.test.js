import { describe, it, expect, vi, beforeEach } from "vitest";
import generateEmbeddingsForGiftIdeas from "../../../../utils/Helpers/generateEmbeddingsForGiftIdeas.js";

// ✅ Mock the new batch API
vi.mock("../../../../utils/OpenAI/generateGiftIdeasEmbeddingsBatch.js", () => ({
  generateGiftIdeasEmbeddingsBatch: vi.fn(),
}));

// (Optional) keep logger mock for consistency
vi.mock("../../../../utils/logger.js", () => ({
  default: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
}));

import { generateGiftIdeasEmbeddingsBatch } from "../../../../utils/OpenAI/generateGiftIdeasEmbeddingsBatch.js";
import logger from "../../../../utils/logger.js";

describe("generateEmbeddingsForGiftIdeas (batch)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns embeddings for all ideas (1:1 mapping with batch output)", async () => {
    generateGiftIdeasEmbeddingsBatch.mockResolvedValueOnce([
      "emb-watch",
      "emb-book",
    ]);

    const ideas = ["a watch", "a book"];
    const result = await generateEmbeddingsForGiftIdeas(ideas);

    expect(generateGiftIdeasEmbeddingsBatch).toHaveBeenCalledWith(ideas);
    expect(result).toEqual([
      { idea: "a watch", embedding: "emb-watch" },
      { idea: "a book", embedding: "emb-book" },
    ]);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("propagates partial failures (nulls) from batch output without warnings", async () => {
    generateGiftIdeasEmbeddingsBatch.mockResolvedValueOnce([
      "emb-mug",
      null,
      "emb-scarf",
    ]);

    const ideas = ["a mug", "a failed idea", "a scarf"];
    const result = await generateEmbeddingsForGiftIdeas(ideas);

    expect(result).toEqual([
      { idea: "a mug", embedding: "emb-mug" },
      { idea: "a failed idea", embedding: null },
      { idea: "a scarf", embedding: "emb-scarf" },
    ]);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it("returns an empty array if batch returns a falsy value (e.g., null)", async () => {
    generateGiftIdeasEmbeddingsBatch.mockResolvedValueOnce(null);

    const result = await generateEmbeddingsForGiftIdeas(["x", "y"]);
    expect(result).toEqual([]);
  });

  it("returns empty array for empty input (batch called with [])", async () => {
    generateGiftIdeasEmbeddingsBatch.mockResolvedValueOnce([]);

    const result = await generateEmbeddingsForGiftIdeas([]);
    expect(generateGiftIdeasEmbeddingsBatch).toHaveBeenCalledWith([]);
    expect(result).toEqual([]);
  });
});



// import { describe, it, expect, vi, beforeEach } from "vitest";
// import generateEmbeddingsForGiftIdeas from "../../../../utils/Helpers/generateEmbeddingsForGiftIdeas.js";

// // Mock generateEmbeddings
// vi.mock("../../../../utils/OpenAI/generateEmbeddings.js", () => ({
//   default: vi.fn(),
// }));

// // Mock logger
// vi.mock("../../../../utils/logger.js", () => ({
//   default: {
//     info: vi.fn(),
//     warn: vi.fn(),
//     error: vi.fn(),
//   },
// }));

// import generateEmbeddings from "../../../../utils/OpenAI/generateEmbeddings.js";
// import logger from "../../../../utils/logger.js";

// describe("generateEmbeddingsForGiftIdeas", () => {
//   beforeEach(() => {
//     vi.clearAllMocks();
//   });

//   it("returns embeddings for successful ideas", async () => {
//     generateEmbeddings.mockImplementation(async (idea) => `embedding-for-${idea}`);

//     const ideas = ["a watch", "a book"];
//     const result = await generateEmbeddingsForGiftIdeas(ideas);

//     expect(result).toEqual([
//       { idea: "a watch", embedding: "embedding-for-a watch" },
//       { idea: "a book", embedding: "embedding-for-a book" },
//     ]);

//     expect(generateEmbeddings).toHaveBeenCalledTimes(2);
//     expect(logger.warn).not.toHaveBeenCalled();
//   });

//   it("skips and logs when an embedding fails", async () => {
//     generateEmbeddings.mockImplementation(async (idea) => {
//       return idea === "a failed idea" ? null : `embedding-for-${idea}`;
//     });

//     const ideas = ["a mug", "a failed idea", "a scarf"];
//     const result = await generateEmbeddingsForGiftIdeas(ideas);

//     expect(result).toEqual([
//       { idea: "a mug", embedding: "embedding-for-a mug" },
//       { idea: "a scarf", embedding: "embedding-for-a scarf" },
//     ]);

//     expect(logger.warn).toHaveBeenCalledWith('Failed to generate embedding for: "a failed idea"');
//   });

//   it("returns an empty array if all embeddings fail", async () => {
//     generateEmbeddings.mockResolvedValue(null);

//     const result = await generateEmbeddingsForGiftIdeas(["bad1", "bad2"]);
//     expect(result).toEqual([]);
//     expect(logger.warn).toHaveBeenCalledTimes(2);
//   });

//   it("returns empty array if input is empty", async () => {
//     const result = await generateEmbeddingsForGiftIdeas([]);
//     expect(result).toEqual([]);
//     expect(generateEmbeddings).not.toHaveBeenCalled();
//     expect(logger.warn).not.toHaveBeenCalled();
//   });
// });
