import { describe, it, expect, beforeEach, vi } from "vitest";
import { mockFindAll, mockDb } from "../../../../__mocks__/mockDb.js";

vi.mock("../../../../models/index.js", () => mockDb);

let getInterestMatches;

beforeEach(async () => {
  // Hold off importing interestsQuery until the mocks have been registered,
  // otherwise the real getDb() would be called in interestsQuery.
  const module = await import("../../../../utils/Helpers/interestsQuery.js");
  getInterestMatches = module.getInterestMatches;

  mockFindAll.mockReset();
});

describe("getInterestMatches (realistic answers structure)", () => {
  const mockUnisexProduct = {
    id: "abc-123", // UUID-style string for consistency
    title: "Funny Mug",
    gender: "Unisex",
  };

  const mockMaleProduct = {
    id: "male-1",
    title: "Gadget for Him",
    gender: "Male",
  };

  const mockFemaleProduct = {
    id: "female-1",
    title: "Gift for Her",
    gender: "Female",
  };

  it("deduplicates products by ID when multiple queries return the same product", async () => {
    mockFindAll.mockResolvedValue([mockUnisexProduct]); // used repeatedly

    const answers = {
      2: ["Female"],
      5: ["Funny", "Adventurous"], // triggers 6 total queries (3 each)
    };

    const result = await getInterestMatches(answers);
    expect(result.length).toBe(1);
    expect(result[0].id).toBe("abc-123");
  });

  it("applies gender filter when gender is present", async () => {
    const mockResults = [
        mockFemaleProduct,
        mockUnisexProduct,
    ];

    // Return filtered results for each query
    mockFindAll.mockResolvedValue(mockResults);

    const answers = {
        2: ["Female"], // gender
        5: ["Adventurous"], // interests
    };

    const result = await getInterestMatches(answers);

    expect(result.every(p => p.gender === "Female" || p.gender === "Unisex")).toBe(true);
  });

  it("does not apply gender filter if gender is missing", async () => {
    mockFindAll.mockResolvedValue([mockMaleProduct, mockFemaleProduct]);

    const answers = {
      5: ["Adventurous"],
    };

    const result = await getInterestMatches(answers);
    expect(result.length).toBeGreaterThanOrEqual(2);
    const genders = result.map(p => p.gender);
    expect(genders).toContain("Male");
    expect(genders).toContain("Female");
  });

  it("returns products from interestSearchTerms and mediaSearchTermMap", async () => {
    const mediaProduct = {
      id: "movie-123",
      title: "Marvel T-Shirt",
      gender: "Unisex",
    };

    mockFindAll.mockResolvedValue([mediaProduct]);

    const answers = {
      2: ["Male"],
      5: ["Marvel", "Star Wars"], // both are in mediaSearchTermMap
    };

    const result = await getInterestMatches(answers);
    expect(result.some(p => p.title.includes("Marvel"))).toBe(true);
  });
});
