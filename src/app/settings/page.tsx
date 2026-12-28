"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  useSettings,
  useLastBackupAt,
  recordLastBackupAt,
  resetSettingsToDefaults,
  writeSettings,
  store,
} from "@/lib/store";
import { defaultSettings, validateSettings } from "@/lib/settings";
import type { ExamDateSpec, TrackerSettings } from "@/lib/settings";
import { exportBackup, importBackup } from "@/lib/backup";
import {
  backupFilename,
  backupWarningLabel,
  formatLastBackupAt,
  hasUserData,
} from "@/lib/backupMeta";
import { DAILY_TARGET_PRESETS, formatMinutesConversion, isActivePreset } from "@/lib/studyTarget";
import {
  JEE_MAIN_2027_SESSIONS,
  formatDDMMYYYY,
  presetToExam,
  type ExamPreset,
} from "@/lib/examPresets";
import { queueInkOrigin } from "@/lib/inkbleed";
import { parseISODate } from "@/lib/dates";
import { EmptyState, FieldError, Panel } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";
import { settleExpiredFocusTimer } from "@/lib/studyLog";

type SaveStatus = "idle" | "saving" | "saved";

/** Stable default snapshot used for the static pre-render and hydration. */
const DEFAULT_SETTINGS: TrackerSettings = defaultSettings();

// `false` during the static pre-render/hydration pass, `true` after mount.
const subscribeNever = () => () => {};
const isClientSnapshot = () => true;
const isServerSnapshot = () => false;

/** An exam row only counts once it has a name and a real calendar date. */
function examProblem(exam: ExamDateSpec): string | null {
  const label = exam.label.trim();
  if (!label && !exam.date) return "Add a name and pick a date.";
  if (!label) return "Add a name for this exam.";
  if (!exam.date) return "Pick the exam date.";
  if (!parseISODate(exam.date)) return "That date doesn’t exist. Pick a real date.";
  return null;
}

