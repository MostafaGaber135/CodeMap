"use client";

import { useSyncExternalStore } from "react";
import { removeLearnerData } from "../storage/actions";
import { dataStore, update } from "../storage/store";
import { cleanAddress, readArrival, returnAddress, type Arrival } from "./arrival";
import { AccountError, type AccountBackend, type AccountProblem, type AccountUser } from "./backend";
import { accountConfig } from "./config";
import { newRecord, readRecord, RECORD_KEY, writeRecord } from "./record";
import { hasSession, hasStartedSignIn, removeSession } from "./session-key";
import { fingerprint, syncOnce, SyncStopped, type SyncDevice } from "./sync";

// The account as the interface sees it: who is signed in, whether everything is saved, and the
// three things a learner can do. Syncing runs behind it. No page waits for any of this.

export type SyncStatus = "saved" | "saving" | "offline" | "too-big" | "newer-site";
export type Notice = "signed-in" | "sign-in-cancelled" | "sign-in-failed" | "unreachable" | "signed-out" | "delete-failed" | "deleted";

export interface AccountState {
  user: AccountUser | null;
  sync: SyncStatus;
  /** What is being done right now, so its button can wait. */
  busy: "signing-in" | "deleting" | null;
  /** What the learner should know about the last thing they did. */
  notice: Notice | null;
}

const SAVE_DELAY_MS = 2_000;
/** Between two looks at the account when the learner comes back to the page. */
const LOOK_AGAIN_MS = 10_000;
const RETRY_DELAYS_MS = [5_000, 15_000, 60_000, 300_000];
const LOCK = "codemap.sync";

const SIGNED_OUT: AccountState = { user: null, sync: "saving", busy: null, notice: null };

let state = SIGNED_OUT;
const listeners = new Set<() => void>();

function setState(change: Partial<AccountState>): void {
  if (Object.entries(change).every(([key, value]) => state[key as keyof AccountState] === value)) return;
  state = { ...state, ...change };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const hasAccounts = accountConfig !== null;

export function useAccount(): AccountState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SIGNED_OUT
  );
}

/** Read before the page starts: the search page rewrites its own address. */
const arrival: Arrival = typeof window === "undefined" ? { code: null, error: null } : readArrival(window.location.href);

let loading: Promise<AccountBackend> | null = null;

/** The account service's code is only downloaded when it is needed. */
function getBackend(): Promise<AccountBackend> {
  loading ??= import("./supabase-backend")
    .then(({ createSupabaseBackend }) => createSupabaseBackend(accountConfig!))
    .catch(() => {
      loading = null;
      throw new AccountError("unreachable");
    });
  return loading;
}

const problemOf = (error: unknown): AccountProblem => (error instanceof AccountError ? error.problem : "unreachable");

// ---------------------------------------------------------------------------------- syncing

let timer: ReturnType<typeof setTimeout> | undefined;
let running = false;
let failures = 0;
let lastRun = 0;

/** False while something here is not in the account yet. */
export function everythingIsSaved(): boolean {
  return readRecord()?.synced === fingerprint(dataStore.getSnapshot());
}

function schedule(delay: number): void {
  clearTimeout(timer);
  timer = setTimeout(sync, delay);
}

/** One tab at a time, where the browser can arrange that. Without it the version check is enough. */
async function withLock(work: () => Promise<void>): Promise<void> {
  await (navigator.locks ? navigator.locks.request(LOCK, work) : work());
}

async function sync(): Promise<void> {
  clearTimeout(timer);
  timer = undefined;
  if (running || !state.user) return;
  running = true;
  lastRun = Date.now();
  try {
    const backend = await getBackend();
    const device: SyncDevice = { backend, read: dataStore.getSnapshot, update, readRecord, writeRecord };
    await withLock(() => syncOnce(device));
    failures = 0;
    if (everythingIsSaved()) setState({ sync: "saved" });
    else schedule(SAVE_DELAY_MS);
  } catch (error) {
    // After signing out or deleting the account, a request that was still on its way does not matter.
    if (state.user && !(error instanceof SyncStopped)) handleProblem(problemOf(error));
  } finally {
    running = false;
  }
}

function handleProblem(problem: AccountProblem): void {
  if (problem === "signed-out") {
    leave();
    removeSession();
    setState({ notice: "signed-out" });
  } else if (problem === "too-big" || problem === "newer-site") {
    setState({ sync: problem });
  } else {
    setState({ sync: "offline" });
    schedule(RETRY_DELAYS_MS[Math.min(failures++, RETRY_DELAYS_MS.length - 1)]);
  }
}

