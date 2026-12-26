import { createClient, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { AccountError, type AccountBackend } from "./backend";
import type { AccountConfig } from "./config";
import { removeSession, SESSION_KEY } from "./session-key";

// The only file that knows Supabase. It is loaded when a learner signs in or is signed in, so
// everyone else never downloads it. The table and its rules are in supabase/migrations.

const TABLE = "learner_data";
const TIMEOUT_MS = 15_000;
/** Too many requests, a paused project (540), or a server in trouble. None of them says anything about the session. */
const isPassing = (status: number) => status === 402 || status === 408 || status === 429 || status >= 500;

/** Turns a passing problem into a network error: otherwise the auth client would throw the session away. */
async function patientFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
  if (isPassing(response.status)) throw new TypeError(`The account service answered ${response.status}`);
  return response;
}

/** Postgres error codes, https://www.postgresql.org/docs/current/errcodes-appendix.html */
const PG = { foreignKey: "23503", unique: "23505", check: "23514" };

function toAccountError(code: string): AccountError {
  if (code === PG.check) return new AccountError("too-big");
  // The person of this session is no longer there.
  if (code === PG.foreignKey) return new AccountError("signed-out");
  return new AccountError("unreachable");
}

export function createSupabaseBackend({ url, key }: AccountConfig): AccountBackend {
  const client = createClient(url, key, {
    auth: { flowType: "pkce", storageKey: SESSION_KEY, detectSessionInUrl: false },
    global: { fetch: patientFetch },
  });

  /** Without this, a request after the session ended would go out as an unknown visitor. */
  async function requireUserId(): Promise<string> {
    const { data, error } = await client.auth.getSession();
    if (data.session) return data.session.user.id;
    throw new AccountError(error && isAuthRetryableFetchError(error) ? "unreachable" : "signed-out");
  }

  async function checkGoogleIsReady(): Promise<void> {
    const response = await patientFetch(`${url}/auth/v1/settings`, { headers: { apikey: key } }).catch(() => null);
    const settings = response?.ok ? await response.json().catch(() => null) : null;
    if (settings?.external?.google !== true) throw new AccountError("unreachable");
  }

  return {
    async startSignIn(returnTo) {
      // Otherwise the learner would leave the site for an error page.
      await checkGoogleIsReady();
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: returnTo, queryParams: { prompt: "select_account" } },
      });
      if (error) throw new AccountError("sign-in-failed");
    },

    async finishSignIn(code) {
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      if (error || !data.user) throw new AccountError(error && isAuthRetryableFetchError(error) ? "unreachable" : "sign-in-failed");
      return { id: data.user.id, email: data.user.email ?? "" };
    },

    async loadVersion() {
      const userId = await requireUserId();
      const { data, error } = await client.from(TABLE).select("version").eq("user_id", userId).maybeSingle();
      if (error) throw toAccountError(error.code);
      return data?.version ?? null;
    },

    async load() {
      const userId = await requireUserId();
      const { data, error } = await client.from(TABLE).select("version, data").eq("user_id", userId).maybeSingle();
      if (error) throw toAccountError(error.code);
      return data;
    },

    async save(data, replaces) {
      const userId = await requireUserId();
      const { data: saved, error } =
        replaces === null
          ? await client.from(TABLE).insert({ data }).select("version").single()
          : await client.from(TABLE).update({ data }).eq("user_id", userId).eq("version", replaces).select("version").maybeSingle();
      if (error?.code === PG.unique) return null;
      if (error) throw toAccountError(error.code);
      return saved?.version ?? null;
    },

    async signOut() {
      // "local": other devices stay signed in. Offline this fails, and the session is removed here anyway.
      await client.auth.signOut({ scope: "local" }).catch(() => undefined);
      removeSession();
    },

    async deleteAccount() {
      await requireUserId();
      const { error } = await client.rpc("delete_my_account");
      if (error) throw toAccountError(error.code);
      removeSession();
    },
  };
}
