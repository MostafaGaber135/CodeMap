"use client";

import { useSyncExternalStore } from "react";
import { changedItems, mergeData, stableJson } from "./merge";
import { migrateV1, parseData } from "./parse";
import { DATA_KEY, emptyData, LEGACY_PROGRESS_KEY, LEGACY_THEME_KEY, type AppData } from "./schema";

// The one storage layer. Pages read with useData() and change data with update(); nothing else
// touches localStorage. If the browser refuses to save (storage full, disabled, private mode),
// the data stays in memory for this visit and `status` becomes "unavailable" so the page can say so.

/** How long another tab may need to notice what this one saved. */
const OTHER_TAB_DELAY_MS = 3_000;

export type StorageStatus = "ok" | "unavailable";

const SERVER_SNAPSHOT = emptyData();
let current: AppData | null = null;
/** The saved text that `current` was read from or saved as. */
let currentText: string | null = null;
/** What this tab changed in the last moments, in case another tab saves over it. */
let recent: { items: AppData; until: number } | null = null;
let status: StorageStatus = "ok";
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function readItem(key: string): string | null {
  try {
    return storage()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function load(): AppData {
  const s = storage();
  if (!s) {
    if (typeof window !== "undefined") status = "unavailable";
    return emptyData();
  }
  const raw = readItem(DATA_KEY);
  currentText = raw;
  if (raw !== null) return parseData(raw);
  // First visit since the prototype: move version 1 progress and the theme into the new document.
  const legacy = readItem(LEGACY_PROGRESS_KEY);
  const theme = readItem(LEGACY_THEME_KEY);
  if (legacy === null && theme === null) return emptyData();
  const migrated = migrateV1(legacy, theme);
  if (persist(migrated)) {
    try {
      s.removeItem(LEGACY_PROGRESS_KEY);
      s.removeItem(LEGACY_THEME_KEY);
    } catch {
      // Keep the old keys if they cannot be removed; the new key wins from now on.
    }
  }
  return migrated;
}

function persist(data: AppData): boolean {
  try {
    const s = storage();
    if (!s) throw new Error("no storage");
    const text = JSON.stringify(data);
    s.setItem(DATA_KEY, text);
    currentText = text;
    status = "ok";
    return true;
  } catch {
    status = "unavailable";
    return false;
  }
}

function read(): AppData {
  if (!current) current = load();
  return current;
}

function emit() {
  listeners.forEach((l) => l());
}

/** Applies a change and saves it. Returns false when it could only be kept in memory. */
export function update(change: (data: AppData) => AppData): boolean {
  // Another tab may have saved a moment ago, before its event reached this one. Not when saving
  // fails: then the newest copy is the one in memory.
  if (status === "ok" && readItem(DATA_KEY) !== currentText) current = null;
  const before = read();
  const next = change(before);
  const items = changedItems(before, next);
  recent = { items: recent && Date.now() < recent.until ? mergeData(items, recent.items) : items, until: Date.now() + OTHER_TAB_DELAY_MS };
  current = next;
  const saved = persist(next);
  emit();
  return saved;
}

function onStorage(event: StorageEvent) {
  if (event.key !== DATA_KEY && event.key !== null) return;
  current = null; // Another tab changed it: read again.
  bringBackRecent();
  emit();
}

/**
 * Two tabs that save at the same moment each write the whole document, and the later one may not
 * have seen the earlier one's change (Safari needs a while to pass it on). The earlier one adds its
 * change again.
 */
function bringBackRecent() {
  if (!recent || Date.now() >= recent.until) return;
  const saved = read();
  const complete = mergeData(saved, recent.items);
  if (stableJson(complete) === stableJson(saved)) return;
  current = complete;
  persist(complete);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1 && typeof window !== "undefined") window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") window.removeEventListener("storage", onStorage);
  };
}

/** Replaces everything. Unlike after update(), nothing that was here a moment ago can come back. */
export function replaceData(change: (data: AppData) => AppData): boolean {
  const saved = update(change);
  recent = null;
  return saved;
}

export const dataStore = {
  subscribe,
  getSnapshot: read,
  getServerSnapshot: () => SERVER_SNAPSHOT,
  getStatus: () => status,
  /** Tests only: forget the cached copy so the next read comes from storage. */
  _resetForTests() {
    current = null;
    currentText = null;
    recent = null;
    status = "ok";
  },
};

/** All saved data. On the server and during hydration this is empty data. */
export function useData(): AppData {
  return useSyncExternalStore(subscribe, read, dataStore.getServerSnapshot);
}

export function useStorageStatus(): StorageStatus {
  return useSyncExternalStore(
    subscribe,
    () => {
      read();
      return status;
    },
    () => "ok"
  );
}

const noop = () => () => {};

/** True after hydration. Saved data only exists in the browser, so server HTML shows defaults. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
}
