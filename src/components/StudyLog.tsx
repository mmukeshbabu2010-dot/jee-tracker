"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSettings } from "@/lib/store";
import {
  addStudySession,
  localISODate,
  summarizeStudySessions,
  STUDY_SUBJECTS,
  useStudySessions,
  type StudySubject,
} from "@/lib/studyLog";
import { trackAnalyticsEvent } from "@/lib/analytics";

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (!hours) return `${remainder} min`;
  return remainder ? `${hours} h ${remainder} min` : `${hours} h`;
}

function dateLabel(date: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function makeId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `study_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function StudyLog() {
  const sessions = useStudySessions();
  const settings = useSettings();
  const today = localISODate();
  const [date, setDate] = useState(today);
  const [subject, setSubject] = useState<StudySubject>("Physics");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("45");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [timerRestored, setTimerRestored] = useState(false);
  const [focusSubject, setFocusSubject] = useState<StudySubject>("Physics");
  const [focusLength, setFocusLength] = useState<25 | 50>(25);
  const [remaining, setRemaining] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState("");
  const [completionPending, setCompletionPending] = useState(false);
  const timerDeadline = useRef<number | null>(null);
  const completionSaved = useRef(false);
  const completionInFlight = useRef(false);

  const todaySummary = useMemo(() => summarizeStudySessions(sessions, today), [sessions, today]);
  const weekStart = new Date(`${today}T12:00:00`);
  weekStart.setDate(weekStart.getDate() - 6);
  const weekStartISO = localISODate(weekStart);
  const weekMinutes = sessions.filter((session) => session.date >= weekStartISO && session.date <= today).reduce((sum, session) => sum + session.durationMinutes, 0);
  const recent = sessions.slice(0, 12);

  /* eslint-disable react-hooks/set-state-in-effect -- browser storage is intentionally read only after hydration; it cannot be read during SSR. */
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("jee-tracker-focus-timer");
      if (raw) {
        const value = JSON.parse(raw) as { subject?: string; durationMinutes?: number; remainingSeconds?: number; running?: boolean; deadline?: number | null };
        const restoredSubject = STUDY_SUBJECTS.includes(value.subject as StudySubject) ? value.subject as StudySubject : "Physics";
        const restoredLength: 25 | 50 = value.durationMinutes === 50 ? 50 : 25;
        const deadline = typeof value.deadline === "number" ? value.deadline : null;
        const restoredRunning = value.running === true && deadline !== null;
        const storedRemaining = Number(value.remainingSeconds);
        const restoredRemaining = restoredRunning
          ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
          : Number.isFinite(storedRemaining)
            ? Math.max(0, Math.min(restoredLength * 60, storedRemaining))
            : restoredLength * 60;
        timerDeadline.current = restoredRunning ? deadline : null;
        setFocusSubject(restoredSubject);
        setFocusLength(restoredLength);
        setRemaining(restoredRemaining);
        setRunning(restoredRunning);
      }
    } catch {
      // Ignore malformed or unavailable session storage and use a fresh timer.
    } finally {
      setTimerRestored(true);
    }
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      const deadline = timerDeadline.current;
      if (deadline !== null) setRemaining(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  const completeFocusSession = useCallback(async () => {
    if (completionInFlight.current || completionSaved.current) return;
    const deadline = timerDeadline.current;
    if (deadline === null) return;
    completionInFlight.current = true;
    completionSaved.current = true;
    try {
      await addStudySession({ id: `focus-${Math.trunc(deadline)}`, date: localISODate(new Date(deadline)), subject: focusSubject, topic: "Focus timer", durationMinutes: focusLength, note: "Completed focus session", kind: "focus", createdAt: new Date(deadline).toISOString() });
      timerDeadline.current = null;
      setRunning(false);
      setCompletionPending(false);
      setNotice(`${focusLength}-minute focus session saved.`);
    } catch {
      completionSaved.current = false;
      setCompletionPending(true);
      setNotice("The completed focus session could not be saved. Your timer is kept for recovery; retry the save.");
    } finally {
      completionInFlight.current = false;
    }
  }, [focusLength, focusSubject]);

  useEffect(() => {
    if (running && remaining === 0 && !completionSaved.current) void completeFocusSession();
  }, [running, remaining, completeFocusSession]);

  useEffect(() => {
    if (!timerRestored) return;
    try {
      if (running && timerDeadline.current !== null) {
        window.sessionStorage.setItem("jee-tracker-focus-timer", JSON.stringify({ subject: focusSubject, durationMinutes: focusLength, remainingSeconds: remaining, running: true, deadline: timerDeadline.current }));
      } else {
        window.sessionStorage.setItem("jee-tracker-focus-timer", JSON.stringify({ subject: focusSubject, durationMinutes: focusLength, remainingSeconds: remaining, running: false, deadline: null }));
      }
    } catch { /* session storage is optional; the timer still works while this page is open */ }
  }, [timerRestored, running, remaining, focusSubject, focusLength]);

  async function submitSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await addStudySession({ id: makeId(), date, subject, topic, durationMinutes: Number(duration), note, kind: "manual", createdAt: new Date().toISOString() });
      setTopic("");
      setDuration("45");
      setNote("");
      setNotice("Study session saved on this device.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not save this session.");
      return;
    }
    trackAnalyticsEvent("study_tracker_used");
  }

  function startTimer() {
    const nextRemaining = remaining === 0 ? focusLength * 60 : remaining;
    setRemaining(nextRemaining);
    timerDeadline.current = Date.now() + nextRemaining * 1000;
    completionSaved.current = false;
    setNotice("");
    setRunning(true);
  }

  function pauseTimer() {
    const deadline = timerDeadline.current;
    if (deadline !== null && deadline <= Date.now()) { setRemaining(0); return; }
    const nextRemaining = deadline === null ? remaining : Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    timerDeadline.current = null;
    setRemaining(nextRemaining);
    setRunning(false);
  }

  function resetTimer() {
    if (completionInFlight.current || completionPending) return;
    timerDeadline.current = null;
    setRunning(false);
    completionSaved.current = false;
    setRemaining(focusLength * 60);
  }

  function changeFocusLength(value: 25 | 50) {
    timerDeadline.current = null;
    setFocusLength(value);
    setRemaining(value * 60);
    setRunning(false);
    completionSaved.current = false;
  }

  const clock = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <div className="study-log-page">
      <section className="study-log-intro">
        <div>
          <p className="eyebrow">YOUR DAILY PRACTICE</p>
          <h2>Make every session count.</h2>
          <p className="muted">Record what you studied, see your time add up, and keep the work on this device.</p>
        </div>
        <span className="study-log-date">{new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(new Date(`${today}T12:00:00`))}</span>
      </section>

      <div className="study-summary-grid">
        <div className="study-summary-card"><span>Today</span><strong>{formatMinutes(todaySummary.totalMinutes)}</strong><small>{todaySummary.sessions} session{todaySummary.sessions === 1 ? "" : "s"}</small></div>
        <div className="study-summary-card"><span>Last 7 days</span><strong>{formatMinutes(weekMinutes)}</strong><small>Rolling weekly total</small></div>
        <div className="study-summary-card"><span>Daily target</span><strong>{todaySummary.totalMinutes > 0 ? `${Math.round((todaySummary.totalMinutes / settings.dailyTargetMinutes) * 100)}%` : "0%"}</strong><small>Of your {settings.dailyTargetMinutes}-minute target</small></div>
      </div>

      <div className="study-log-columns">
        <section className="card focus-card">
          <div className="study-section-heading"><div><p className="eyebrow">FOCUS TIMER</p><h2>One block at a time</h2></div><span className="focus-tag">{focusLength} min</span></div>
          <div className="focus-clock" role="timer" aria-live="off">{clock}</div>
          <p className="muted focus-caption">A completed focus block is added to your study log automatically.</p>
          <label className="field"><span>Study subject</span><select className="select" value={focusSubject} onChange={(event) => setFocusSubject(event.target.value as StudySubject)} disabled={running}>{STUDY_SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label>
          <div className="focus-presets" aria-label="Focus duration">
            {([25, 50] as const).map((value) => <button key={value} type="button" className={`btn ${focusLength === value ? "primary" : ""}`} onClick={() => changeFocusLength(value)} disabled={running}>{value} minutes</button>)}
          </div>
          <div className="focus-actions"><button className="btn primary" type="button" onClick={running ? pauseTimer : startTimer}>{running ? "Pause" : remaining === focusLength * 60 ? "Start focus" : "Resume"}</button><button className="btn" type="button" onClick={resetTimer} disabled={completionPending}>Reset</button></div>
          {notice ? <p className="study-feedback" role="status">{notice}</p> : null}
          {completionPending ? <button className="btn" type="button" onClick={() => void completeFocusSession()}>Retry saving completed session</button> : null}
        </section>

        <section className="card">
          <p className="eyebrow">MANUAL ENTRY</p><h2>Log a study session</h2><p className="card-sub">Add time spent in class, practice, revision or self-study.</p>
          <form className="study-entry-form" onSubmit={submitSession}>
            <label className="field"><span>Date</span><input className="input" type="date" value={date} max={today} onChange={(event) => setDate(event.target.value)} required /></label>
            <label className="field"><span>Subject</span><select className="select" value={subject} onChange={(event) => setSubject(event.target.value as StudySubject)}>{STUDY_SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="field"><span>Topic or chapter</span><input className="input" value={topic} maxLength={120} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. Rotational motion" /></label>
            <label className="field"><span>Duration (minutes)</span><input className="input" type="number" min="1" max="1440" step="1" value={duration} onChange={(event) => setDuration(event.target.value)} required /></label>
            <label className="field"><span>Note (optional)</span><textarea className="input study-note" value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} placeholder="What did you complete?" rows={2} /></label>
            {error ? <p className="field-error" role="alert">{error}</p> : null}
            <button className="btn primary" type="submit">Save study session</button>
          </form>
        </section>
      </div>

      <section className="card study-breakdown">
        <div className="study-section-heading"><div><p className="eyebrow">TODAY</p><h2>Time by subject</h2></div><span className="muted">{formatMinutes(todaySummary.totalMinutes)} total</span></div>
        {STUDY_SUBJECTS.map((item) => <div className="subject-time-row" key={item}><span>{item}</span><div className="subject-time-track"><span style={{ width: `${todaySummary.totalMinutes ? (todaySummary.bySubject[item] / todaySummary.totalMinutes) * 100 : 0}%` }} /></div><strong>{formatMinutes(todaySummary.bySubject[item])}</strong></div>)}
      </section>

      <section className="card">
        <div className="study-section-heading"><div><p className="eyebrow">HISTORY</p><h2>Recent sessions</h2></div><span className="muted">{sessions.length} saved</span></div>
        {recent.length ? <div className="study-session-list">{recent.map((session) => <article className="study-session-row" key={session.id}><div className="study-session-main"><strong>{session.topic || session.subject}</strong><span>{session.subject} · {dateLabel(session.date)}{session.kind === "focus" ? " · Focus timer" : ""}</span>{session.note && session.kind !== "focus" ? <small>{session.note}</small> : null}</div><strong className="study-session-duration">{formatMinutes(session.durationMinutes)}</strong></article>)}</div> : <div className="study-empty"><strong>Your first session starts here.</strong><p>Log your study time or complete a focus block to build your history.</p></div>}
      </section>
      <p className="study-local-note">Your study history is stored locally and included in device backups. It is not synced to an account or cloud.</p>
    </div>
  );
}
