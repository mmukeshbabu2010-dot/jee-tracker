"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";
import { SYLLABUS, SYLLABUS_META } from "@/data/syllabus";
import type { SyllabusChapter, SyllabusClassLevel, SyllabusSubject } from "@/data/syllabus";
import { Panel } from "@/components/ui";
import {
  countDone,
  isDone,
  keysForChapter,
  progressKey,
  toggleSubtopic,
  useSyllabusProgress,
} from "@/lib/syllabusProgress";
import {
  setChapterStudyStatus,
  updateChapterStudy,
  useChapterStudyRecord,
  type ChapterStudyStatus,
  shouldDeferExternalMemoUpdate,
} from "@/lib/chapterStudy";
import { onStorageError } from "@/lib/storage";

function subjectSlug(name: string): string {
  return name === "Common" || name === "Other" ? "common" : name.toLowerCase();
}

function subjectColor(name: string): string {
  return `var(--${subjectSlug(name)})`;
}

export function ChapterCardView({ chapter, color }: { chapter: SyllabusChapter; color: string }) {
  const [open, setOpen] = useState(false);
  const progress = useSyllabusProgress();
  const study = useChapterStudyRecord(chapter.id);
  const [memoDraft, setMemoDraft] = useState(study.memo);
  const [memoSaveState, setMemoSaveState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const [statusSaveFailed, setStatusSaveFailed] = useState(false);
  const memoDraftRef = useRef(study.memo);
  const savedMemoRef = useRef(study.memo);
  const deferredExternalMemoRef = useRef<string | null>(null);
  const memoFocusedRef = useRef(false);
  const memoDirtyRef = useRef(false);
  const memoTimerRef = useRef<number | null>(null);

  const saveMemo = useCallback(() => {
    const value = memoDraftRef.current.slice(0, 2000);
    let failed = false;
    const unsubscribe = onStorageError(() => { failed = true; });
    try {
      updateChapterStudy(chapter.id, { memo: value });
    } finally {
      unsubscribe();
    }
    if (failed) {
      setMemoSaveState("failed");
      return false;
    }
    savedMemoRef.current = value;
    memoDirtyRef.current = false;
    deferredExternalMemoRef.current = null;
    setMemoSaveState("saved");
    return true;
  }, [chapter.id]);

  useEffect(() => {
    if (study.memo === savedMemoRef.current) return;
    if (shouldDeferExternalMemoUpdate(memoFocusedRef.current, memoDirtyRef.current)) {
      deferredExternalMemoRef.current = study.memo;
      return;
    }
    savedMemoRef.current = study.memo;
    memoDraftRef.current = study.memo;
    memoDirtyRef.current = false;
    setMemoDraft(study.memo);
    setMemoSaveState("saved");
  }, [study.memo]);

  useEffect(() => {
    if (!memoDirtyRef.current) return;
    if (memoTimerRef.current) window.clearTimeout(memoTimerRef.current);
    memoTimerRef.current = window.setTimeout(() => {
      memoTimerRef.current = null;
      saveMemo();
    }, 500);
    return () => {
      if (memoTimerRef.current) window.clearTimeout(memoTimerRef.current);
      memoTimerRef.current = null;
    };
  }, [memoDraft, saveMemo]);

  useEffect(() => () => {
    if (memoTimerRef.current) window.clearTimeout(memoTimerRef.current);
    if (memoDirtyRef.current) {
      const value = memoDraftRef.current.slice(0, 2000);
      updateChapterStudy(chapter.id, { memo: value });
    }
  }, [chapter.id]);
  const keys = keysForChapter(chapter);
  const done = countDone(progress, keys);
  const total = keys.length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const topicCount = chapter.topics.length;
  const subCount = total;

  return (
    <div className="card syllabus-card">
      <button
        type="button"
        className="syllabus-chapter"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="syllabus-chapter-main">
          <div className="syllabus-chapter-head">
            <span className="subject-chip" style={{ ["--subject" as string]: color }}>{chapter.id}</span>
            <strong className="syllabus-chapter-name">{chapter.name}</strong>
          </div>
          <div className="muted small">
            {topicCount} topic{topicCount === 1 ? "" : "s"} · {subCount} subtopic{subCount === 1 ? "" : "s"}
          </div>
          {chapter.note ? <div className="muted small syllabus-note">{chapter.note}</div> : null}
          <div className="chapter-progress">
            <div
              className="progress"
              role="progressbar"
              aria-valuenow={done}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-label={`${chapter.name} progress`}
            >
              <span style={{ width: `${pct}%`, background: color }} />
            </div>
            <span className="progress-label">{done}/{total} done</span>
          </div>
        </div>
        <span aria-hidden="true" className="chapter-toggle" style={{ color }}>{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div className="syllabus-body">
          {chapter.topics.map((topic) => (
            <div key={topic.name} className="syllabus-topic">
              <div className="syllabus-topic-name">{topic.name}</div>
              <ul className="subtopic-list">
                {topic.subtopics.map((st) => {
                  const key = progressKey(chapter.id, topic.name, st);
                  const checked = isDone(progress, key);
                  return (
                    <li key={st}>
                      <label
                        className={`subtopic${checked ? " done" : ""}`}
                        style={{ ["--subject" as string]: color }}
                      >
                        <input type="checkbox" checked={checked} onChange={() => toggleSubtopic(key)} />
                        <span>{st}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <section className="chapter-study-panel" aria-labelledby={`chapter-study-${chapter.id}`} style={{ borderTop: "1px solid var(--line)", marginTop: 16, paddingTop: 14 }}>
            <h3 id={`chapter-study-${chapter.id}`} style={{ margin: "0 0 4px", fontSize: 14 }}>Chapter study tracker</h3>
            <p className="muted small" style={{ margin: "0 0 10px" }}>Track theory, question practice and revision separately. Changes save automatically on this device.</p>
            <div className="grid cols-3" style={{ gap: 10 }}>
              {([
                ["theory", "Theory"],
                ["questions", "Questions"],
                ["revision", "Revision"],
              ] as const).map(([field, label]) => (
                <label className="field" key={field}>
                  <span>{label}</span>
                  <select
                    className="select"
                    aria-label={`${chapter.name} ${label} status`}
                    value={study[field]}
                    onChange={(event) => {
                      const saved = setChapterStudyStatus(chapter.id, field, event.target.value as ChapterStudyStatus);
                      setStatusSaveFailed(!saved);
                    }}
                  >
                    <option value="not-started">Not started</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              ))}
            </div>
            {statusSaveFailed ? (
              <div role="alert" aria-live="assertive" className="hint" style={{ marginTop: 8 }}>
                Study status changed in this session but could not be saved on this device. It may be lost after refresh.
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ marginLeft: 8 }}
                  onClick={() => {
                    const saved = updateChapterStudy(chapter.id, {
                      theory: study.theory,
                      questions: study.questions,
                      revision: study.revision,
                    });
                    setStatusSaveFailed(!saved);
                  }}
                >
                  Retry saving statuses
                </button>
              </div>
            ) : null}
            <label className="field" style={{ marginBottom: 0 }}>
              <span>Study memo · What subtopics are left to study?</span>
              <textarea
                className="input"
                rows={3}
                maxLength={2000}
                aria-label={`${chapter.name} pending subtopics memo`}
                placeholder="Write the subtopics you still need to study…"
                value={memoDraft}
                onFocus={() => { memoFocusedRef.current = true; }}
                onChange={(event) => {
                  const value = event.target.value.slice(0, 2000);
                  memoDraftRef.current = value;
                  memoDirtyRef.current = value !== savedMemoRef.current;
                  setMemoDraft(value);
                  if (memoDirtyRef.current) setMemoSaveState("saving");
                }}
                onBlur={() => {
                  memoFocusedRef.current = false;
                  if (memoDirtyRef.current) {
                    if (memoTimerRef.current) window.clearTimeout(memoTimerRef.current);
                    memoTimerRef.current = null;
                    saveMemo();
                  } else if (deferredExternalMemoRef.current !== null) {
                    const latest = deferredExternalMemoRef.current;
                    deferredExternalMemoRef.current = null;
                    savedMemoRef.current = latest;
                    memoDraftRef.current = latest;
                    setMemoDraft(latest);
                  }
                }}
                style={{ resize: "vertical", lineHeight: 1.5 }}
              />
              <span className="hint" role="status" aria-live="polite">
                {memoSaveState === "failed" ? "Not saved on this device. Your draft is still visible here. Retry saving." : memoSaveState === "saving" ? "Saving…" : memoSaveState === "saved" ? "Saved on this device." : "Optional · Up to 2,000 characters · Saves automatically"}
              </span>
              {memoSaveState === "failed" ? (
                <button type="button" className="btn btn-secondary" onClick={() => saveMemo()} style={{ marginTop: 8 }}>
                  Retry saving memo
                </button>
              ) : null}
            </label>
          </section>
        </div>
      ) : null}
    </div>
  );
}

const ChapterCard = memo(ChapterCardView);

export default function SyllabusPage() {
  const [active, setActive] = useState<SyllabusSubject["name"]>("Physics");
  const [classLevel, setClassLevel] = useState<SyllabusClassLevel | "all">("all");
  const progress = useSyllabusProgress();
  const subject = SYLLABUS.find((s) => s.name === active) ?? SYLLABUS[0];
  const color = subjectColor(subject.name);
  const chapters = subject.chapters.filter((c) => classLevel === "all" || c.classLevel === classLevel);
  const totalTopics = chapters.reduce((n, c) => n + c.topics.length, 0);
  const allKeys = chapters.flatMap((c) => keysForChapter(c));
  const totalSubtopics = allKeys.length;
  const totalDone = countDone(progress, allKeys);
  const overallPct = totalSubtopics === 0 ? 0 : Math.round((totalDone / totalSubtopics) * 100);

  return (
    <>
      <Panel
        title="Syllabus"
        sub={`JEE Main 2028 — PCM (${SYLLABUS_META.status}).`}
      >
        <p className="muted small" style={{ marginTop: 0 }}>
          {SYLLABUS_META.note}
        </p>
        <div className="tabs" role="tablist" aria-label="Syllabus subject">
          {SYLLABUS.map((s) => (
            <button
              key={s.name}
              type="button"
              role="tab"
              aria-selected={active === s.name}
              className={`tab-btn subject-${subjectSlug(s.name)}${active === s.name ? " active" : ""}`}
              onClick={() => setActive(s.name)}
            >
              {s.name}
            </button>
          ))}
        </div>
        <div className="tabs" role="tablist" aria-label="Class level">
          {(["all", "11", "12"] as const).map((level) => (
            <button
              key={level}
              type="button"
              role="tab"
              aria-selected={classLevel === level}
              className={`tab-btn${classLevel === level ? " active" : ""}`}
              onClick={() => setClassLevel(level)}
            >
              {level === "all" ? "All classes" : `Class ${level}`}
            </button>
          ))}
        </div>
        <div className="muted small syllabus-summary">
          <strong style={{ color }}>{subject.name}</strong> · {chapters.length} chapters · {totalTopics} topics · {totalDone}/{totalSubtopics} subtopics done
        </div>
        <div className="chapter-progress">
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={totalDone}
            aria-valuemin={0}
            aria-valuemax={totalSubtopics}
            aria-label={`${subject.name} overall progress`}
          >
            <span style={{ width: `${overallPct}%`, background: color }} />
          </div>
          <span className="progress-label">{overallPct}%</span>
        </div>
      </Panel>

      <div>
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} color={color} />
        ))}
      </div>
    </>
  );
}
