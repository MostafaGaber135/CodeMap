import { createClient } from "@supabase/supabase-js";

// The one Supabase client for the whole app, used on the server and in the browser.
// The URL and the public anon key come only from the environment
// (.env.local locally, Project Settings > Environment Variables on Vercel).
// NEXT_PUBLIC_ values are inlined at build time, so they must be set before `next build`.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Set them in .env.local or in the Vercel project settings."
  );
}

// The app only reads public data and has no sign-in, so no auth session is kept.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
