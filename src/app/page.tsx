"use client";

import Link from "next/link";
import { useSettings, store } from "@/lib/store";
import { daysUntilISODate, formatDay } from "@/lib/dates";
import { useVideos } from "@/lib/videos";
import { Panel } from "@/components/ui";
import { useStudentProfile, dismissProfileSetup } from "@/lib/profile";
import { useSyllabusProgress } from "@/lib/syllabusProgress";
import { summarizeChapterProgress, useChapterStudyProgress } from "@/lib/chapterStudy";
import { useMemo, useSyncExternalStore } from "react";

const subscribeNever = () => () => {};
const isClientSnapshot = () => true;
const isServerSnapshot = () => false;

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours} hour${hours === 1 ? "" : "s"}`;
  return `${hours} h ${mins} min`;
}

export default function HomePage() {
  const settings = useSettings();
  const profile = useStudentProfile();
  const hydrated = useSyncExternalStore(subscribeNever, isClientSnapshot, isServerSnapshot);
  const videos = useVideos();
  const subtopicProgress = useSyllabusProgress();
  const chapterStudy = useChapterStudyProgress();
  const summary = useMemo(
    () => summarizeChapterProgress(subtopicProgress, chapterStudy),
    [subtopicProgress, chapterStudy],
  );
  const exams = [...settings.exams].sort((a, b) => a.date.localeCompare(b.date));
  const storedCount = store.keys().length;
  const nextExam = exams.find((exam) => daysUntilISODate(exam.date) >= 0) ?? exams[0];
  const syllabusLine = (
    <p className="hero-syllabus">
      <Link href="/syllabus">
        Syllabus progress: {summary.overall.pctCompleted}% ({summary.overall.completed}/{summary.overall.total} chapters completed)
      </Link>
    </p>
  );

  return (
    <>
      {nextExam ? (
        <section className="hero">
          <p className="hero-label">Next exam</p>
          <h2 className="hero-exam">{nextExam.label}</h2>
          {daysUntilISODate(nextExam.date) >= 0 ? (
            <p className="hero-days">
              {daysUntilISODate(nextExam.date)}
              <span style={{ fontSize: 20, fontWeight: 600, marginLeft: 8 }}>
                day{daysUntilISODate(nextExam.date) === 1 ? "" : "s"} to go
              </span>
            </p>
          ) : (
            <p className="hero-days" style={{ fontSize: 28 }}>Exam day passed</p>
          )}
          <p className="hero-date">{formatDay(nextExam.date)}</p>
          {syllabusLine}
          <Link className="btn primary" href="/settings">Manage exams</Link>
        </section>
      ) : (
        <section className="hero">
          <p className="hero-label">Exam countdown</p>
          <h2 className="hero-exam">No exam date yet</h2>
          <p className="hero-date">Add your exam to see a live countdown here.</p>
          {syllabusLine}
          <Link className="btn primary" href="/settings">Add exam date</Link>
        </section>
      )}

      {hydrated && profile.setupState === "unset" ? (
        <Panel title="Set up your student profile" sub="One minute, saved only on this device.">
          <p className="muted" style={{ marginTop: 0 }}>
            Tell us your standard and board so JEE Tracker fits where you are. Optional fields can
            stay blank, and you can skip this entirely.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link className="btn primary" href="/profile">Set up profile</Link>
            <button className="btn" type="button" onClick={() => dismissProfileSetup()}>
              Not now
            </button>
          </div>
        </Panel>
      ) : null}

      <div className="stat-grid">
        <div className="stat-card" style={{ "--stat-color": "var(--accent)" } as React.CSSProperties}>
          <p className="stat-label">Daily target</p>
          <p className="stat-num">{formatMinutes(settings.dailyTargetMinutes)}</p>
        </div>
        <div className="stat-card" style={{ "--stat-color": "var(--chemistry)" } as React.CSSProperties}>
          <p className="stat-label">Videos saved</p>
          <p className="stat-num">{videos.length}</p>
        </div>
        <div className="stat-card" style={{ "--stat-color": "var(--mathematics)" } as React.CSSProperties}>
          <p className="stat-label">Exams</p>
          <p className="stat-num">{exams.length}</p>
        </div>
      </div>

      {exams.length > 1 ? (
        <Panel title="Exam countdown" sub="Days left for each exam, computed from today's date.">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Exam</th>
                  <th>Date</th>
                  <th>Days left</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => {
                  const days = daysUntilISODate(exam.date);
                  return (
                    <tr key={exam.id}>
                      <td>{exam.label}</td>
                      <td>{formatDay(exam.date)}</td>
                      <td>{days >= 0 ? `${days} days left` : "Passed"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
      ) : null}

      <Panel title="Study library" sub="Your videos and study material.">
        <p className="muted" style={{ marginTop: 0 }}>
          <strong>{videos.length}</strong> video{videos.length === 1 ? "" : "s"} in your library.
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="btn primary" href="/videos">Open videos</Link>
          <Link className="btn" href="/courses">Courses</Link>
          <Link className="btn" href="/syllabus">Syllabus</Link>
          <Link className="btn" href="/log">Study log</Link>
        </div>
      </Panel>

      <Panel title="Quick actions">
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link className="btn" href="/settings">Settings</Link>
          <Link className="btn" href="/planner">Planner (Phase 4)</Link>
          <Link className="btn" href="/mocks">Mocks (Phase 3)</Link>
        </div>
      </Panel>

      <Panel title="Local data">
        <p className="muted">
          {storedCount === 0
            ? "Nothing stored yet."
            : `${storedCount} saved item${storedCount === 1 ? "" : "s"} in this browser.`}
        </p>
      </Panel>
    </>
  );
}
