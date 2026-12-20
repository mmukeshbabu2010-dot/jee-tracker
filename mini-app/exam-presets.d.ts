export interface MiniExamPreset {
  readonly id: string;
  readonly label: string;
  readonly session: string;
  readonly date: string;
  readonly dateLabel: string;
  readonly examDays: string;
}

export interface MiniExamSession {
  readonly id: string;
  readonly label: string;
  readonly shortLabel: string;
  readonly examDays: string;
  readonly dates: readonly MiniExamPreset[];
}

export declare const JEE_MAIN_2027_SESSIONS: readonly MiniExamSession[];
export declare const JEE_MAIN_2027_PRESETS: readonly MiniExamPreset[];
