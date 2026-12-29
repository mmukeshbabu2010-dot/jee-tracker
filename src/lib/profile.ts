import { useSyncExternalStore } from "react";
import { store } from "./store";
import { storageKey } from "./storage";

/**
 * Student profile — stored only on this device (localStorage), never sent
 * anywhere automatically. It travels inside the user's own JSON backup.
 *
 * Privacy rules baked into the shape: there is deliberately no phone,
 * address, school, email, or date-of-birth field. Standard and board are
 * the only required choices, and the whole setup can be dismissed without
 * answering anything.
 */

export const STANDARDS = ["class11", "class12", "foundation"] as const;
export type Standard = (typeof STANDARDS)[number];
export const STANDARD_LABELS: Record<Standard, string> = {
  class11: "Class 11",
  class12: "Class 12",
  foundation: "Foundation",
};

export const BOARDS = ["cbse", "isc", "state"] as const;
export type Board = (typeof BOARDS)[number];
export const BOARD_LABELS: Record<Board, string> = {
  cbse: "CBSE",
  isc: "ISC",
  state: "State Board",
};

export const EXAM_GOALS = ["main", "advanced", "both", "foundation"] as const;
export type ExamGoal = (typeof EXAM_GOALS)[number];
export const EXAM_GOAL_LABELS: Record<ExamGoal, string> = {
  main: "JEE Main",
  advanced: "JEE Advanced",
  both: "Both",
  foundation: "Foundation",
};

export const SUBJECT_INTERESTS = ["Physics", "Chemistry", "Mathematics"] as const;
export type SubjectInterest = (typeof SUBJECT_INTERESTS)[number];

export type ProfileSetupState = "unset" | "completed" | "dismissed";

export interface StudentProfile {
  standard: Standard | null;
  board: Board | null;
  /** Optional nickname or first name only — never require a legal full name. */
  nickname: string;
  /** Optional state name, exactly as typed (voluntary free text). */
  state: string;
  examGoal: ExamGoal | null;
  /** Optional preferred language, free text (e.g. "English", "Hindi"). */
  language: string;
  subjectsOfInterest: SubjectInterest[];
  setupState: ProfileSetupState;
  updatedAt: string | null;
}

export function emptyProfile(): StudentProfile {
  return {
    standard: null,
    board: null,
    nickname: "",
    state: "",
    examGoal: null,
    language: "",
    subjectsOfInterest: [],
    setupState: "unset",
    updatedAt: null,
  };
}

const PROFILE_KEY = storageKey("profile");

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function oneOf<T extends readonly string[]>(value: unknown, allowed: T): T[number] | null {
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T[number])
    : null;
}

/**
 * Defensive reader for this device's stored profile: anything unexpected is
 * dropped to a safe default instead of throwing (the stored value is ours,
 * but corrupt storage must never break the app).
 */
export function normalizeProfile(value: unknown): StudentProfile {
  if (!isPlainObject(value)) return emptyProfile();
  const subjects = Array.isArray(value.subjectsOfInterest)
    ? SUBJECT_INTERESTS.filter((s) => (value.subjectsOfInterest as unknown[]).includes(s))
    : [];
  const setupState = oneOf(value.setupState, ["unset", "completed", "dismissed"] as const) ?? "unset";
  return {
    standard: oneOf(value.standard, STANDARDS),
    board: oneOf(value.board, BOARDS),
    nickname: cleanText(value.nickname, 40),
    state: cleanText(value.state, 40),
    examGoal: oneOf(value.examGoal, EXAM_GOALS),
    language: cleanText(value.language, 30),
    subjectsOfInterest: [...subjects],
    setupState,
    updatedAt:
      typeof value.updatedAt === "string" && !Number.isNaN(Date.parse(value.updatedAt))
        ? value.updatedAt
        : null,
  };
}

/**
 * Strict parser for backup files: returns null when the stored shape is not
 * a profile this app could have written, so backup import can reject the
 * whole file instead of silently accepting tampered values.
 */
export function parseProfileStrict(value: unknown): StudentProfile | null {
  if (!isPlainObject(value)) return null;
  if (value.standard !== null && !oneOf(value.standard, STANDARDS)) return null;
  if (value.board !== null && !oneOf(value.board, BOARDS)) return null;
  if (value.examGoal !== null && value.examGoal !== undefined && !oneOf(value.examGoal, EXAM_GOALS)) return null;
  if (!oneOf(value.setupState, ["unset", "completed", "dismissed"] as const)) return null;
  for (const field of ["nickname", "state", "language"] as const) {
    if (value[field] !== undefined && typeof value[field] !== "string") return null;
  }
  if (
    value.subjectsOfInterest !== undefined &&
    (!Array.isArray(value.subjectsOfInterest) ||
      value.subjectsOfInterest.some((s) => !SUBJECT_INTERESTS.includes(s as SubjectInterest)))
  ) {
    return null;
  }
  if (value.updatedAt !== undefined && value.updatedAt !== null &&
      (typeof value.updatedAt !== "string" || Number.isNaN(Date.parse(value.updatedAt)))) {
    return null;
  }
  return normalizeProfile(value);
}

/** Form problems for saving a profile: standard and board are required. */
export function profileProblems(profile: StudentProfile): string[] {
  const problems: string[] = [];
  if (!profile.standard) problems.push("Choose your standard (Class 11, Class 12, or Foundation).");
  if (!profile.board) problems.push("Choose your board (CBSE, ISC, or State Board).");
  return problems;
}

let cachedRaw = "";
let cachedProfile: StudentProfile = emptyProfile();

function currentProfile(): StudentProfile {
  let raw = "";
  try {
    raw = JSON.stringify(store.read<unknown>(PROFILE_KEY) ?? null);
  } catch {
    return cachedProfile;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedProfile = normalizeProfile(store.read<unknown>(PROFILE_KEY));
    } catch {
      cachedProfile = emptyProfile();
    }
  }
  return cachedProfile;
}

export function readProfile(): StudentProfile {
  return currentProfile();
}

export function writeProfile(profile: StudentProfile): StudentProfile {
  const normalized: StudentProfile = {
    ...normalizeProfile(profile),
    setupState: "completed",
    updatedAt: new Date().toISOString(),
  };
  store.write(PROFILE_KEY, normalized);
  cachedRaw = "";
  return currentProfile();
}

/** Remember that the student chose "not now" so the prompt never nags again. */
export function dismissProfileSetup(): void {
  const current = currentProfile();
  store.write(PROFILE_KEY, { ...current, setupState: "dismissed" });
  cachedRaw = "";
}

/** Delete the profile from this device entirely. */
export function clearProfile(): void {
  store.remove(PROFILE_KEY);
  cachedRaw = "";
  cachedProfile = emptyProfile();
}

export function useStudentProfile(): StudentProfile {
  return useSyncExternalStore(store.subscribe, currentProfile, currentProfile);
}
