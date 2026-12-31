"use client";

import { useMemo, useState } from "react";
import { SYLLABUS, SYLLABUS_META } from "@/data/syllabus";
import type { SyllabusClassLevel, SyllabusSubject } from "@/data/syllabus";
import { Panel } from "@/components/ui";
import { countDone, keysForChapter, useSyllabusProgress } from "@/lib/syllabusProgress";
import {
  summarizeChapterProgress,
  useChapterStudyProgress,
  type ChapterCheckpointKey,
  type ProgressBucket,
} from "@/lib/chapterStudy";
import { ChapterCard } from "@/components/syllabus/ChapterCard";

function subjectSlug(name: string): string {
  return name === "Common" || name === "Other" ? "common" : name.toLowerCase();
}

function subjectColor(name: string): string {
  return `var(--${subjectSlug(name)})`;
}

/** One colour per preparation checkpoint; all defined for light and dark themes. */
const CHECKPOINT_COLORS: Record<ChapterCheckpointKey, string> = {
  pyqs: "var(--physics)",
  practiceTest: "var(--teal)",
  revision1: "var(--accent)",
  revision2: "var(--cp-revision2)",
  formulaSheet: "var(--mathematics)",
};

const DONUT_RADIUS = 32;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

function Donut({
  pct,
  color,
  ariaLabel,
  size = 84,
}: {
  pct: number;
  color: string;
  ariaLabel: string;
  size?: number;
}) {
  const clamped = Math.max(0, Math.min(100, pct));
  const filled = (clamped / 100) * DONUT_CIRCUMFERENCE;
  return (
    <svg
      className="donut"
      viewBox="0 0 80 80"
      width={size}
      height={size}
      role="img"
      aria-label={ariaLabel}
    >
      <circle cx="40" cy="40" r={DONUT_RADIUS} fill="none" stroke="var(--line)" strokeWidth="10" />
      {clamped > 0 ? (
        <circle
          cx="40"
          cy="40"
          r={DONUT_RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${filled} ${DONUT_CIRCUMFERENCE - filled}`}
          transform="rotate(-90 40 40)"
        />
      ) : null}
      <text
        x="40"
        y="45"
        textAnchor="middle"
        fontSize="17"
        fontWeight="800"
        fill="var(--ink)"
        aria-hidden="true"
      >
        {clamped}%
      </text>
    </svg>
  );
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
        <div className="overall-progress-head">
          <Donut
            pct={summary.overall.pctCompleted}
            color="var(--accent)"
            size={96}
            ariaLabel={`Overall syllabus progress: ${summary.overall.pctCompleted} percent, ${summary.overall.completed} of ${summary.overall.total} chapters completed`}
          />
          <div className="muted small">
            <strong>{summary.overall.completed}/{summary.overall.total} chapters completed</strong> ·{" "}
            {summary.overall.inProgress} in progress · {summary.overall.notStarted} not started
          </div>
        </div>
        {summary.subjects.map((row) => (
          <ProgressRow key={row.id} label={row.name} bucket={row} color={subjectColor(row.name)} />
        ))}
        <p className="hint dashboard-legend">
          Counts use chapter status (Theory + Questions + Revision completed). Percentages show completed chapters out of all chapters in that group.
        </p>
      </Panel>

      <Panel
        title="Preparation progress"
        sub={`Chapters with each checkpoint ticked, out of all ${summary.overall.total} chapters, all classes.`}
      >
        <div className="donut-grid">
          {summary.checkpoints.map((checkpoint) => (
            <div key={checkpoint.key} className="donut-card">
              <Donut
                pct={checkpoint.pctDone}
                color={CHECKPOINT_COLORS[checkpoint.key]}
                size={76}
                ariaLabel={`${checkpoint.label}: ${checkpoint.pctDone} percent, ${checkpoint.done} of ${checkpoint.total} chapters`}
              />
              <span className="donut-label">{checkpoint.label}</span>
              <span className="donut-fraction">
                {checkpoint.done}/{checkpoint.total}
              </span>
            </div>
          ))}
        </div>
        <p className="hint dashboard-legend">
          Checkpoints are independent of chapter status. Counts use saved ticks only.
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
