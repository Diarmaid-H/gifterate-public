import { describe, it, expect } from "vitest";
import { inferGender } from "../../../../utils/Ebay/inferGender.js";

describe("inferGender", () => {
  it("should return 'Female' for female keywords", () => {
    expect(inferGender("Women's running shoes")).toBe("Female");
    expect(inferGender("Lady's handbag")).toBe("Female");
    expect(inferGender("Mother's Day mug")).toBe("Female");
  });

  it("should return 'Male' for male keywords", () => {
    expect(inferGender("Men's jacket")).toBe("Male");
    expect(inferGender("Father's Day gift")).toBe("Male");
    expect(inferGender("Boy's bicycle")).toBe("Male");
  });

  it("should return null for neutral titles", () => {
    expect(inferGender("Water bottle")).toBeNull();
    expect(inferGender("Kitchen tool set")).toBeNull();
  });

  it("should be case-insensitive", () => {
    expect(inferGender("GIRLS bracelet")).toBe("Female");
    expect(inferGender("BOY'S hat")).toBe("Male");
  });

  it("should not match partial words", () => {
    expect(inferGender("Manly scent")).toBeNull();
    expect(inferGender("Girlboss energy")).toBeNull();
    expect(inferGender("Handyman set")).toBeNull();
  });
});
