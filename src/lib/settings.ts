export type ThemeMode = "light" | "dark" | "system";

export interface ExamDateSpec {
  id: string;
  label: string;
  date: string; // YYYY-MM-DD
}

export interface TrackerSettings {
  theme: ThemeMode;
  dailyTargetMinutes: number;
  exams: ExamDateSpec[];
}

export const THEME_MODES: ThemeMode[] = ["light", "dark", "system"];

export function defaultSettings(): TrackerSettings {
  return {
    theme: "system",
    dailyTargetMinutes: 180,
    exams: [],
  };
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeTheme(value: unknown): ThemeMode {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}

function normalizeDailyTarget(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return defaultSettings().dailyTargetMinutes;
  if (!Number.isInteger(value)) return Math.trunc(value);
  if (value < 5) return 5;
  if (value > 600) return 600;
  return value;
}

function normalizeExams(value: unknown): ExamDateSpec[] {
  if (!Array.isArray(value)) return [];
  const result: ExamDateSpec[] = [];
  for (const item of value) {
    if (!isPlainObject(item)) continue;
    const label = typeof item.label === "string" ? item.label.trim() : "";
    const date = typeof item.date === "string" ? item.date : "";
    if (label === "" || !ISO_DATE_RE.test(date)) continue;
    if (!isValidDate(date)) continue;
    const id = typeof item.id === "string" && item.id.trim() !== "" ? item.id.trim() : `exam_${result.length + 1}`;
    result.push({ id, label, date });
  }
  return result;
}

function isValidDate(value: string): boolean {
  const date = parseISO(value);
  return date !== null;
}

function parseISO(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

/** Coerce an unknown value into a valid TrackerSettings, using defaults for the rest. */
export function validateSettings(input: unknown): TrackerSettings {
  if (!isPlainObject(input)) return defaultSettings();
  return {
    theme: normalizeTheme(input.theme),
    dailyTargetMinutes: normalizeDailyTarget(input.dailyTargetMinutes),
    exams: normalizeExams(input.exams),
  };
}
