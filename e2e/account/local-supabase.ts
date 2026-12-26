import { execSync } from "node:child_process";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// The Supabase on this computer, started with `npx supabase start`.

interface Keys {
  url: string;
  publishable: string;
  /** The older kind of public key. It works the same way. */
  anon: string;
  /** Full rights. Only for looking at the result; the site never has it. */
  secret: string;
}

function readKeys(): Keys {
  const status = JSON.parse(execSync("npx --yes supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  const keys = { url: status.API_URL, publishable: status.PUBLISHABLE_KEY, anon: status.ANON_KEY, secret: status.SERVICE_ROLE_KEY };
  // These tests make and delete accounts. They must never run against a real project.
  if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(keys.url)) throw new Error("Not a local Supabase");
  return keys;
}

let keys: Keys | undefined;
export const local = (): Keys => (keys ??= readKeys());

const options = { auth: { persistSession: false, autoRefreshToken: false } };
export const connect = (key: string): SupabaseClient => createClient(local().url, key, options);
export const admin = () => connect(local().secret);

let count = 0;
export const newEmail = (name: string) => `${name}-${Date.now().toString(36)}-${process.pid}-${count++}@example.com`;

/** A person who is signed in without a browser. */
export async function person(name: string, key = local().publishable) {
  const client = connect(key);
  const { data, error } = await client.auth.signUp({ email: newEmail(name), password: "only-for-tests-1" });
  if (error) throw error;
  return { client, id: data.user!.id };
}

export async function findUser(email: string) {
  const { data, error } = await admin().auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;
  return data.users.find((user) => user.email === email);
}
