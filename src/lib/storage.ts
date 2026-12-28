/**
 * Versioned, JSON-over-storage key helpers plus a small store
 * that reads/writes JSON and notifies subscribers.
 */

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  get length(): number;
}

export interface StoreEventTargetLike {
  dispatchEvent(event: Event): boolean;
  addEventListener(type: string, listener: (event: Event) => void, options?: boolean | AddEventListenerOptions): void;
  removeEventListener(type: string, listener: (event: Event) => void, options?: boolean | AddEventListenerOptions): void;
}

export type StoreListener = () => void;

/** Notified when a write cannot reach persistent storage (quota, private mode). */
export type StorageErrorListener = (message: string) => void;

const storageErrorListeners = new Set<StorageErrorListener>();

export function onStorageError(listener: StorageErrorListener): () => void {
  storageErrorListeners.add(listener);
  return () => {
    storageErrorListeners.delete(listener);
  };
}

function reportStorageError(message: string): void {
  for (const listener of storageErrorListeners) {
    try {
      listener(message);
    } catch {
      // a broken listener must not break saving
    }
  }
}

/** Prefix for every key the app is allowed to read, write or delete. */
export const STORAGE_PREFIX = "jee_tracker_";
/** Kept outside the legacy namespace so older app versions cannot erase study history during restore. */
export const STUDY_SESSIONS_STORAGE_KEY = "jee_study_sessions_v1";

/** True for keys inside the JEE Tracker namespace. Other apps' keys are never touched. */
export function isStorageKey(key: string): boolean {
  return typeof key === "string" && ((key.startsWith(STORAGE_PREFIX) && key.length > STORAGE_PREFIX.length) || key === STUDY_SESSIONS_STORAGE_KEY);
}

function assertStorageKey(key: string): void {
  if (!isStorageKey(key)) {
    throw new Error(`Refusing to access "${key}": it is outside the JEE Tracker storage namespace.`);
  }
}

/** A batched write/remove inside {@link Store.transaction}. */
export interface StoreTransaction {
  write<T>(key: string, value: T): void;
  remove(key: string): void;
}

export interface Store {
  read<T>(key: string): T | undefined;
  readFresh<T>(key: string): T | undefined;
  writeStrict<T>(key: string, value: T): void;
  write<T>(key: string, value: T): void;
  remove(key: string): void;
  clear(): void;
  keys(): string[];
  subscribe(listener: StoreListener): () => void;
  /**
   * Apply several writes/removals as one unit: one notification at the end,
   * and a rollback to the previous values if persistent storage rejects any
   * change. Throws when the change cannot be saved.
   */
  transaction(run: (tx: StoreTransaction) => void): void;
}

/** Storage key namespace: jee_tracker_<name>_v1 */
export function storageKey(name: string): string {
  return `${STORAGE_PREFIX}${name}_v1`;
}

const UPDATE_EVENT = "jee-tracker:update";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();

  getItem(key: string): string | null {
    return this.map.has(key) ? (this.map.get(key) as string) : null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  key(index: number): string | null {
    const keys = Array.from(this.map.keys());
    return index >= 0 && index < keys.length ? keys[index] : null;
  }

  get length(): number {
    return this.map.size;
  }
}

export function createMemoryStorage(): StorageLike {
  return new MemoryStorage();
}

function hasWindow(): Window | null {
  if (typeof window !== "undefined") return window;
  return null;
}

export function getDefaultStorage(): StorageLike {
  return hasWindow()?.localStorage ?? createMemoryStorage();
}

export function getDefaultEventTarget(): StoreEventTargetLike | null {
  return hasWindow();
}

const REMOVED = Symbol("removed");

