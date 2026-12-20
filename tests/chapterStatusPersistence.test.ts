// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/store', async () => {
  const { createMemoryStorage, createStore } = await import('../src/lib/storage');
  const storage = createMemoryStorage();
  const originalSetItem = storage.setItem.bind(storage);
  let shouldFail = true;
  storage.setItem = (key, value) => {
    if (shouldFail) throw new Error('QuotaExceededError');
    originalSetItem(key, value);
  };
  return {
    store: createStore(storage, null),
    storage,
    setStorageFailure: (value: boolean) => {
      shouldFail = value;
    },
  };
});

import { SYLLABUS } from '../src/data/syllabus';
import { ChapterCardView } from '../src/components/syllabus/ChapterCard';
import { setChapterStudyStatus } from '../src/lib/chapterStudy';
import * as storeModule from '../src/lib/store';

const { store } = storeModule;
const { storage, setStorageFailure } = storeModule as typeof storeModule & {
  storage: { getItem(key: string): string | null };
  setStorageFailure: (value: boolean) => void;
};

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const chapter = SYLLABUS[0].chapters[0];
let root: Root | null = null;
let container: HTMLDivElement;

describe('chapter status persistence', () => {
  beforeEach(() => {
    setStorageFailure(true);
    store.clear();
  });

  afterEach(() => {
    if (root) act(() => root?.unmount());
    root = null;
    container?.remove();
  });

  it('returns false when a status update cannot be persisted', () => {
    expect(setChapterStudyStatus(chapter.id, 'theory', 'completed')).toBe(false);
  });

  it('shows a visible warning after a failed status write and clears it after retry succeeds', () => {
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);
    act(() => root?.render(createElement(ChapterCardView, { chapter, color: 'var(--physics)' })));

    const expandButton = Array.from(container.querySelectorAll('button')).find((button) =>
      button.textContent?.includes(chapter.name)
    );
    expect(expandButton).toBeDefined();
    act(() => expandButton?.click());

    const status = container.querySelector(
      `select[aria-label="${chapter.name} Theory status"]`
    );
    expect(status).toBeInstanceOf(HTMLSelectElement);

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
      setter?.call(status, 'in-progress');
      status?.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(container.querySelector('[role="alert"]')?.textContent).toContain(
      'could not be saved on this device'
    );
    expect(container.textContent).toContain('Retry saving statuses');
    expect((status as HTMLSelectElement).value).toBe('in-progress');

    act(() => {
      setStorageFailure(false);
      const retry = Array.from(container.querySelectorAll('button')).find((button) =>
        button.textContent?.includes('Retry saving statuses')
      );
      retry?.click();
    });

    expect(container.querySelector('[role="alert"]')).toBeNull();
    expect((status as HTMLSelectElement).value).toBe('in-progress');
    const persisted = JSON.parse(storage.getItem('jee_tracker_chapter_study_v1') ?? '{}');
    expect(persisted[chapter.id].theory).toBe('in-progress');
  });
});
