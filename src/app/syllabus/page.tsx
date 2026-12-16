"use client";

import { useState } from "react";
import { SYLLABUS, SYLLABUS_META } from "@/data/syllabus";
import type { SyllabusChapter, SyllabusClassLevel, SyllabusSubject } from "@/data/syllabus";
import { Panel } from "@/components/ui";

const SUBJECT_COLORS: Record<string, string> = {
  Physics: "#2563eb",
  Chemistry: "#ff693d",
  Mathematics: "#059669",
};

function ChapterCard({ chapter, color }: { chapter: SyllabusChapter; color: string }) {
  const [open, setOpen] = useState(false);
  const topicCount = chapter.topics.length;
  const subCount = chapter.topics.reduce((n, t) => n + t.subtopics.length, 0);
  return (
    <div className="card" style={{ marginBottom: 10, padding: 0, overflow: "hidden" }}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          textAlign: "left",
          padding: "14px 16px",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          gap: 12,
          alignItems: "flex-start",
        }}
        aria-expanded={open}
      >
        <div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4, flexWrap: "wrap" }}>
            <span className="subject-chip" style={{ ["--subject" as string]: color }}>{chapter.id}</span>
            <strong style={{ fontSize: 15 }}>{chapter.name}</strong>
          </div>
          <div className="muted small">{topicCount} topic{topicCount === 1 ? "" : "s"} · {subCount} subtopic{subCount === 1 ? "" : "s"}</div>
          {chapter.note ? <div className="muted small" style={{ marginTop: 6 }}>{chapter.note}</div> : null}
        </div>
        <span aria-hidden="true" style={{ color, fontSize: 18, lineHeight: 1, marginTop: 2 }}>{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div style={{ padding: "0 16px 14px", borderTop: "1px solid var(--line, #e5e7eb)" }}>
          {chapter.topics.map((topic) => (
            <div key={topic.name} style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>{topic.name}</div>
              <ul style={{ margin: 0, paddingLeft: 18, color: "var(--muted, #6b7280)", fontSize: 13, lineHeight: 1.7 }}>
                {topic.subtopics.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function SyllabusPage() {
  const [active, setActive] = useState<SyllabusSubject["name"]>("Physics");
  const [classLevel, setClassLevel] = useState<SyllabusClassLevel | "all">("all");
  const subject = SYLLABUS.find((s) => s.name === active) ?? SYLLABUS[0];
  const color = SUBJECT_COLORS[subject.name] || "#1d4ed8";
  const chapters = subject.chapters.filter((c) => classLevel === "all" || c.classLevel === classLevel);
  const totalTopics = chapters.reduce((n, c) => n + c.topics.length, 0);
  const totalSubtopics = chapters.reduce((n, c) => n + c.topics.reduce((m, t) => m + t.subtopics.length, 0), 0);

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
              className={`tab-btn${active === s.name ? " active" : ""}`}
              onClick={() => setActive(s.name)}
              style={active === s.name ? { background: SUBJECT_COLORS[s.name], borderColor: SUBJECT_COLORS[s.name] } : undefined}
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
        <div className="muted small" style={{ marginBottom: 10 }}>
          <strong style={{ color }}>{subject.name}</strong> · {chapters.length} chapters · {totalTopics} topics · {totalSubtopics} subtopics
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
