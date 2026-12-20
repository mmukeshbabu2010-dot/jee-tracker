/**
 * Daily study-target presets and the live minutes → hours conversion shown
 * next to the Settings input. Pure helpers so the formatting is unit-testable.
 */

export interface StudyTargetPreset {
  minutes: number;
  label: string;
}

/** One-tap presets offered under the daily-target input. */
export const DAILY_TARGET_PRESETS: StudyTargetPreset[] = [
  { minutes: 180, label: "3h (180m)" },
  { minutes: 240, label: "4h (240m)" },
  { minutes: 360, label: "6h (360m)" },
  { minutes: 480, label: "8h (480m)" },
];

/** True when the current input value matches this preset exactly. */
export function isActivePreset(minutes: number, preset: StudyTargetPreset): boolean {
  return Number.isFinite(minutes) && Math.trunc(minutes) === preset.minutes;
}

/**
 * Live conversion text, e.g. `180 mins = 3h 0m`.
 * Non-finite input (input cleared mid-typing) shows a gentle prompt instead
 * of `NaN`; negative values clamp to zero for display only — the stored
 * setting is still validated/clamped on save.
 */
export function formatMinutesConversion(minutes: number): string {
  if (!Number.isFinite(minutes)) return "Type minutes to see hours";
  const total = Math.max(0, Math.trunc(minutes));
  const hours = Math.floor(total / 60);
  const remainder = total % 60;
  return `${total} mins = ${hours}h ${remainder}m`;
}
