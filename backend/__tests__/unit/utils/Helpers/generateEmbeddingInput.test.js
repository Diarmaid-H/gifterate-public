import { describe, it, expect } from "vitest";
import generateEmbeddingInput from "../../../../utils/Helpers/generateEmbeddingInput.js";

describe("generateEmbeddingInput", () => {
  it("should generate input with title and unique keywords from all fields", () => {
    const result = generateEmbeddingInput({
      title: "Awesome Toy",
      description: "This toy helps kids learn math.",
      tags: ["STEM", "Gift"],
      gender: "Unisex"
    });

    expect(result).toBe(
      "Product: Awesome Toy. Description: This toy helps kids learn math.. Gender: Unisex. Keywords: awesome, toy, this, helps, kids, learn, math, stem, gift, unisex."
    );
  });

  it("should handle empty optional fields gracefully", () => {
    const result = generateEmbeddingInput({
      title: "Simple Item",
      description: "",
      tags: [],
      gender: ""
    });

    expect(result).toBe(
      "Product: Simple Item. Description: . Gender: . Keywords: simple, item."
    );
  });

  it("should de-duplicate repeated words from multiple fields", () => {
    const result = generateEmbeddingInput({
      title: "Cool Gadget",
      description: "This gadget is a cool tech item.",
      tags: ["Tech", "Gadget"],
      gender: ""
    });

    expect(result).toBe(
      "Product: Cool Gadget. Description: This gadget is a cool tech item.. Gender: . Keywords: cool, gadget, this, is, a, tech, item."
    );
  });

  it("should handle missing all optional fields and only includes title", () => {
    const result = generateEmbeddingInput({
      title: "Basic Product",
      description: "",
      tags: [],
      gender: ""
    });

    expect(result).toBe(
      "Product: Basic Product. Description: . Gender: . Keywords: basic, product."
    );
  });

  it("should split on non-word characters and filters empty", () => {
    const result = generateEmbeddingInput({
      title: "High-Speed, Ultra-Lite Watch!",
      description: "",
      tags: [],
      gender: ""
    });

    expect(result).toBe(
      "Product: High-Speed, Ultra-Lite Watch!. Description: . Gender: . Keywords: high, speed, ultra, lite, watch."
    );
  });
});
