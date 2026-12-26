import { joinData, mergeData, stableJson } from "../storage/merge";
import { sanitizeData } from "../storage/parse";
import { DATA_VERSION, type AppData } from "../storage/schema";
import { AccountError, type AccountBackend } from "./backend";
import type { AccountRecord } from "./record";

// One round of syncing. The browser's copy is the working copy; the account follows it. Both sides
// are always joined, never replaced, so a round that stops halfway can simply run again.

const ROUNDS = 5;

type SyncedData = Pick<AppData, "version" | "questions" | "challenges" | "notes" | "mocks">;

/** What the account keeps: not the theme, which belongs to a device, nor an interview that is still running. */
export function syncedPart({ version, questions, challenges, notes, mocks }: AppData): SyncedData {
  return { version, questions, challenges, notes, mocks };
}

/** A short text that differs when the data differs (cyrb53, 53 bits). */
export function fingerprint(data: AppData): string {
  const text = stableJson(syncedPart(data));
  let a = 0xdeadbeef;
  let b = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

export interface SyncDevice {
  backend: AccountBackend;
  read(): AppData;
  update(change: (data: AppData) => AppData): void;
  readRecord(): AccountRecord | null;
  writeRecord(record: AccountRecord): void;
}

/** Thrown when the learner signed out, perhaps in another tab, while a request was on its way. */
export class SyncStopped extends Error {}

export async function syncOnce({ backend, read, update, readRecord, writeRecord }: SyncDevice): Promise<void> {
  const userId = readRecord()?.user.id;
  /** Read again after every wait: nothing may be written for a person who has left. */
  function currentRecord(): AccountRecord {
    const record = readRecord();
    if (!record?.signedIn || record.user.id !== userId) throw new SyncStopped();
    return record;
  }

  for (let round = 0; round < ROUNDS; round++) {
    const version = await backend.loadVersion();
    if (version !== null && version !== currentRecord().version) {
      const copy = await backend.load();
      if (!copy) continue;
      if (Number((copy.data as { version?: unknown } | null)?.version) > DATA_VERSION) throw new AccountError("newer-site");
      const account = sanitizeData(copy.data);
      const record = currentRecord();
      update((here) => (record.joined ? mergeData : joinData)(here, account));
      writeRecord({ ...record, joined: true, version: copy.version, synced: fingerprint(account) });
    }

    const data = read();
    const mark = fingerprint(data);
    const record = currentRecord();
    if (version !== null && mark === record.synced) return;
    const saved = await backend.save(syncedPart(data), version === null ? null : record.version);
    if (saved !== null) {
      writeRecord({ ...currentRecord(), joined: true, version: saved, synced: mark });
      return;
    }
    // Another device saved in between: read its copy, join and try again.
  }
  throw new AccountError("unreachable");
}