export default function SettingsPage() {
  const current = useSettings();
  const lastBackupAt = useLastBackupAt();
  const [draft, setDraft] = useState<TrackerSettings>(() => validateSettings(current));
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmImport, setConfirmImport] = useState<File | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const firstRender = useRef(true);
  const fileInput = useRef<HTMLInputElement>(null);
  // The page is statically pre-rendered with defaults. Rendering the stored
  // values only after hydration keeps the first client render identical to
  // that HTML, avoiding a hydration mismatch (and console error) on reload.
  const hydrated = useSyncExternalStore(subscribeNever, isClientSnapshot, isServerSnapshot);
  const shown = hydrated ? draft : DEFAULT_SETTINGS;
  const incompleteExams = shown.exams.filter((exam) => examProblem(exam) !== null);
  const backupWarning = hydrated ? backupWarningLabel(lastBackupAt, hasUserData(store)) : null;

  // Autosave: the draft is written half a second after the last edit, so a
  // forgotten Save can no longer lose a change. Incomplete exam rows are kept
  // in the draft but left out of storage until they are valid.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setStatus("saving");
    const timer = window.setTimeout(() => {
      writeSettings(validateSettings(draft));
      setStatus("saved");
    }, 500);
    return () => window.clearTimeout(timer);
  }, [draft]);

  function update(patch: Partial<TrackerSettings>) {
    setDraft((prev) => ({ ...prev, ...patch }));
  }
  function setExam(index: number, patch: Partial<ExamDateSpec>) {
    setDraft((prev) => ({
      ...prev,
      exams: prev.exams.map((exam, i) => (i === index ? { ...exam, ...patch } : exam)),
    }));
  }
  function removeExam(index: number) {
    setDraft((prev) => ({ ...prev, exams: prev.exams.filter((_, i) => i !== index) }));
  }
  function addExam() {
    const next: ExamDateSpec = { id: `exam_${Date.now()}`, label: "", date: "" };
    setDraft((prev) => ({ ...prev, exams: [...prev.exams, next] }));
  }
  function addPresetExam(preset: ExamPreset) {
    const next = presetToExam(preset);
    setDraft((prev) => ({ ...prev, exams: [...prev.exams, next] }));
  }
  async function handleExport() {
    try {
      if (!(await settleExpiredFocusTimer())) throw new Error("A completed focus session could not be saved. Retry before exporting.");
      const now = new Date();
      const backup = exportBackup(store);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = backupFilename(now);
      anchor.click();
      URL.revokeObjectURL(url);
      recordLastBackupAt(now);
      showToast("Backup downloaded.");
    } catch {
      showToast("Couldn’t create the backup file. Try again.", { tone: "warning" });
    }
  }
  async function runImport(file: File) {
    setImportError(null);
    try {
      const text = await file.text();
      const backup = JSON.parse(text) as unknown;
      importBackup(store, backup);
      window.location.reload();
    } catch (e) {
      setImportError(
        e instanceof Error && e.message
          ? e.message
          : "That file isn’t a JEE Tracker backup. Nothing was changed.",
      );
    }
  }
  function handleThemeChange(nextTheme: TrackerSettings["theme"], origin: Element) {
    // Let the ink-bleed transition start from the select the user touched.
    queueInkOrigin(origin);
    const next = { ...draft, theme: nextTheme };
    setDraft(next);
    // Persist the theme immediately (not after the autosave debounce) so the
    // transition plays from the control right away instead of half a second later.
    writeSettings(validateSettings(next));
  }

  return (
    <>
      <Panel title="Appearance" sub="Choose how the app looks.">
        <label className="field" style={{ marginBottom: 0 }}>
          <span>Theme</span>
          <select
            className="select"
            value={shown.theme}
            onChange={(e) =>
              handleThemeChange(e.target.value as TrackerSettings["theme"], e.currentTarget)
            }
          >
            <option value="system">System (automatic)</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </Panel>

      <Panel title="Study target" sub="How much you want to study each day.">
        <div className="field" style={{ marginBottom: 0 }}>
          <label className="field" htmlFor="daily-target-minutes" style={{ marginBottom: 6 }}>
            <span>Daily target (minutes)</span>
          </label>
          <input
            id="daily-target-minutes"
            className="input"
            type="number"
            min={5}
            max={600}
            value={shown.dailyTargetMinutes}
            aria-describedby="daily-target-conversion"
            onChange={(e) => update({ dailyTargetMinutes: Number(e.target.value) })}
          />
          <p className="target-conversion" id="daily-target-conversion" aria-live="polite">
            {formatMinutesConversion(shown.dailyTargetMinutes)}
          </p>
          <div className="preset-chips" role="group" aria-label="Study target presets">
            {DAILY_TARGET_PRESETS.map((preset) => {
              const active = isActivePreset(shown.dailyTargetMinutes, preset);
              return (
                <button
                  key={preset.minutes}
                  className={`btn small preset-chip${active ? " is-active" : ""}`}
                  type="button"
                  aria-pressed={active}
                  onClick={() => update({ dailyTargetMinutes: preset.minutes })}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          <div className="hint">Example: 180 = 3 hours. You can change this anytime.</div>
          <FieldError>
            {shown.dailyTargetMinutes < 5 || shown.dailyTargetMinutes > 600
              ? "Use a target between 5 and 600 minutes; it will be saved as the nearest allowed value."
              : null}
          </FieldError>
        </div>
      </Panel>

      <Panel title="Exam dates" sub="These show the countdown on Home.">
        {shown.exams.length === 0 ? (
          <EmptyState
            title="No exam added yet"
            message="Choose a JEE Main 2027 preset below, or add a custom exam to see a countdown on Home."
          />
        ) : (
          shown.exams.map((exam, index) => {
            const problem = examProblem(exam);
            return (
              <div key={exam.id} className="card" style={{ padding: 12, marginBottom: 10, boxShadow: "none" }}>
                <label className="field">
                  <span>Exam name</span>
                  <input
                    className={`input${problem && !exam.label.trim() ? " invalid" : ""}`}
                    placeholder="e.g. JEE Main 2027 Session 1"
                    value={exam.label}
                    onChange={(e) => setExam(index, { label: e.target.value })}
                  />
                </label>
                <label className="field" style={{ marginBottom: 0 }}>
                  <span>Exam date</span>
                  <input
                    className={`input${problem && exam.label.trim() && !parseISODate(exam.date) ? " invalid" : ""}`}
                    type="date"
                    value={exam.date}
                    onChange={(e) => setExam(index, { date: e.target.value })}
                  />
                </label>
                <FieldError>{problem}</FieldError>
                <div style={{ marginTop: 10 }}>
                  <button className="btn small danger" type="button" onClick={() => removeExam(index)}>Remove</button>
                </div>
              </div>
            );
          })
        )}
        <div className="exam-presets">
          <p className="hint" style={{ marginTop: 0 }}>
            Quick add JEE Main 2027 — pick your exact exam day:
          </p>
          {JEE_MAIN_2027_SESSIONS.map((session) => (
            <div className="exam-preset-session" key={session.id}>
              <p className="exam-preset-heading">
                <strong>{session.label}</strong> ({session.examDays})
              </p>
              <div
                className="preset-chips"
                role="group"
                aria-label={`${session.label} exam dates (${session.examDays})`}
              >
                {session.dates.map((preset) => (
                  <button
                    key={preset.id}
                    className="btn small preset-chip"
                    type="button"
                    aria-label={`Add ${session.label} on ${formatDDMMYYYY(preset.date)}`}
                    onClick={() => addPresetExam(preset)}
                  >
                    {formatDDMMYYYY(preset.date)}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="preset-chips">
            <button className="btn small" type="button" onClick={addExam}>+ Custom exam</button>
          </div>
          <p className="hint">
            Each button adds that exam day under its session name, editable or removable anytime.
            {" "}NTA dates are tentative and may change.
          </p>
        </div>
        {incompleteExams.length > 0 ? (
          <p className="hint" role="status">
            {incompleteExams.length === 1 ? "1 exam isn’t" : `${incompleteExams.length} exams aren’t`} saved
            yet — finish the highlighted fields.
          </p>
        ) : null}
      </Panel>

      <Panel title="Your data" sub="Save a copy of your data or bring it back.">
        <div className="backup-actions">
          <button className="btn" type="button" onClick={handleExport}>Download backup</button>
          <button className="btn" type="button" onClick={() => fileInput.current?.click()}>Import backup</button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json"
            style={{ display: "none" }}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) setConfirmImport(file);
            }}
          />
        </div>
        <div className="backup-meta">
          <p className="hint">Last backed up: {formatLastBackupAt(hydrated ? lastBackupAt : null)}</p>
          {backupWarning ? (
            <span className="chip warn" role="status">{backupWarning}</span>
          ) : null}
        </div>
        <p className="hint">Backup is a file on your device. Import replaces current data; backups made before Study Logs preserve your current study history.</p>
        <FieldError>{importError}</FieldError>
      </Panel>

      <div className="card save-bar">
        <div>
          <strong style={{ fontSize: 13 }}>
            {status === "saving" ? "Saving…" : status === "saved" ? "All changes saved" : "Changes save automatically"}
          </strong>
          <div className="muted small">Theme, target and exam dates apply as you edit.</div>
        </div>
      </div>

      <Panel
        title="Danger Zone"
        className="danger-zone"
        sub="Resetting settings can’t be undone. Download a backup first if you want a copy."
      >
        <p className="muted small danger-zone-note">
          Theme, daily target and exam dates go back to their defaults. Your videos and syllabus
          progress are kept.
        </p>
        <button className="btn danger" type="button" onClick={() => setConfirmReset(true)}>
          Reset to defaults
        </button>
      </Panel>

      <ConfirmDialog
        open={confirmImport !== null}
        title="Replace data on this device?"
        message="Importing a backup replaces your videos, study history, syllabus progress, target and exam dates with the data in the file. If the backup predates Study Logs, your current study history is preserved. Export a backup first if you want a separate copy."
        confirmLabel="Import and replace"
        onCancel={() => setConfirmImport(null)}
        onConfirm={() => {
          const file = confirmImport;
          setConfirmImport(null);
          if (file) void runImport(file);
        }}
      />

      <ConfirmDialog
        open={confirmReset}
        title="Reset to defaults?"
        message="Theme, daily target and exam dates go back to their defaults. Your videos and syllabus progress are kept. Download a backup first if you want a copy of the current settings."
        confirmLabel="Confirm Reset"
        confirmationWord="RESET"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          const defaults = resetSettingsToDefaults();
          setConfirmReset(false);
          setDraft(defaults);
          setStatus("saved");
          showToast("Settings reset to defaults.");
        }}
      />
    </>
  );
}
