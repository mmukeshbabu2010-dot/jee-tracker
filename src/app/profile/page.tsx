"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  BOARDS,
  BOARD_LABELS,
  EXAM_GOALS,
  EXAM_GOAL_LABELS,
  STANDARDS,
  STANDARD_LABELS,
  SUBJECT_INTERESTS,
  clearProfile,
  dismissProfileSetup,
  emptyProfile,
  profileProblems,
  useStudentProfile,
  writeProfile,
  type StudentProfile,
} from "@/lib/profile";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { Panel, FieldError } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";

const subscribeNever = () => () => {};
const isClientSnapshot = () => true;
const isServerSnapshot = () => false;

export default function ProfilePage() {
  const stored = useStudentProfile();
  const hydrated = useSyncExternalStore(subscribeNever, isClientSnapshot, isServerSnapshot);
  const [draft, setDraft] = useState<StudentProfile>(() => emptyProfile());
  const [problems, setProblems] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const syncedFor = useRef<string | null>(null);

  // Seed the form once from storage (after hydration, to match prerendered HTML).
  useEffect(() => {
    if (hydrated && syncedFor.current === null) {
      syncedFor.current = stored.updatedAt ?? "loaded";
      setDraft(stored);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const shown = hydrated ? draft : emptyProfile();

  function patch(next: Partial<StudentProfile>) {
    setDraft((prev) => ({ ...prev, ...next }));
    setSaved(false);
  }

  function handleSave() {
    const found = profileProblems(draft);
    setProblems(found);
    if (found.length > 0) return;
    writeProfile(draft);
    trackAnalyticsEvent("profile_completed");
    setSaved(true);
    showToast("Profile saved on this device.");
  }

  function handleDismiss() {
    dismissProfileSetup();
    showToast("No problem — you can set this up any time from the menu.");
  }

  function handleDelete() {
    clearProfile();
    setDraft(emptyProfile());
    syncedFor.current = "loaded";
    setProblems([]);
    setSaved(false);
    setConfirmDelete(false);
    showToast("Profile deleted from this device.");
  }

  const isUnset = shown.setupState === "unset";

  return (
    <div>
      <Panel
        title="Student Profile"
        sub="Stored only on this device. We never ask for your phone number, address, or school name."
      >
        {shown.setupState === "completed" ? (
          <p className="card-sub">Profile saved. You can update or delete it any time below.</p>
        ) : null}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
          style={{ display: "grid", gap: 14, maxWidth: 520 }}
        >
          <label className="field">
            <span>Standard *</span>
            <select
              className="select"
              required
              value={shown.standard ?? ""}
              onChange={(e) => patch({ standard: (e.target.value || null) as StudentProfile["standard"] })}
            >
              <option value="">Choose your standard…</option>
              {STANDARDS.map((s) => (
                <option key={s} value={s}>
                  {STANDARD_LABELS[s]}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Board *</span>
            <select
              className="select"
              required
              value={shown.board ?? ""}
              onChange={(e) => patch({ board: (e.target.value || null) as StudentProfile["board"] })}
            >
              <option value="">Choose your board…</option>
              {BOARDS.map((b) => (
                <option key={b} value={b}>
                  {BOARD_LABELS[b]}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Nickname or first name (optional)</span>
            <input
              className="input"
              type="text"
              maxLength={40}
              placeholder="First name or a nickname — only if you like"
              value={shown.nickname}
              onChange={(e) => patch({ nickname: e.target.value })}
            />
          </label>

          <label className="field">
            <span>State (optional)</span>
            <input
              className="input"
              type="text"
              maxLength={40}
              placeholder="e.g. Maharashtra"
              value={shown.state}
              onChange={(e) => patch({ state: e.target.value })}
            />
          </label>

          <label className="field">
            <span>Exam goal (optional)</span>
            <select
              className="select"
              value={shown.examGoal ?? ""}
              onChange={(e) => patch({ examGoal: (e.target.value || null) as StudentProfile["examGoal"] })}
            >
              <option value="">No goal set</option>
              {EXAM_GOALS.map((g) => (
                <option key={g} value={g}>
                  {EXAM_GOAL_LABELS[g]}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Preferred language (optional)</span>
            <input
              className="input"
              type="text"
              maxLength={30}
              placeholder="e.g. English, Hindi, Hinglish…"
              value={shown.language}
              onChange={(e) => patch({ language: e.target.value })}
            />
          </label>

          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 6 }}>Subjects of interest (optional)</legend>
            {SUBJECT_INTERESTS.map((subject) => (
              <label key={subject} className="check-row">
                <input
                  type="checkbox"
                  checked={shown.subjectsOfInterest.includes(subject)}
                  onChange={(e) =>
                    patch({
                      subjectsOfInterest: e.target.checked
                        ? [...shown.subjectsOfInterest, subject]
                        : shown.subjectsOfInterest.filter((s) => s !== subject),
                    })
                  }
                />
                <span>{subject}</span>
              </label>
            ))}
          </fieldset>

          {problems.map((problem) => (
            <FieldError key={problem}>{problem}</FieldError>
          ))}
          {saved ? (
            <p role="status" className="hint" style={{ color: "var(--ok)" }}>
              Profile saved on this device.
            </p>
          ) : null}

          <div className="row" style={{ borderBottom: "none" }}>
            <button className="btn primary" type="submit">
              Save profile
            </button>
            {isUnset ? (
              <button className="btn" type="button" onClick={handleDismiss}>
                Set up later
              </button>
            ) : null}
          </div>
          <p className="hint">
            Fields marked * are required to save. Everything else is optional and can stay blank.
          </p>
        </form>
      </Panel>

      <Panel title="Your privacy">
        <p className="card-sub">
          Your profile never leaves this device automatically. It is included only in backup files
          you download yourself (Settings / Account → Export data).
        </p>
        {stored.setupState === "completed" ? (
          <button className="btn danger" type="button" onClick={() => setConfirmDelete(true)}>
            Delete my profile from this device
          </button>
        ) : null}
      </Panel>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete profile?"
        message="This removes your student profile from this device. Your study progress is not affected. This cannot be undone (unless you have a backup containing it)."
        confirmLabel="Delete profile"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
