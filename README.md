# CodeMap

Practice for JavaScript and React interviews, in Arabic and English. It is free, and an account is optional.

**Live site: [code-map-psi.vercel.app](https://code-map-psi.vercel.app/)**

![The topic map: seven JavaScript stations on one line, and five React stations on a line that branches off at Scope and closures](docs/screenshots/map.png)

## What you can do

- **Follow the map.** Every station is a topic. The React line starts at closures, because hooks depend on them.
- **Answer 60 interview questions**: 36 JavaScript and 24 React, junior and mid level. Read the code, answer out loud, then open the answer. It shows what the code prints, what to say in the interview, a deeper explanation and a common mistake.
- **Solve 15 JavaScript challenges**, such as `debounce`, `groupBy` and a simple event emitter. Write the function on the page and run its tests.
- **Review what you missed.** A missed question comes back after 1 day, then 3, then 7.
- **Try a mock interview** with a clock, and keep private notes next to any question.
- **Continue on another device**, if you want to: sign in with Google and your progress follows you. Everything works without it.

| A question with its answer open | A challenge with a test that fails |
| --- | --- |
| ![A question about var and let in a loop, with its output, the answer to say in the interview, and the learner's note](docs/screenshots/question.png) | ![The typeOf challenge: the task, the code editor, and test results with the expected and the actual value](docs/screenshots/challenge.png) |

<p align="center">
  <img src="docs/screenshots/phone-map.png" width="240" alt="The topic map on a phone, in Arabic, dark theme">
  <img src="docs/screenshots/phone-question.png" width="240" alt="A question on a phone, in Arabic, with its answer open">
  <img src="docs/screenshots/phone-review.png" width="240" alt="Today's review on a phone, in Arabic">
</p>

## Main technical decisions

- **The browser's copy comes first.** The pages are static files. Progress, notes and code live in one versioned document in the browser's `localStorage`, and every page reads and writes only that. It can be exported to a file and imported in another browser.
- **An account is a second copy, behind the first.** After signing in, the document is synced to one row in Supabase. Items are joined one by one by their time of change, so two devices or tabs do not erase each other's work, and a cleared note stays cleared. Offline, or with Supabase down, the site works as before and saves later. The database lets each learner reach only their own row, and learner code cannot reach the session. Pages do not know about Supabase: one file does ([supabase-backend.ts](src/interview/account/supabase-backend.ts)), and it is only downloaded when someone signs in.
- **Content is typed data, and it is tested.** Questions and challenges are TypeScript files with both languages side by side, and the build stops when a text is missing. `npm test` runs every code sample and compares what it really prints with the output on the page. The solution of each challenge must pass its tests, and common wrong answers must fail them.
- **Learner code cannot reach the site.** Each run gets a new sandboxed iframe with no access to the site's data, a content security policy that blocks the network, and a Web Worker. It is removed after 2 seconds, so an endless loop does not freeze the page. [sandbox.ts](src/interview/runner/sandbox.ts) explains each layer.
- **The map is computed, not drawn by hand.** It is built from the list of stations: one long line on wide screens, columns on phones, mirrored for Arabic. Tests check that no two labels overlap.
- **One layout for both directions.** `/ar` and `/en` share every component, and spacing uses logical CSS properties, so right to left is not a second design. `/` opens in the visitor's language, Arabic by default ([proxy.ts](src/proxy.ts)).
- **Screen sizes are measured, not guessed.** A separate test run opens every page and state at more than 80 window sizes, in the engines of Chrome, Safari and Firefox.

Built with [Next.js 16](https://nextjs.org/) (App Router), [React 19](https://react.dev/), TypeScript, [Tailwind CSS 4](https://tailwindcss.com/), [next-intl](https://next-intl.dev/) and [CodeMirror 6](https://codemirror.net/). Tested with [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/). Accounts use [Supabase](https://supabase.com/). Hosted on [Vercel](https://vercel.com/).

## Run it

You need Node.js 22 or newer. There are no keys to set up: without them the site runs with no accounts. [Setting up Google sign-in](docs/google-sign-in.md) explains the two variables that turn them on.

```bash
git clone https://github.com/MostafaGaber135/CodeMap.git
cd CodeMap
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

If you publish the site at another address, set `NEXT_PUBLIC_SITE_URL` to that address when you build. Page heads, link previews and the sitemap use it.

## Test it

| Command | What it does |
| --- | --- |
| `npm run lint` | Runs ESLint |
| `npm run typecheck` | Generates the route types and runs the TypeScript compiler |
| `npm test` | Unit tests: content and its code samples, the code runner, saved progress, review dates, search, the map |
| `npm run build` | Builds for production. The browser tests need it |
| `npm run test:e2e` | Browser tests in the installed Google Chrome: languages and links, the isolation of the code runner, saved progress, and the main pages at a few screen sizes |
| `npm run test:responsive` | The long run: every page and state at more than 80 window sizes in three browser engines |
| `npm run test:account` | Sign-in, two devices, offline, deletion and the rules in the database, against a Supabase [in Docker on your computer](docs/google-sign-in.md#try-it-on-your-computer) |

GitHub runs all of these except the last two on every pull request and on every push to `main`.

The long run needs two more browsers, once:

```bash
npx playwright install webkit firefox
npm run build
npm run test:responsive
npm run test:responsive -- --project=webkit   # one browser only
```

It looks for sideways scrolling, cut or overlapping text, small touch targets and controls out of reach. It also does what a phone does: opens a keyboard, turns, and covers the edges with a notch.

## Where things are

Pages are thin files in `src/app/[locale]/`. Everything else is in `src/interview/`:

| Folder | What it holds |
| --- | --- |
| `content/` | Questions, challenges, topics, courses and the information pages, and the check that runs on them |
| `logic/` | Rules without any interface: review dates, progress, the mock interview, search |
| `storage/` | The one saved document: its shape, reading, changing, joining two copies, export and import |
| `account/` | Signing in and syncing the saved document. Only `supabase-backend.ts` knows Supabase |
| `map/` | Computes the topic map from the list of stations |
| `runner/` | Runs learner code in the sandbox |
| `code/` | Syntax colours, shared by the code blocks and the editor |
| `i18n/` | Messages in both languages, links, dates and page heads |
| `components/` | The interface, grouped by page; `ui/` is shared |
| `testing/` | Used only by tests |

The database is in `supabase/`. Browser tests are in `e2e/`. Ideas for later are in [LATER.md](src/interview/LATER.md).

## Author

Built by **Mostafa Gaber**: [GitHub](https://github.com/MostafaGaber135) · [LinkedIn](https://linkedin.com/in/mostafagaberahmed)

Found a mistake, or have an idea? [Open an issue](https://github.com/MostafaGaber135/CodeMap/issues).
