// __tests__/unit/utils/shuffleArray.test.ts
import { describe, it, expect } from "vitest";
import { shuffleArray } from "../../src/utils/shuffleArray";

describe("shuffleArray", () => {
  it("returns a new array with the same elements", () => {
    const original = [1, 2, 3, 4, 5];
    const result = shuffleArray(original);

    // Different reference
    expect(result).not.toBe(original);

    // Same length
    expect(result).toHaveLength(original.length);

    // Same elements, regardless of order
    expect(result.sort()).toEqual([...original].sort());
  });

  it("does not mutate the original array", () => {
    const original = [1, 2, 3, 4, 5];
    const copy = [...original];
    shuffleArray(original);
    expect(original).toEqual(copy);
  });

  it("can change the order of elements", () => {
    const arr = [1, 2, 3, 4, 5];
    // Run multiple times to reduce chance of identical order
    const results = new Set(
      Array.from({ length: 10 }, () => shuffleArray(arr).join(","))
    );

    // If it’s truly random, we should get > 1 unique ordering
    expect(results.size).toBeGreaterThan(1);
  });
});
