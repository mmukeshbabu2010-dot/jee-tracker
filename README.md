# JEE Tracker

An offline-first JEE study tracker with two clients:

- **Web app:** Next.js application in the repository root.
- **Mini app:** standalone HTML, CSS and JavaScript client in `mini-app/`, designed for AntiGem or a static file server.

## Repository structure

```text
.
├── src/
│   ├── app/                  # Next.js routes
│   └── data/
│       └── syllabus.ts       # Web app's structured syllabus dataset
├── public/                   # Static assets and PWA files
├── mini-app/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── manifest.json
│   └── syllabus-data.js      # Mini app's structured syllabus dataset
├── docs/
│   └── syllabus/
│       ├── README.md
│       ├── class-11/
│       │   ├── Physics/syllabus.md
│       │   ├── Chemistry/syllabus.md
│       │   └── Mathematics/syllabus.md
│       └── class-12/
│           ├── Physics/syllabus.md
│           ├── Chemistry/syllabus.md
│           └── Mathematics/syllabus.md
├── tests/                    # Vitest tests
├── package.json
└── pnpm-lock.yaml
```

## Syllabus

The syllabus browser is available in both clients. The six Markdown files under `docs/syllabus/` are the human-readable reference documents; the apps currently consume separate structured datasets:

- Web: `src/data/syllabus.ts`
- Mini app: `mini-app/syllabus-data.js`

Keep the Markdown reference and both runtime datasets in sync when syllabus content changes. The Markdown files are not imported directly by the clients.

- [Syllabus index and tracking conventions](docs/syllabus/README.md)
- **Class 11:** [Physics](docs/syllabus/class-11/Physics/syllabus.md) · [Chemistry](docs/syllabus/class-11/Chemistry/syllabus.md) · [Mathematics](docs/syllabus/class-11/Mathematics/syllabus.md)
- **Class 12:** [Physics](docs/syllabus/class-12/Physics/syllabus.md) · [Chemistry](docs/syllabus/class-12/Chemistry/syllabus.md) · [Mathematics](docs/syllabus/class-12/Mathematics/syllabus.md)

**Syllabus status:** The Class 11/Class 12 organisation is a provisional study-planning split of the combined JEE Main syllabus reference. NTA does not publish a separate official Class 11/Class 12 split. Do not treat this mapping as the confirmed JEE Main 2028 syllabus; verify the final scope against the official NTA notification when it is released.

## Web app

### Requirements

- Node.js 20.9 or newer
- pnpm

### Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Next.js.

### Quality checks

Run the checks before submitting changes:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

These commands map to the scripts in `package.json`.

## Mini app

The standalone client is in `mini-app/`. Serve this folder locally to preview it in a browser.

**Windows PowerShell:**

```powershell
cd mini-app
py -m http.server 8899 --bind 127.0.0.1
```

**macOS / Linux:**

```bash
cd mini-app
python3 -m http.server 8899 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8899/`. For AntiGem, add or copy the complete `mini-app/` folder as a mini-app project and keep the manifest and all referenced assets alongside the entry point.

## Data and privacy

The current clients are designed for local-first use and store user data on the device/browser. Review the app's backup/restore options before clearing app or browser storage. A hosted account or backend is not required for the current local-first setup.

The main web/Android app includes an optional student profile (standard and board; everything else optional), a Feedback Centre that saves submissions on-device before any explicit GitHub-issue or download submission, consent-based aggregated usage counters (off by default, never in backups), and a local Insights dashboard. See [docs/PROFILE_FEEDBACK_INSIGHTS.md](docs/PROFILE_FEEDBACK_INSIGHTS.md). The standalone `mini-app/` client does not yet include these screens.

## Project status

This is an actively developed project. Some areas outside the syllabus browser are still placeholders or planned phases. Check the relevant screen and source before assuming that a listed destination is fully implemented.

## License

No license file is currently provided. Add an explicit license before redistributing this project.
