"use client";

import { useMemo, useState } from "react";
import { SYLLABUS, SYLLABUS_META } from "@/data/syllabus";
import type { SyllabusClassLevel, SyllabusSubject } from "@/data/syllabus";
import { Panel } from "@/components/ui";
import { countDone, keysForChapter, useSyllabusProgress } from "@/lib/syllabusProgress";
import { summarizeChapterProgress, useChapterStudyProgress, type ProgressBucket } from "@/lib/chapterStudy";
import { ChapterCard } from "@/components/syllabus/ChapterCard";

function subjectSlug(name: string): string {
  return name === "Common" || name === "Other" ? "common" : name.toLowerCase();
}

function subjectColor(name: string): string {
  return `var(--${subjectSlug(name)})`;
}

function ProgressRow({ label, bucket, color }: { label: string; bucket: ProgressBucket; color: string }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div className="muted small" style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
        <span>
          <strong style={{ color }}>{label}</strong> · {bucket.completed}/{bucket.total} chapters completed ·{" "}
          {bucket.inProgress} in progress · {bucket.notStarted} not started
        </span>
        <span className="progress-label">{bucket.pctCompleted}%</span>
      </div>
      <div className="chapter-progress">
        <div
          className="progress"
          role="progressbar"
          aria-valuenow={bucket.completed}
          aria-valuemin={0}
          aria-valuemax={bucket.total}
          aria-label={`${label} chapter completion`}
        >
          <span style={{ width: `${bucket.pctCompleted}%`, background: color }} />
        </div>
      </div>
    </div>
  );
}

export default function SyllabusPage() {
  const [active, setActive] = useState<SyllabusSubject["name"]>("Physics");
  const [classLevel, setClassLevel] = useState<SyllabusClassLevel | "all">("all");
  const progress = useSyllabusProgress();
  const study = useChapterStudyProgress();
  const subject = SYLLABUS.find((s) => s.name === active) ?? SYLLABUS[0];
  const color = subjectColor(subject.name);
  const chapters = subject.chapters.filter((c) => classLevel === "all" || c.classLevel === classLevel);
  const totalTopics = chapters.reduce((n, c) => n + c.topics.length, 0);
  const allKeys = chapters.flatMap((c) => keysForChapter(c));
  const totalSubtopics = allKeys.length;
  const totalDone = countDone(progress, allKeys);
  const overallPct = totalSubtopics === 0 ? 0 : Math.round((totalDone / totalSubtopics) * 100);

  const summary = useMemo(() => summarizeChapterProgress(progress, study), [progress, study]);
  const classLabel = classLevel === "all" ? "All classes" : `Class ${classLevel}`;

  return (
    <>
      <Panel
        title="Overall progress"
        sub="All chapters, all classes. Chapter status comes from Theory, Questions and Revision plus subtopics; preparation checkpoints are shown separately on each chapter."
      >
        <div className="muted small" style={{ marginTop: 0 }}>
          <strong>{summary.overall.completed}/{summary.overall.total} chapters completed</strong> ·{" "}
          {summary.overall.inProgress} in progress · {summary.overall.notStarted} not started
        </div>
        <div className="chapter-progress">
          <div
            className="progress"
            role="progressbar"
            aria-valuenow={summary.overall.completed}
            aria-valuemin={0}
            aria-valuemax={summary.overall.total}
            aria-label="Overall syllabus completion"
          >
            <span style={{ width: `${summary.overall.pctCompleted}%`, background: "var(--accent)" }} />
          </div>
          <span className="progress-label">{summary.overall.pctCompleted}%</span>
        </div>
        {summary.subjects.map((row) => (
          <ProgressRow key={row.id} label={row.name} bucket={row} color={subjectColor(row.name)} />
        ))}
        <p className="hint dashboard-legend">
          Counts use chapter status (Theory + Questions + Revision completed). Percentages show completed chapters out of all chapters in that group.
        </p>
      </Panel>

      {subject.name === "Chemistry" ? (
        <Panel title="Chemistry, by branch" sub="All Chemistry chapters, all classes.">
          {summary.chemistryBranches.map((row) => (
            <ProgressRow key={row.branch} label={row.label} bucket={row} color={subjectColor("Chemistry")} />
          ))}
          <p className="hint dashboard-legend">
            Mixed is Practical Chemistry (C22), which spans Physical, Organic and Inorganic work. It is counted in the Chemistry total above, but not in any single branch.
          </p>
        </Panel>
      ) : null}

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
        <div className="muted small" style={{ marginTop: 6 }}>
          Subtopics done — {subject.name} · {classLabel} (current filter)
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
