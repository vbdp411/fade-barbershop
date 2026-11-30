import { describe, expect, it } from "vitest";
import { formatClock, formatPhoneInput, formatPrice, normalizePhone } from "./format";

describe("US formats", () => {
  it("formats prices in whole dollars", () => {
    expect(formatPrice(45)).toBe("$45");
  });

  it("formats clock times in 12-hour style", () => {
    expect(formatClock(600)).toBe("10 AM");
    expect(formatClock(870)).toBe("2:30 PM");
    expect(formatClock(720)).toBe("12 PM");
  });

  it("formats phone numbers as you type", () => {
    expect(formatPhoneInput("555")).toBe("(555");
    expect(formatPhoneInput("5551234")).toBe("(555) 123-4");
    expect(formatPhoneInput("5551234567")).toBe("(555) 123-4567");
    expect(formatPhoneInput("+1 555 123 4567")).toBe("(555) 123-4567");
  });

  it("accepts exactly 10 digits (optionally with a leading 1)", () => {
    expect(normalizePhone("(555) 123-4567")).toBe("5551234567");
    expect(normalizePhone("1-555-123-4567")).toBe("5551234567");
    expect(normalizePhone("555-1234")).toBeNull();
    expect(normalizePhone("55512345678")).toBeNull();
  });
});