export function createStore(
  storage: StorageLike = getDefaultStorage(),
  target: StoreEventTargetLike | null = null,
): Store {
  const eventTarget = target ?? (hasWindow() as StoreEventTargetLike | null);
  const cache = new Map<string, unknown>();
  const listeners = new Set<StoreListener>();

  // Each subscriber is called once per mutation: emit() walks the listener set
  // itself instead of registering one DOM event listener per subscriber (which
  // used to notify everyone N times when there were N subscribers).
  function emit(): void {
    if (listeners.size > 0) {
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch {
          // A broken listener must not stop the others from being notified.
        }
      }
    }
    if (!eventTarget) return;
    try {
      eventTarget.dispatchEvent(new Event(UPDATE_EVENT) as unknown as Event);
    } catch {
      // ignore (no target)
    }
  }

  // A different tab may have committed newer study history. Invalidate this
  // tab's snapshot and notify React subscribers when a namespaced key changes.
  eventTarget?.addEventListener("storage", (event) => {
    const storageEvent = event as StorageEvent;
    if (storageEvent.key === null) cache.clear();
    else if (isStorageKey(storageEvent.key)) cache.delete(storageEvent.key);
    else return;
    emit();
  });

  /**
   * Write a batch of changes. Persists to storage first; if any write fails,
   * every touched key is restored to its previous raw value and the cache is
   * rolled back before the error is thrown.
   */
  function applyChanges(changes: Map<string, unknown>): void {
    if (changes.size === 0) return;

    // Serialize everything up front so a serialization error cannot leave
    // storage half-written.
    const serialized = new Map<string, string | null>();
    for (const [key, value] of changes) {
      serialized.set(key, value === REMOVED ? null : JSON.stringify(value));
    }

    const previousRaw = new Map<string, string | null>();
    const previousCache = new Map<string, { had: boolean; value: unknown }>();
    for (const key of changes.keys()) {
      previousCache.set(key, { had: cache.has(key), value: cache.get(key) });
      // Reading the previous value is part of the transaction preflight. If it
      // fails, abort before the first write; treating an unreadable value as
      // null could delete valid user data during rollback.
      previousRaw.set(key, storage.getItem(key));
    }

    try {
      for (const [key, raw] of serialized) {
        if (raw === null) storage.removeItem(key);
        else storage.setItem(key, raw);
      }
    } catch (error) {
      // Roll back whatever already reached storage.
      for (const [key, raw] of previousRaw) {
        try {
          if (raw === null) storage.removeItem(key);
          else storage.setItem(key, raw);
        } catch {
          // Best effort: keep restoring the remaining keys.
        }
      }
      for (const [key, entry] of previousCache) {
        if (entry.had) cache.set(key, entry.value);
        else cache.delete(key);
      }
      throw error instanceof Error ? error : new Error("Couldn’t save to this device.");
    }

    for (const [key, value] of changes) {
      if (value === REMOVED) cache.delete(key);
      else cache.set(key, value);
    }
    emit();
  }

  const store: Store = {
    read<T>(key: string): T | undefined {
      if (!isStorageKey(key)) return undefined;
      if (cache.has(key)) {
        return cache.get(key) as T | undefined;
      }
      let raw: string | null = null;
      try {
        raw = storage.getItem(key);
      } catch {
        return undefined;
      }
      if (raw === null) return undefined;
      try {
        const value = JSON.parse(raw) as T;
        cache.set(key, value);
        return value;
      } catch {
        // Corrupt entry: treat as missing and remember that fact.
        cache.set(key, undefined);
        return undefined;
      }
    },

    readFresh<T>(key: string): T | undefined {
      assertStorageKey(key);
      const raw = storage.getItem(key);
      if (raw === null) { cache.delete(key); return undefined; }
      const value = JSON.parse(raw) as T;
      cache.set(key, value);
      return value;
    },

    writeStrict<T>(key: string, value: T): void {
      assertStorageKey(key);
      const serialized = JSON.stringify(value);
      if (serialized === undefined) throw new Error("This study session could not be serialized.");
      storage.setItem(key, serialized);
      cache.set(key, value);
      emit();
    },

    write<T>(key: string, value: T): void {
      assertStorageKey(key);
      try {
        storage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage full / unavailable: keep the in-memory value so the UI stays
        // consistent, but tell the app so the user is warned instead of
        // silently losing data on reload.
        reportStorageError("Couldn’t save to this device. Storage may be full.");
      }
      cache.set(key, value);
      emit();
    },

    remove(key: string): void {
      assertStorageKey(key);
      try {
        storage.removeItem(key);
      } catch {
        // ignore
      }
      cache.delete(key);
      emit();
    },

    clear(): void {
      const keys = store.keys();
      if (keys.length === 0) return;
      store.transaction((tx) => {
        for (const key of keys) tx.remove(key);
      });
    },

    keys(): string[] {
      const keys: string[] = [];
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        if (key !== null && isStorageKey(key)) keys.push(key);
      }
      return keys;
    },

    subscribe(listener: StoreListener): () => void {
      listeners.add(listener);
      let active = true;
      return () => {
        if (!active) return;
        active = false;
        listeners.delete(listener);
      };
    },

    transaction(run: (tx: StoreTransaction) => void): void {
      const changes = new Map<string, unknown>();
      const tx: StoreTransaction = {
        write<T>(key: string, value: T): void {
          assertStorageKey(key);
          changes.set(key, value);
        },
        remove(key: string): void {
          assertStorageKey(key);
          changes.set(key, REMOVED);
        },
      };
      run(tx);
      applyChanges(changes);
    },
  };

  return store;
}

let defaultStore: Store | null = null;

export function getDefaultStore(): Store {
  if (!defaultStore) {
    defaultStore = createStore(getDefaultStorage(), getDefaultEventTarget());
  }
  return defaultStore;
}
