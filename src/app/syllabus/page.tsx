"use client";

import { memo, useEffect, useRef, useState } from "react";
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
} from "@/lib/chapterStudy";

function subjectSlug(name: string): string {
  return name === "Common" || name === "Other" ? "common" : name.toLowerCase();
}

function subjectColor(name: string): string {
  return `var(--${subjectSlug(name)})`;
}

function ChapterCardView({ chapter, color }: { chapter: SyllabusChapter; color: string }) {
  const [open, setOpen] = useState(false);
  const progress = useSyllabusProgress();
  const study = useChapterStudyRecord(chapter.id);
  const [memoDraft, setMemoDraft] = useState(study.memo);
  const memoDraftRef = useRef(study.memo);
  const savedMemoRef = useRef(study.memo);

  useEffect(() => {
    memoDraftRef.current = study.memo;
    savedMemoRef.current = study.memo;
    setMemoDraft(study.memo);
  }, [study.memo]);

  useEffect(() => {
    if (memoDraft === study.memo) return;
    const timeout = window.setTimeout(() => {
      updateChapterStudy(chapter.id, { memo: memoDraft });
      savedMemoRef.current = memoDraft;
    }, 500);
    return () => window.clearTimeout(timeout);
  }, [chapter.id, memoDraft, study.memo]);

  useEffect(() => () => {
    if (memoDraftRef.current !== savedMemoRef.current) {
      updateChapterStudy(chapter.id, { memo: memoDraftRef.current });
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
                    onChange={(event) => setChapterStudyStatus(chapter.id, field, event.target.value as ChapterStudyStatus)}
                  >
                    <option value="not-started">Not started</option>
                    <option value="in-progress">In progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </label>
              ))}
            </div>
            <label className="field" style={{ marginBottom: 0 }}>
              <span>Study memo · What subtopics are left to study?</span>
              <textarea
                className="input"
                rows={3}
                maxLength={2000}
                aria-label={`${chapter.name} pending subtopics memo`}
                placeholder="Write the subtopics you still need to study…"
                value={memoDraft}
                onChange={(event) => {
                  memoDraftRef.current = event.target.value;
                  setMemoDraft(event.target.value);
                }}
                onBlur={() => {
                  if (memoDraftRef.current !== savedMemoRef.current) {
                    updateChapterStudy(chapter.id, { memo: memoDraftRef.current });
                    savedMemoRef.current = memoDraftRef.current;
                  }
                }}
                style={{ resize: "vertical", lineHeight: 1.5 }}
              />
              <span className="hint">Optional · Up to 2,000 characters · Saved automatically</span>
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
