import generatePrompt from "../../../../utils/Helpers/generatePrompt.js";

describe("generatePrompt Function", () => {
  it("should return a fallback message when no answers are provided", () => {
    const result = generatePrompt({});
    expect(result).toBe("Gift ideas for someone with unknown preferences.");
  });

  it("should return a fallback message if input is null", () => {
    const result = generatePrompt(null);
    expect(result).toBe("Gift ideas for someone with unknown preferences.");
  });

  it("should include relationship, age, and occasion", () => {
    const input = {
      1: ["20s"],
      2: ["Male"],
      3: ["Sibling"],
      4: ["Birthday"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("Give me 10 gift ideas in a numbered list format for my Brother in their 20s.");
    expect(result).toContain("Occasion: Birthday");
  });

  it("should default to 'person' and 'a special occasion' if missing", () => {
    const input = { 2: ["Female"] };
    const result = generatePrompt(input);
    expect(result).toContain("for my female person");
    expect(result).toContain("Occasion: a special occasion");
  });

  it("should include fashion interests", () => {
    const input = {
      1: ["30s"],
      2: ["Female"],
      3: ["Sibling"],
      6: ["Clothing", "Jewellery"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("They like clothing, jewellery");
  });

  it("should include tech and gadgets", () => {
    const input = {
      1: ["40s"],
      2: ["Male"],
      3: ["Parent"],
      14: ["VR headset", "Smartwatch"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("They're into vr headset, smartwatch");
  });

  it("should handle Tea & Coffee selection", () => {
    const input = {
      1: ["30s"],
      2: ["Female"],
      3: ["Sibling"],
      18: ["Tea & Coffee"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("They like tea & coffee");
  });

  it("should use fallback relationship text if not in map", () => {
    const input = {
      2: ["Nonbinary"],
      3: ["Cousin"], // Not in map
    };
    const result = generatePrompt(input);
    expect(result).toContain("for my nonbinary cousin");
  });

  it("should return 'They like tea' if only Tea is selected", () => {
    const input = {
      1: ["30s"],
      2: ["Female"],
      3: ["Sibling"],
      18: ["Tea"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("They like tea.");
  });

  it("should return 'They like coffee' if only Coffee is selected", () => {
    const input = {
      1: ["30s"],
      2: ["Male"],
      3: ["Sibling"],
      18: ["Coffee"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("They like coffee");
  });

  it("should return null if Tea/Coffee question is irrelevant", () => {
    const input = {
      14: ["Water"],
    };
    const result = generatePrompt(input);
    expect(result).not.toContain("They like");
  });

  it("should build a complete prompt with multiple traits", () => {
    const input = {
      1: ["25-30"],
      2: ["Male"],
      3: ["Sibling"],
      4: ["Christmas"],
      6: ["Wallets", "Belts"],
      17: ["Running"],
      19: ["Staying Focused", "Screen Time"],
    };
    const result = generatePrompt(input);
    expect(result).toContain("Occasion: Christmas");
    expect(result).toContain("They like wallets, belts.");
    expect(result).toContain("They’re into running.");
    expect(result).toContain("They struggle with things like staying focused, screen time.");
  });
});