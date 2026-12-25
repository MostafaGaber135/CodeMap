// Export and import: the whole document as one file, and a merge that keeps the newer copy of each
// record. The same merge is what an account sync will need later.

import { sanitizeData } from "./parse";
import { DATA_VERSION, LIMITS, type AppData } from "./schema";

const FILE_APP = "codemap";

export function exportText(data: AppData, now: Date): string {
  const file = { app: FILE_APP, version: DATA_VERSION, exportedAt: now.toISOString(), data: { ...data, mockSession: null } };
  return JSON.stringify(file, null, 2);
}

export function exportFileName(now: Date): string {
  return `codemap-data-${now.toISOString().slice(0, 10)}.json`;
}

export type ImportResult = { ok: true; data: AppData } | { ok: false; reason: "too-big" | "invalid" };

export function parseImport(text: string): ImportResult {
  if (text.length > LIMITS.importBytes) return { ok: false, reason: "too-big" };
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, reason: "invalid" };
  }
  if (typeof file !== "object" || file === null || (file as { app?: unknown }).app !== FILE_APP) {
    return { ok: false, reason: "invalid" };
  }
  const version = (file as { version?: unknown }).version;
  if (typeof version !== "number" || version > DATA_VERSION) return { ok: false, reason: "invalid" };
  return { ok: true, data: sanitizeData((file as { data?: unknown }).data) };
}

/** A copy without a time never wins over one that has it. */
function isNewer(copy: { updatedAt?: string }, than: { updatedAt?: string } | undefined): boolean {
  if (!copy.updatedAt) return false;
  return !than?.updatedAt || Date.parse(copy.updatedAt) > Date.parse(than.updatedAt);
}

function mergeRecords<T extends { updatedAt: string }>(local: Record<string, T>, incoming: Record<string, T>): Record<string, T> {
  const merged = { ...local };
  for (const [key, record] of Object.entries(incoming)) {
    if (isNewer(record, local[key])) merged[key] = record;
  }
  return merged;
}

/** Merges `incoming` into `local`: per record the newer one wins. The local unfinished interview stays. */
export function mergeData(local: AppData, incoming: AppData): AppData {
  const mocks = new Map(local.mocks.map((m) => [m.id, m]));
  for (const m of incoming.mocks) if (!mocks.has(m.id)) mocks.set(m.id, m);
  return {
    version: DATA_VERSION,
    questions: mergeRecords(local.questions, incoming.questions),
    challenges: mergeRecords(local.challenges, incoming.challenges),
    notes: mergeRecords(local.notes, incoming.notes),
    mocks: [...mocks.values()].sort((a, b) => a.finishedAt.localeCompare(b.finishedAt)).slice(-LIMITS.mocks),
    mockSession: local.mockSession,
    prefs: isNewer(incoming.prefs, local.prefs) ? incoming.prefs : local.prefs,
  };
}
