// Export and import: the whole document as one file. merge.ts joins an imported file with what is
// already here.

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
