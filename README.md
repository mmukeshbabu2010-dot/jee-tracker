# JEE Tracker

Offline-first JEE study tracker with two clients that share the same product structure:

- **Web app (Next.js)** — root of this repo (`src/`, `public/`, etc.)
- **Mini app (AntiGem/plain HTML)** — [`mini-app/`](./mini-app/) (`index.html`, `style.css`, `app.js`, `manifest.json`)

Both include: Home (exam countdown + stats), Courses (JEE 2027 / JEE 2028 → Subjects → Videos), Schedule (date-wise), Notices (empty state), PYQs placeholder, Videos library, and Settings (theme/target/exams/backup).

## What's in this repo

```text
.
├── src/                    # Next.js web app (App Router)
├── public/                 # web static assets (manifest, icons, sw)
├── mini-app/               # AntiGem/HTML mini app (standalone)
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── manifest.json
│   └── thumbs/             # bundled video thumbnails (offline)
├── docs/
│   └── syllabus/
│       └── jee-main-2028-class-11-pcm.md   # JEE 2028 Class 11 PCM syllabus reference
├── tests/                  # Vitest tests
├── package.json
└── pnpm-lock.yaml
```

## Web app (Next.js)

### Requirements
- Node.js 20+
- pnpm

### Run locally
```bash
pnpm install
pnpm dev
```
Open the local URL shown by Next.js.

### Checks
```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build --webpack
```

### Notes
- Static-export friendly Next.js setup (`output: "export"`).
- Data is stored locally in the browser (localStorage). No backend required.
- Videos are curated in `src/data/seed-videos.ts` and can also be added from the Videos page (saved locally).

## Mini app (`mini-app/`)

The mini app is a plain HTML/CSS/JS app with an AntiGem `manifest.json`.

- **Entry:** `mini-app/index.html`
- **Manifest:** `mini-app/manifest.json` (id: `com.vruntime.jeetracker`)
- **Data:** stored locally on device (localStorage)
- **Thumbnails:** bundled in `mini-app/thumbs/` so curated video posters work offline
- **Video playback:** opens YouTube externally (mini-app WebView CSP blocks in-app YouTube embeds)

To use it as an AntiGem mini app, place/copy the `mini-app/` folder as a mini app project (folder name/id matching the manifest) and open it in AntiGem. You can also serve the folder with any static file server to preview in a browser:

```bash
cd mini-app
python3 -m http.server 8899 --bind 127.0.0.1
# open http://127.0.0.1:8899/index.html
```

## Features / structure

- **Bottom nav:** Home, Syllabus, Logs, PYQs, Courses
- **Courses:** JEE 2027, JEE 2028
- **Subjects:** Physics, Chemistry, Mathematics, Common
- **Course flow:** Course → Subject → Videos (with thumbnails, chapter/date metadata)
- **Schedule:** date-wise (from video upload dates)
- **Notices:** empty state
- **Brand color mapping:** Physics `#5A4BDA`, Chemistry `#FF693D`, Mathematics `#7C3AED`, Common `#FACC15`

## Existing syllabus doc

The repo already includes a reference syllabus document:
- [`docs/syllabus/jee-main-2028-class-11-pcm.md`](./docs/syllabus/jee-main-2028-class-11-pcm.md)

It can be used as the source/reference for building the Syllabus tracker (Phase 2).

## License / status

Personal project / work-in-progress.
