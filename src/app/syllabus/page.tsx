"use client";

import { useState } from "react";
import { SYLLABUS, SYLLABUS_META } from "@/data/syllabus";
import type { SyllabusClassLevel, SyllabusSubject } from "@/data/syllabus";
import { Panel } from "@/components/ui";
import { countDone, keysForChapter, useSyllabusProgress } from "@/lib/syllabusProgress";
import { ChapterCard } from "@/components/syllabus/ChapterCard";

function subjectSlug(name: string): string {
  return name === "Common" || name === "Other" ? "common" : name.toLowerCase();
}

function subjectColor(name: string): string {
  return `var(--${subjectSlug(name)})`;
}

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
