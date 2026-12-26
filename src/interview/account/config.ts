export interface AccountConfig {
  url: string;
  key: string;
}

function readConfig(): AccountConfig | null {
  // Next.js writes these two into the page while building, so each needs its full name here.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key || !URL.canParse(url)) return null;
  return { url, key };
}

/** Null when the site was built without the two variables: then it has no accounts at all. */
export const accountConfig = readConfig();
