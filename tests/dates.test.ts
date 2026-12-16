import { describe, it, expect } from "vitest";
import { parseISODate, toISODate, daysFromToday } from "../src/lib/dates";

describe("dates", () => {
  it("parses and formats ISO dates", () => {
    const d = parseISODate("2027-01-22");
    expect(d).not.toBeNull();
    expect(toISODate(d as Date)).toBe("2027-01-22");
    expect(parseISODate("2027-02-30")).toBeNull();
    expect(parseISODate("nope")).toBeNull();
  });

  it("computes day difference from today", () => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    expect(daysFromToday(tomorrow)).toBe(1);
  });
});
