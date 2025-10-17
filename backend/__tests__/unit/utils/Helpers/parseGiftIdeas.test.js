import { describe, it, expect } from "vitest";
import parseGiftIdeas from "../../../../utils/Helpers/parseGiftIdeas.js";

describe("parseGiftIdeas", () => {
  it("parses a properly numbered list of ideas", () => {
    const input = `1. A book\n2. A watch\n3. A puzzle`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["A book", "A watch", "A puzzle"]);
  });

  it("ignores empty entries and trims whitespace", () => {
    const input = `1.  A gift card \n2.     A mug  \n3. \n4. A t-shirt`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["A gift card", "A mug", "A t-shirt"]);
  });

  it("handles text before the first numbered item", () => {
    const input = `Here are some gift ideas:\n1. A pen\n2. A journal`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["Here are some gift ideas:", "A pen", "A journal"]);
  });

  it("returns single item if only one is provided", () => {
    const input = `1. A candle`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["A candle"]);
  });

  it("returns empty array if string is empty", () => {
    const result = parseGiftIdeas("");
    expect(result).toEqual([]);
  });

  it("returns raw input if no numbered format is used", () => {
    const result = parseGiftIdeas("Just a random sentence");
    expect(result).toEqual(["Just a random sentence"]);
  });

  it("handles irregular numbering (e.g., missing numbers)", () => {
    const input = `1. Socks\n2. Hat\nMore ideas\n3. Gloves`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["Socks", "Hat\nMore ideas", "Gloves"]);
  });

  it("handles multiple digit numbers", () => {
    const input = `10. A basket\n11. A frame`;
    const result = parseGiftIdeas(input);
    expect(result).toEqual(["A basket", "A frame"]);
  });
});
