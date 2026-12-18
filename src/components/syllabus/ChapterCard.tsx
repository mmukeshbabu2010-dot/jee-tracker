import { memo, useCallback, useEffect, useRef, useState } from 'react';
import type { SyllabusChapter } from '@/data/syllabus';
import {
  countDone,
  isDone,
  keysForChapter,
  progressKey,
  toggleSubtopic,
  useSyllabusProgress,
} from '@/lib/syllabusProgress';
import {
  setChapterStudyStatus,
  updateChapterStudy,
  useChapterStudyRecord,
  type ChapterStudyStatus,
  type ChapterStudyField,
  shouldDeferExternalMemoUpdate,
} from '@/lib/chapterStudy';
import { onStorageError } from '@/lib/storage';

export function ChapterCardView({ chapter, color }: { chapter: SyllabusChapter; color: string }) {
  const [open, setOpen] = useState(false);
  const progress = useSyllabusProgress();
  const study = useChapterStudyRecord(chapter.id);
  const [memoDraft, setMemoDraft] = useState(study.memo);
  const [memoSaveState, setMemoSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>(
    'idle'
  );
  const [statusSaveFailed, setStatusSaveFailed] = useState(false);
  const [pendingStatuses, setPendingStatuses] = useState<Partial<Record<ChapterStudyField, ChapterStudyStatus>>>({});
  const memoDraftRef = useRef(study.memo);
  const savedMemoRef = useRef(study.memo);
  const deferredExternalMemoRef = useRef<string | null>(null);
  const memoFocusedRef = useRef(false);
  const memoDirtyRef = useRef(false);
  const memoTimerRef = useRef<number | null>(null);

  const saveMemo = useCallback(() => {
    const value = memoDraftRef.current.slice(0, 2000);
    let failed = false;
    const unsubscribe = onStorageError(() => {
      failed = true;
    });
    try {
      updateChapterStudy(chapter.id, { memo: value });
    } finally {
      unsubscribe();
    }
    if (failed) {
      setMemoSaveState('failed');
      return false;
    }
    savedMemoRef.current = value;
    memoDirtyRef.current = false;
    deferredExternalMemoRef.current = null;
    setMemoSaveState('saved');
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
    setMemoSaveState('saved');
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

  useEffect(
    () => () => {
      if (memoTimerRef.current) window.clearTimeout(memoTimerRef.current);
      if (memoDirtyRef.current) {
        const value = memoDraftRef.current.slice(0, 2000);
        updateChapterStudy(chapter.id, { memo: value });
      }
    },
    [chapter.id]
  );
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
            <span className="subject-chip" style={{ ['--subject' as string]: color }}>
              {chapter.id}
            </span>
            <strong className="syllabus-chapter-name">{chapter.name}</strong>
          </div>
          <div className="muted small">
            {topicCount} topic{topicCount === 1 ? '' : 's'} · {subCount} subtopic
            {subCount === 1 ? '' : 's'}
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
            <span className="progress-label">
              {done}/{total} done
            </span>
          </div>
        </div>
        <span aria-hidden="true" className="chapter-toggle" style={{ color }}>
          {open ? '−' : '+'}
        </span>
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
                        className={`subtopic${checked ? ' done' : ''}`}
                        style={{ ['--subject' as string]: color }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleSubtopic(key)}
                        />
                        <span>{st}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <section
            className="chapter-study-panel"
            aria-labelledby={`chapter-study-${chapter.id}`}
            style={{ borderTop: '1px solid var(--line)', marginTop: 16, paddingTop: 14 }}
          >
            <h3 id={`chapter-study-${chapter.id}`} style={{ margin: '0 0 4px', fontSize: 14 }}>
              Chapter study tracker
            </h3>
            <p className="muted small" style={{ margin: '0 0 10px' }}>
              Track theory, question practice and revision separately. Changes save automatically on
              this device.
            </p>
            <div className="grid cols-3" style={{ gap: 10 }}>
              {(
                [
                  ['theory', 'Theory'],
                  ['questions', 'Questions'],
                  ['revision', 'Revision'],
                ] as const
              ).map(([field, label]) => (
                <label className="field" key={field}>
                  <span>{label}</span>
                  <select
                    className="select"
                    aria-label={`${chapter.name} ${label} status`}
                    value={pendingStatuses[field] ?? study[field]}
                    onChange={(event) => {
                      const nextStatus = event.target.value as ChapterStudyStatus;
                      setPendingStatuses((current) => ({ ...current, [field]: nextStatus }));
                      const saved = setChapterStudyStatus(chapter.id, field, nextStatus);
                      if (saved) {
                        setPendingStatuses((current) => {
                          const next = { ...current };
                          delete next[field];
                          return next;
                        });
                      }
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
                Study status changed in this session but could not be saved on this device. It may
                be lost after refresh.
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ marginLeft: 8 }}
                  onClick={() => {
                    const saved = updateChapterStudy(chapter.id, pendingStatuses);
                    if (saved) setPendingStatuses({});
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
                onFocus={() => {
                  memoFocusedRef.current = true;
                }}
                onChange={(event) => {
                  const value = event.target.value.slice(0, 2000);
                  memoDraftRef.current = value;
                  memoDirtyRef.current = value !== savedMemoRef.current;
                  setMemoDraft(value);
                  if (memoDirtyRef.current) setMemoSaveState('saving');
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
                style={{ resize: 'vertical', lineHeight: 1.5 }}
              />
              <span className="hint" role="status" aria-live="polite">
                {memoSaveState === 'failed'
                  ? 'Not saved on this device. Your draft is still visible here. Retry saving.'
                  : memoSaveState === 'saving'
                    ? 'Saving…'
                    : memoSaveState === 'saved'
                      ? 'Saved on this device.'
                      : 'Optional · Up to 2,000 characters · Saves automatically'}
              </span>
              {memoSaveState === 'failed' ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => saveMemo()}
                  style={{ marginTop: 8 }}
                >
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

export const ChapterCard = memo(ChapterCardView);
