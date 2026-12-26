import type { AccountUser } from "./backend";

// What this browser remembers about the account, beside the session itself.

export const RECORD_KEY = "codemap.account";

export interface AccountRecord {
  user: AccountUser;
  /** False after signing out with the data kept: the same person can then continue where they stopped. */
  signedIn: boolean;
  /** Whether this browser's data was joined with the account's before. */
  joined: boolean;
  /** The version of the account's copy that was last seen here; null when it had none. */
  version: number | null;
  /** Fingerprint of that copy. When the data here has the same one, everything is saved. */
  synced: string;
}

export function newRecord(user: AccountUser): AccountRecord {
  return { user, signedIn: true, joined: false, version: null, synced: "" };
}

export function readRecord(): AccountRecord | null {
  try {
    const record = JSON.parse(localStorage.getItem(RECORD_KEY) ?? "null") as AccountRecord | null;
    return typeof record?.user?.id === "string" ? record : null;
  } catch {
    return null;
  }
}

export function writeRecord(record: AccountRecord | null): void {
  try {
    if (record) localStorage.setItem(RECORD_KEY, JSON.stringify(record));
    else localStorage.removeItem(RECORD_KEY);
  } catch {
    // Without storage every visit starts again with a full comparison, which is slower but right.
  }
}