function onDataChange(): void {
  if (!state.user || everythingIsSaved()) return;
  if (state.sync === "saved") setState({ sync: navigator.onLine ? "saving" : "offline" });
  // While a round runs or is planned, it takes this change along or plans the next one.
  if (!running && timer === undefined) schedule(SAVE_DELAY_MS);
}

function onReturn(): void {
  if (document.visibilityState === "hidden") {
    // Phones may stop a page in the background, so what is waiting goes out now.
    if (state.user && timer !== undefined && !everythingIsSaved()) void sync();
  } else if (Date.now() - lastRun > LOOK_AGAIN_MS) void sync();
}

// ----------------------------------------------------------------------- signing in and out

function enter(user: AccountUser, notice: Notice | null = null): void {
  setState({ user, sync: "saving", busy: null, notice });
  failures = 0;
  void sync();
}

/** Forgets who was signed in, but not where syncing stopped: the same person may come back. */
function leave(): void {
  clearTimeout(timer);
  timer = undefined;
  const record = readRecord();
  if (record) writeRecord({ ...record, signedIn: false, user: { id: record.user.id, email: "" } });
  setState({ user: null, busy: null });
}

export async function signIn(): Promise<void> {
  setState({ busy: "signing-in", notice: null });
  try {
    await (await getBackend()).startSignIn(returnAddress(window.location.href));
  } catch (error) {
    setState({ busy: null, notice: problemOf(error) === "sign-in-failed" ? "sign-in-failed" : "unreachable" });
  }
}

export async function signOut(removeData: boolean): Promise<void> {
  leave();
  if (removeData) {
    writeRecord(null);
    removeLearnerData();
  }
  setState({ notice: null });
  try {
    await (await getBackend()).signOut();
  } catch {
    removeSession();
  }
}

/** Deletes the account and everything in it, then the copy in this browser. All or nothing. */
export async function deleteAccount(): Promise<void> {
  setState({ busy: "deleting", notice: null });
  try {
    await (await getBackend()).deleteAccount();
  } catch (error) {
    if (problemOf(error) === "signed-out") handleProblem("signed-out");
    setState({ busy: null, notice: "delete-failed" });
    return;
  }
  leave();
  writeRecord(null);
  removeLearnerData();
  setState({ notice: "deleted" });
}

export function dismissNotice(): void {
  setState({ notice: null });
}

async function finishSignIn(code: string): Promise<void> {
  setState({ busy: "signing-in" });
  try {
    const user = await (await getBackend()).finishSignIn(code);
    const known = readRecord();
    writeRecord(known?.user.id === user.id ? { ...known, user, signedIn: true } : newRecord(user));
    enter(user, "signed-in");
  } catch (error) {
    setState({ busy: null, notice: problemOf(error) === "unreachable" ? "unreachable" : "sign-in-failed" });
  }
}

/** Follows the session as this browser keeps it, also when another tab changes it. */
function readSession(): void {
  const record = readRecord();
  const user = record?.signedIn ? record.user : null;
  if (user?.id === state.user?.id) return;
  if (user && hasSession()) enter(user);
  else if (!user) {
    clearTimeout(timer);
    timer = undefined;
    setState({ user: null, busy: null, notice: null });
  }
}

let started = false;

/** Called once by the page after it has loaded. Does nothing when the site has no accounts. */
export function startAccount(): void {
  if (!accountConfig || started) return;
  started = true;
  dataStore.subscribe(onDataChange);
  document.addEventListener("visibilitychange", onReturn);
  window.addEventListener("online", () => void sync());
  window.addEventListener("offline", () => state.user && !everythingIsSaved() && setState({ sync: "offline" }));
  window.addEventListener("storage", (event) => event.key === RECORD_KEY && readSession());
  // "Back" from Google shows this page as it was left, with a button that still waits.
  window.addEventListener("pageshow", (event) => event.persisted && state.busy === "signing-in" && setState({ busy: null }));

  // Only an answer to a sign-in that this browser started is used.
  const answered = hasStartedSignIn() && (arrival.code !== null || arrival.error !== null);
  if (arrival.code !== null || arrival.error !== null) window.history.replaceState(null, "", cleanAddress(window.location.href));
  if (answered && arrival.code) {
    void finishSignIn(arrival.code);
    return;
  }

  const record = readRecord();
  if (record?.signedIn && !hasSession()) {
    leave();
    setState({ notice: "signed-out" });
  } else if (!record?.signedIn && hasSession()) removeSession();
  readSession();
  if (answered) setState({ notice: arrival.error === "access_denied" ? "sign-in-cancelled" : "sign-in-failed" });
}
