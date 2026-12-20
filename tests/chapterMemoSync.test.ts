// @vitest-environment jsdom
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/components/ui', () => ({
  Panel: ({ children }: { children: ReactNode }) => createElement('section', null, children),
}));

import { SYLLABUS } from '../src/data/syllabus';
import { ChapterCardView } from '../src/components/syllabus/ChapterCard';
import { readChapterStudyRecord, updateChapterStudy } from '../src/lib/chapterStudy';
import { store } from '../src/lib/store';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const chapter = SYLLABUS[0].chapters[0];
let root: Root | null = null;
let container: HTMLDivElement;

function renderOpenChapter(): HTMLTextAreaElement {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  act(() => root?.render(createElement(ChapterCardView, { chapter, color: 'var(--physics)' })));
  const chapterButton = Array.from(container.querySelectorAll('button')).find((button) =>
    button.textContent?.includes(chapter.name)
  );
  if (!chapterButton) throw new Error('Chapter expand button was not rendered');
  act(() => chapterButton.click());
  const memo = container.querySelector('textarea[aria-label]');
  if (!(memo instanceof HTMLTextAreaElement))
    throw new Error('Chapter memo textarea was not rendered');
  return memo;
}

function typeMemo(memo: HTMLTextAreaElement, value: string): void {
  act(() => {
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
    setter?.call(memo, value);
    memo.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

describe('chapter memo component synchronization', () => {
  beforeEach(() => {
    store.clear();
  });

  afterEach(() => {
    if (root) act(() => root?.unmount());
    vi.useRealTimers();
    root = null;
    container?.remove();
  });

  it('renders an external memo update when the user is not editing', () => {
    const memo = renderOpenChapter();

    act(() => {
      updateChapterStudy(chapter.id, { memo: 'Updated in another view' });
    });

    expect(memo.value).toBe('Updated in another view');
  });

  it('preserves active local typing when an external update arrives, then saves the local draft on blur', () => {
    const memo = renderOpenChapter();
    act(() => memo.focus());
    typeMemo(memo, 'My local draft');

    act(() => {
      updateChapterStudy(chapter.id, { memo: 'External change' });
    });

    expect(memo.value).toBe('My local draft');

    act(() => memo.blur());

    expect(readChapterStudyRecord(chapter.id).memo).toBe('My local draft');
    expect(container.textContent).toContain('Saved on this device.');
  });

  it('saves an unfinished memo when the chapter card unmounts', () => {
    const memo = renderOpenChapter();
    act(() => memo.focus());
    typeMemo(memo, 'Saved during unmount');

    act(() => root?.unmount());
    root = null;

    expect(readChapterStudyRecord(chapter.id).memo).toBe('Saved during unmount');
  });

  it('persists a dirty memo after the automatic debounce', async () => {
    vi.useFakeTimers();
    const memo = renderOpenChapter();
    act(() => memo.focus());
    typeMemo(memo, 'Debounced memo');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(readChapterStudyRecord(chapter.id).memo).toBe('Debounced memo');
    expect(container.textContent).toContain('Saved on this device.');
  });
});
