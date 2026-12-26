# CodeMap

[![Live Demo](https://img.shields.io/badge/Live-Demo-blue)](https://code-map-psi.vercel.app/)

**CodeMap** is a free learning platform that guides developers through structured roadmaps. Each roadmap groups free courses and playlists by topic, in both Arabic and English, so learners always know what to study next.

## ✨ Features

- **6 learning roadmaps:** Frontend, Backend, Mobile App (Flutter), Networking & Network Engineering, Cyber Security, and Kids Programming.
- **Curated free resources** for each roadmap, grouped by topic (for example HTML, CSS, JavaScript and React in the Frontend roadmap).
- **Arabic and English content**, with every resource tagged by language and by whether it is free.
- **Content managed in Supabase**, so new roadmaps and resources go live without a redeploy.
- **SEO metadata and Open Graph tags** for better search and link previews.
- **Responsive design** built with Material UI.

## 🚀 Live Demo

[https://code-map-psi.vercel.app/](https://code-map-psi.vercel.app/)

## 🛠️ Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router) with TypeScript
- **UI:** [Material UI](https://mui.com/)
- **Backend as a Service:** [Supabase](https://supabase.com/) (PostgreSQL)
- **Deployment:** [Vercel](https://vercel.com/)

## 🧭 Interview practice (new site, not public yet)

The new CodeMap lives under [`/ar`](http://localhost:3000/ar) and [`/en`](http://localhost:3000/en): a topic map, interview questions with answers, code challenges, review dates, notes and a mock interview, in Arabic (right to left) and English. The old site and every `/track/*` page are unchanged.

- Pages: thin files in `src/app/(interview)/[locale]/`. Everything else is in `src/interview/`:

  | Folder | What it holds |
  | --- | --- |
  | `content/` | Questions, challenges, topics and courses, one file per station, and the check that runs on them |
  | `logic/` | Rules without any interface: review dates, progress, the mock interview, search |
  | `storage/` | The one saved document: its shape, reading, changing, export and import |
  | `map/` | Computes the topic map from the list of stations |
  | `runner/` | Runs learner code in the sandbox |
  | `i18n/` | Messages in both languages, links, dates and page titles |
  | `components/` | The interface, grouped by page; `ui/` is shared |
  | `testing/` | Used only by tests |

- Content is checked when the app builds and by `npm test`, which also runs every code sample.
- Progress: saved in the browser (`localStorage`), no accounts.
- Learner code runs in a sandboxed iframe and Web Worker with no network and no access to site data, and is stopped after 2 seconds.

## 📦 Getting Started

To run the project locally, follow these steps:

1. **Clone the repository**

    ```bash
    git clone https://github.com/MostafaGaber135/CodeMap.git
    cd CodeMap
    ```

2. **Install dependencies** (Node.js 20.9 or newer)

    ```bash
    npm install
    ```

3. **Set up Supabase**

    Create a new project on [Supabase](https://supabase.com/) with two tables:

    | Table | Columns |
    | --- | --- |
    | `learning_paths` | `id` (uuid), `created_at`, `title`, `slug`, `description`, `duration`, `technologies` (text[]), `icon_type` |
    | `learning_videos` | `id`, `path_id` (references `learning_paths.id`), `section`, `title`, `instructor`, `language`, `link`, `is_free` |

    The app only reads from these tables, so enable Row Level Security and allow public reads only:

    ```sql
    create policy "Public read learning_paths"
    on public.learning_paths for select
    to anon, authenticated
    using (true);

    create policy "Public read learning_videos"
    on public.learning_videos for select
    to anon, authenticated
    using (true);

    alter table public.learning_paths enable row level security;
    alter table public.learning_videos enable row level security;
    ```

4. **Create a `.env.local` file**

    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

5. **Run the development server**

    ```bash
    npm run dev
    ```

6. Open [http://localhost:3000](http://localhost:3000) in your browser to see the app.

## 📜 Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Generate route types and run the TypeScript compiler |
| `npm test` | Unit tests: content check, code runner, saved progress |
| `npm run test:e2e` | Browser tests in Chrome, with the main pages at a few screen sizes (run `npm run build` first) |
| `npm run test:responsive` | Every page and state of the interview site at more than 80 window sizes, in the engines of Chrome, Safari and Firefox (see below) |

### Responsive tests

`npm run test:responsive` needs a build and, once, the two extra browsers:

```bash
npx playwright install webkit firefox
npm run build
npm run test:responsive
npm run test:responsive -- --project=webkit   # one browser only
```

It measures every page for sideways scrolling, cut or overlapping text, small touch targets and controls out of reach, and it plays what a phone does: opening its keyboard, turning, and covering the edges with a notch. The sizes are in `e2e/responsive/sizes.ts` and the pages in `e2e/responsive/states.ts`.

## 🗂️ Folder Structure

```text
src/
├── app/
│   ├── (Legal & Policies)/      # Help, privacy and terms pages
│   │   ├── help/page.tsx
│   │   ├── privacy/page.tsx
│   │   └── terms/page.tsx
│   │
│   ├── _components/             # Reusable UI sections
│   │   ├── hero/                # Landing hero
│   │   ├── learningPaths/       # Roadmap cards on the home page
│   │   ├── aboutus/             # "Why CodeMap?" section
│   │   ├── TrackHeader/         # Header of a roadmap page
│   │   └── footer/
│   │
│   ├── track/[title]/page.tsx   # Roadmap page, loaded by slug
│   ├── interfaces/              # TypeScript types (learning path, track, video)
│   ├── utils/supabaseClient.ts  # Shared Supabase client (reads env variables only)
│   ├── layout.tsx               # Root layout and SEO metadata
│   ├── page.tsx                 # Home page
│   └── not-found.tsx            # 404 page
│
└── theme.ts                     # Material UI theme
```

## 👤 Author

Built by **Mostafa Gaber**: [GitHub](https://github.com/MostafaGaber135) · [LinkedIn](https://linkedin.com/in/mostafagaberahmed)
