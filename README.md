# JEE Tracker

An offline-first JEE study tracker with two lightweight clients:

- **Web app** — Next.js application in the repository root.
- **Mini app** — standalone HTML, CSS and JavaScript client in `mini-app/`, designed to run as an AntiGem mini app or from a static file server.

## Repository structure

```text
.
├── src/                  # Next.js web application
├── public/               # Static assets and PWA files
├── mini-app/             # Standalone HTML/CSS/JS client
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
├── tests/                # Vitest tests
├── package.json
└── pnpm-lock.yaml
```

## Syllabus reference

The subject-wise JEE Main planning documents are maintained separately from the app's runtime data:

- [Syllabus documentation and tracking conventions](docs/syllabus/README.md)
- [Class 11 Physics](docs/syllabus/class-11/Physics/syllabus.md) · [Chemistry](docs/syllabus/class-11/Chemistry/syllabus.md) · [Mathematics](docs/syllabus/class-11/Mathematics/syllabus.md)
- [Class 12 Physics](docs/syllabus/class-12/Physics/syllabus.md) · [Chemistry](docs/syllabus/class-12/Chemistry/syllabus.md) · [Mathematics](docs/syllabus/class-12/Mathematics/syllabus.md)

**Syllabus status:** These Class 11/Class 12 files are a provisional study-planning split based on the combined JEE Main syllabus reference. NTA does not publish a separate official Class 11/Class 12 split. Do not treat this mapping as the official JEE Main 2028 syllabus; verify the final scope against the NTA notification when it is released.

The Markdown files are documentation/reference material. They are not yet the live data source for syllabus progress in either client.

## Web app

### Requirements

- Node.js 20+
- pnpm

### Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Next.js.

### Checks

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build --webpack
```

Use the scripts declared in `package.json` as the source of truth if command names change.

## Mini app

The standalone client is in `mini-app/`. To preview it with Python's static server:

```bash
cd mini-app
python3 -m http.server 8899 --bind 127.0.0.1
```

Then open `http://127.0.0.1:8899/` in a browser. For AntiGem, add or copy the `mini-app/` folder as a mini-app project and keep its manifest alongside the entry point.

## Data and privacy

The current clients store learner data locally in the browser/device. Review the relevant app settings and backup/restore flow before clearing browser or app storage. No hosted account or backend is required by the current local-first setup.

## Project status

This repository is a work in progress. Some areas, including the syllabus tracker experience, may still be placeholders; the presence of syllabus reference documents does not mean the tracker UI or progress persistence is complete.

## License / status

Personal project / work in progress. Add a license before redistributing the project.
