# Setting up Google sign-in

The site works without any of this. Until the two variables in step 3 are set, no account button is shown.

`<project>` below is the reference of your Supabase project: the first part of its Project URL.

## 1. Google Cloud: a client for the site

1. Open [console.cloud.google.com/auth](https://console.cloud.google.com/auth) and choose or create a project. If it asks to get started: app name `CodeMap`, your support email, audience **External**, your contact email.
2. **Audience**: press **Publish app**, so the status is "In production". In "Testing", only people you list can sign in, and only for 7 days at a time.
3. **Data Access**: add only `openid`, `userinfo.email` and `userinfo.profile`. Google does not require a review for these three.
4. **Clients** → **Create client** → **Web application**.
   - Authorized JavaScript origins: `https://code-map-psi.vercel.app` and `https://code-map-git-feat-interview-prototype-mostafagaber135s-projects.vercel.app`
   - Authorized redirect URIs: `https://<project>.supabase.co/auth/v1/callback`
5. Copy the **Client ID** and **Client secret**. The secret goes into Supabase only, never into Vercel or this repository.

Google shows the address `<project>.supabase.co` on its sign-in page until you verify the brand under **Branding**. Sign-in works without that.

## 2. Supabase: provider, addresses and database

1. **Authentication → Sign In / Providers → Google**: turn it on, paste the Client ID and Client secret, save. The callback URL shown there must be the one from step 1.
2. **Authentication → URL Configuration**:
   - Site URL: `https://code-map-psi.vercel.app`
   - Redirect URLs: `https://code-map-psi.vercel.app/**` and `https://code-map-git-feat-interview-prototype-mostafagaber135s-projects.vercel.app/**`
   - Do not use an address with `*` in the site's name: someone else's project could match it.
3. **SQL Editor → New query**: paste all of [`supabase/migrations/20261226120000_learner_data.sql`](../supabase/migrations/20261226120000_learner_data.sql) and press **Run**. It only adds the table `learner_data`, its rules, and the function that deletes an account. Running it twice does no harm.
4. **Settings → API Keys**: copy the **publishable** key (`sb_publishable_…`). An older `anon` key works too, but Supabase is phasing that kind out. Never use a secret or `service_role` key.

## 3. Vercel: two variables, then a new deployment

**Settings → Environment Variables**, for Production and Preview:

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<project>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the publishable key |

They are written into the pages while building, so they take effect with the next deployment only. Both are public by design. The rules in the database protect the data, not the key.

To switch accounts off, remove both variables and deploy again. Learners keep what is in their browser.

## When Supabase pauses the project

A free project is [paused after about 7 days with little activity](https://supabase.com/docs/guides/platform/free-project-pausing). Supabase sends an email first. While it is paused, the site keeps working from the browser's copy, and saves to the account by itself once the project is back. To bring it back, open the project in Supabase and press **Resume project**. This is possible for up to a year. Only a paid plan is never paused.

A scheduled request that only keeps a free project awake is not set up here on purpose: it is one more thing that can break, and nothing is lost while the project sleeps.

## Try it on your computer

You need Docker. This never touches a hosted project.

```bash
npx supabase start -x realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor
npm run test:account
npx supabase stop --no-backup
```

A small stand-in plays Google; everything else in those tests is real. The tests build the site for the local Supabase, so run `npm run build` again afterwards.
