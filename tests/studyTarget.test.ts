import { describe, it, expect } from "vitest";
import {
  DAILY_TARGET_PRESETS,
  formatMinutesConversion,
  isActivePreset,
} from "../src/lib/studyTarget";

describe("study target presets", () => {
  it("offers the 3h/4h/6h/8h chips with matching minute values", () => {
    expect(DAILY_TARGET_PRESETS).toEqual([
      { minutes: 180, label: "3h (180m)" },
      { minutes: 240, label: "4h (240m)" },
      { minutes: 360, label: "6h (360m)" },
      { minutes: 480, label: "8h (480m)" },
    ]);
  });

  it("highlights only the preset equal to the current value", () => {
    const [threeHour] = DAILY_TARGET_PRESETS;
    expect(isActivePreset(180, threeHour)).toBe(true);
    expect(isActivePreset(181, threeHour)).toBe(false);
    expect(isActivePreset(Number.NaN, threeHour)).toBe(false);
  });
});

describe("formatMinutesConversion", () => {
  it.each([
    [180, "180 mins = 3h 0m"],
    [240, "240 mins = 4h 0m"],
    [360, "360 mins = 6h 0m"],
    [480, "480 mins = 8h 0m"],
    [90, "90 mins = 1h 30m"],
    [45, "45 mins = 0h 45m"],
    [0, "0 mins = 0h 0m"],
  ])("formats %i minutes as %s", (minutes, expected) => {
    expect(formatMinutesConversion(minutes)).toBe(expected);
  });

  it("handles cleared/non-finite input without showing NaN", () => {
    expect(formatMinutesConversion(Number.NaN)).toBe("Type minutes to see hours");
    expect(formatMinutesConversion(Number.POSITIVE_INFINITY)).toBe("Type minutes to see hours");
  });

  it("clamps negative display values to zero", () => {
    expect(formatMinutesConversion(-30)).toBe("0 mins = 0h 0m");
  });
});
