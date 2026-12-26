import { getChallenge } from "../content";
import { DATA_VERSION, emptyData, LIMITS, type AppData, type ChallengeRecord, type MockRecord, type NoteRecord } from "./schema";

// Joins two copies of the saved data, for an imported file and for the account. Each item is
// decided by its own time of change. The result is the same whichever copy comes first, so two
// devices that see each other's data always end with the same data.

/** JSON with sorted keys: equal data gives equal text, whatever order the keys were saved in. */
export function stableJson(value: unknown): string {
  return JSON.stringify(value, (_, v) =>
    typeof v === "object" && v !== null && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v
  );
}

/** A copy without a time never wins over one that has it. For equal times any fixed rule will do. */
function newer<T extends { updatedAt?: string }>(a: T, b: T): T {
  const difference = (Date.parse(a.updatedAt ?? "") || 0) - (Date.parse(b.updatedAt ?? "") || 0);
  if (difference !== 0) return difference > 0 ? a : b;
  return stableJson(a) >= stableJson(b) ? a : b;
}

function mergeRecords<T>(a: Record<string, T>, b: Record<string, T>, pick: (a: T, b: T, key: string) => T): Record<string, T> {
  const merged = { ...a };
  for (const [key, record] of Object.entries(b)) merged[key] = key in a ? pick(a[key], record, key) : record;
  return merged;
}

/** The newer code, but a solved challenge stays solved whichever copy is newer. */
function mergeChallenge(a: ChallengeRecord, b: ChallengeRecord): ChallengeRecord {
  const winner = newer(a, b);
  const code = winner.code ?? a.code ?? b.code;
  return { ...winner, passed: a.passed || b.passed, ...(code === undefined ? {} : { code }) };
}

function mergeMocks(a: MockRecord[], b: MockRecord[]): MockRecord[] {
  const byId = new Map(a.map((mock) => [mock.id, mock]));
  for (const mock of b) {
    const other = byId.get(mock.id);
    if (!other || stableJson(mock) > stableJson(other)) byId.set(mock.id, mock);
  }
  return [...byId.values()].sort((x, y) => x.finishedAt.localeCompare(y.finishedAt) || (x.id < y.id ? -1 : 1)).slice(-LIMITS.mocks);
}

function changedRecords<T>(before: Record<string, T>, after: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(after).filter(([key, record]) => record !== before[key]));
}

/** Only the items that are new or different in `after`. */
export function changedItems(before: AppData, after: AppData): AppData {
  return {
    ...emptyData(),
    questions: changedRecords(before.questions, after.questions),
    challenges: changedRecords(before.challenges, after.challenges),
    notes: changedRecords(before.notes, after.notes),
    mocks: after.mocks.filter((mock) => !before.mocks.includes(mock)),
  };
}

/** Per item the newer one wins. The local unfinished interview stays. */
export function mergeData(local: AppData, incoming: AppData): AppData {
  return {
    version: DATA_VERSION,
    questions: mergeRecords(local.questions, incoming.questions, newer),
    challenges: mergeRecords(local.challenges, incoming.challenges, mergeChallenge),
    notes: mergeRecords(local.notes, incoming.notes, newer),
    mocks: mergeMocks(local.mocks, incoming.mocks),
    mockSession: local.mockSession,
    // A theme without a time never replaces the one chosen here.
    prefs: incoming.prefs.updatedAt ? newer(local.prefs, incoming.prefs) : local.prefs,
  };
}

const justAfter = (time: string) => new Date(Date.parse(time) + 1).toISOString();

/** Both texts, the newer first, unless one already holds the other. */
function keepBoth(first: string, second: string, separator: string, limit: number): string | null {
  if (!second.trim() || first.includes(second.trim())) return null;
  if (second.includes(first.trim())) return second;
  return (first + separator + second).slice(0, limit);
}

/** Two notes on one item were written by one person who did not know of the other: keep both. */
function joinNote(a: NoteRecord, b: NoteRecord): NoteRecord {
  const first = newer(a, b);
  const second = first === a ? b : a;
  // A note cleared later than the other was written stays cleared.
  if (!first.text.trim()) return first;
  const text = keepBoth(first.text, second.text, "\n\n———\n\n", LIMITS.joinedNoteLength);
  return text === null ? first : { text, updatedAt: justAfter(first.updatedAt) };
}

function joinChallenge(a: ChallengeRecord, b: ChallengeRecord, id: string): ChallengeRecord {
  const merged = mergeChallenge(a, b);
  const starter = getChallenge(id)?.starter;
  const untouched = (code: string | undefined) => !code?.trim() || code === starter;
  if (untouched(a.code)) return b.code ? { ...merged, code: b.code } : merged;
  if (untouched(b.code)) return { ...merged, code: a.code };
  const first = merged.code!;
  const second = first === a.code ? b.code! : a.code!;
  if (first.includes(second.trim())) return merged;
  // As a comment, so the code still runs.
  const other = second.replace(/^/gm, "// ");
  const code = `${first}\n\n// ——— Your code from the other device ———\n${other}`;
  return first.includes(other) || code.length > LIMITS.codeLength ? merged : { ...merged, code, updatedAt: justAfter(merged.updatedAt) };
}

/**
 * The first time a browser and an account meet. Neither copy was made knowing the other, so
 * different notes and code are both kept instead of only the newer.
 */
export function joinData(local: AppData, account: AppData): AppData {
  return {
    ...mergeData(local, account),
    challenges: mergeRecords(local.challenges, account.challenges, joinChallenge),
    notes: mergeRecords(local.notes, account.notes, joinNote),
  };
}
