import type { ExamDateSpec } from "./settings";

/**
 * Verified JEE Main 2027 session dates (NTA revised examination calendar and
 * JEE Main 2027 Information Bulletin, checked 20 Dec 2026). Every official
 * exam day is offered as its own preset so a student can add the exact day
 * they are allotted. NTA dates are tentative.
 */
export interface ExamPreset {
  id: string;
  /** Stored exam name (the session). */
  label: string;
  /** Short session label used in quick-add headings. */
  session: string;
  /** Exam day in YYYY-MM-DD. */
  date: string;
  /** All exam days for this session, human-readable. */
  examDays: string;
}

export interface ExamSessionPreset {
  id: string;
  label: string;
  shortLabel: string;
  examDays: string;
  dates: readonly ExamPreset[];
}

/** dd/mm/yyyy display for an ISO date. */
export function formatDDMMYYYY(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function makeSession(
  id: string,
  label: string,
  shortLabel: string,
  examDays: string,
  dates: readonly string[],
): ExamSessionPreset {
  const sessionId = `jee-main-2027-${shortLabel.toLowerCase().replace(/\s+/g, "-")}`;
  return {
    id: sessionId,
    label,
    shortLabel,
    examDays,
    dates: dates.map((date) => ({
      id: `${id}-${date}`,
      label,
      session: shortLabel,
      date,
      examDays,
    })),
  };
}

export const JEE_MAIN_2027_SESSIONS: readonly ExamSessionPreset[] = [
  makeSession(
    "jee-main-2027-session-1",
    "JEE Main 2027 Session 1",
    "Session 1",
    "20–24 & 28 Jan 2027",
    ["2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-24", "2027-01-28"],
  ),
  makeSession(
    "jee-main-2027-session-2",
    "JEE Main 2027 Session 2",
    "Session 2",
    "2–7 Apr 2027",
    ["2027-04-02", "2027-04-03", "2027-04-04", "2027-04-05", "2027-04-06", "2027-04-07"],
  ),
];

export const JEE_MAIN_2027_PRESETS: readonly ExamPreset[] = JEE_MAIN_2027_SESSIONS.flatMap(
  (session) => session.dates,
);

/** Build an editable exam row from a preset without mutating the shared list. */
export function presetToExam(preset: ExamPreset, suffix: string = String(Date.now())): ExamDateSpec {
  return {
    id: `${preset.id}-${suffix}`,
    label: preset.label,
    date: preset.date,
  };
}
