import { describe, it, expect } from "vitest";
import { resolveTheme } from "../src/lib/theme";

describe("theme", () => {
  it("resolves system theme", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("light", true)).toBe("light");
  });
});
