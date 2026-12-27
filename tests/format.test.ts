import { describe, expect, it } from "vitest";
import { roundPkr, normalizePhone, isValidPkPhone, slugify } from "@/lib/format";

describe("format helpers", () => {
  it("rounds PKR half up", () => {
    expect(roundPkr(99.5)).toBe(100);
    expect(roundPkr(99.4)).toBe(99);
  });
  it("normalizes Pakistani phone numbers", () => {
    expect(normalizePhone("0300-1234567")).toBe("03001234567");
    expect(isValidPkPhone("03001234567")).toBe(true);
    expect(isValidPkPhone("12345")).toBe(false);
  });
  it("slugifies names", () => {
    expect(slugify("Men Shoes!!")).toBe("men-shoes");
  });
});
