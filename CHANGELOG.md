# Changelog

## [Unreleased]

### What's improved

- **Social and browser preview metadata:** the website now publishes meta description, Open Graph and Twitter card tags, icon/apple-touch-icon links, a robots directive and a generated 1200×630 preview image (`public/og-image.png`). The standalone mini-app has matching description, icon and social preview tags with its own `og-image.png`.
- **Smoother ink-spread theme transition:** the reveal mask is now 128×72, its noise is computed once per transition, and mask rebuilds are throttled to ~30 fps (33 ms minimum interval, above the 24 fps floor) on both the website and mini-app.
- **Warm dark theme:** dark-mode neutrals are now charcoal tones on the same orange hue as the accent, and shadows, dialog/drawer overlays and toasts use warm-tinted translucency instead of pure black or neutral blue-black.
- **Checklist polish:** buttons and preset chips stay on one line, small text (≤12.5px) is never set below weight 500, full-screen layout uses `svh` with a `vh` fallback, a global `:focus-visible` ring covers links and form fields, syllabus cards no longer clip focus rings, and `html`/`body` use `overflow-x: clip` as a safety net against sideways scrolling.

### Important notes

- These changes are on a feature branch and have not been merged, deployed or released.

## [1.2.1] - 2026-12-20

### What's new

- **JEE Main 2027 exam-date presets:** Settings → Exam dates now offers every official exam day for Session 1 (20, 21, 22, 23, 24 & 28 January 2027) and Session 2 (2–7 April 2027), grouped by session, in both the website and the standalone mini-app. Each button adds an editable exam row with that date, and the existing custom exam option stays available. NTA dates are tentative.
- **Vruntime Labs attribution:** Both About pages now show the required “Theme transition by Vruntime Labs” credit with GitHub and email links, and the third-party notice ships with the website and mini-app.

### What's improved

- **Ink-spread theme transition:** Theme changes now apply immediately and bleed across the screen from the theme control on the website, and the standalone mini-app now animates theme changes with the same ink spread instead of switching abruptly. Live System light/dark changes are animated too, with an instant fallback for reduced motion and browsers without View Transitions.
- Exam date presets in the website and mini-app share one verified list so they stay in sync.

### What's fixed

- Theme changes no longer wait for the Settings autosave delay before starting the ink-spread transition.
- Theme changes in the mini-app no longer switch abruptly without the transition.

### Important notes

- Exam dates follow NTA's revised JEE Main 2027 calendar and are tentative; students can edit or remove any added exam day.
- Study progress, settings, exam dates and backups remain stored locally on the current browser or app installation. Account sign-in and cloud sync are not available yet.

## [1.2.0] - 2026-12-20

### What's new

- **Chapter-wise study tracking:** Track Theory, Questions and Revision independently for every syllabus chapter.
- **Chapter memos:** Keep pending subtopics, reminders and personal notes in a memo of up to 2,000 characters per chapter.
- **Automatic saving:** Chapter statuses and memos save locally as students work, with visible feedback when a save cannot be completed.

### What's improved

- Chapter-level preparation is easier to understand: theory completion, question practice and revision no longer have to share one status.
- Memo editing handles external updates while a student is actively typing.
- Backup import validates chapter IDs and study statuses, and safely sanitises malformed chapter records.
- About and Account pages accurately explain which features are available and that account sign-in and cloud sync are not available yet.
- GitHub Pages deployment is restricted to the main branch; pull-request and feature-branch verification cannot publish to the live site.
- Release metadata and descriptions are aligned across the web app and standalone mini-app.
- Includes the v1.1.1 Settings UX and data-safety improvements: study-target presets with live conversion, backup reminders and dated backup files, the safer Danger Zone reset, the ink-bleed theme transition, and the app version on the About page.

### What's fixed

- Failed chapter-status writes retain the student's intended selection and retry the pending values instead of stale previously saved values.
- Added regression coverage for failed status writes, retry behaviour, memo editing and unmount persistence.
- Corrected outdated feature descriptions that implied unfinished study logs, mock tests, planners, reports or mistake tracking were already available.
- Removed misleading account messaging that suggested cross-device sync was ready.

### Why students should update

- Track theory, question practice and revision separately for each chapter.
- Keep a clear list of pending subtopics inside the relevant chapter.
- See more accurately which parts of JEE preparation are complete and which still need work.
- Benefit from improved save-failure handling and safer backup validation.

### Important notes

- Study progress and memos are stored locally in the current browser or app installation.
- Account sign-in and cloud synchronisation are not currently available.
- Browser storage and Android app storage are separate; they do not automatically sync.
- Export backups regularly, especially before clearing browser data, reinstalling the app or changing devices.
- Existing backup format version remains unchanged; chapter-study data is included in backups.

## [1.1.1] - 2026-12-20

### What's improved

- Settings gained one-tap daily-target presets (3h, 4h, 6h, 8h) with a live minutes-to-hours conversion and autosave status.
- Backups record when you last downloaded one, show a warning badge when no backup exists or it is over 7 days old, and use dated `jee-tracker-backup-YYYY-MM-DD.json` filenames.
- Reset to defaults moved into its own Danger Zone and now requires typing `RESET` exactly in an accessible confirmation dialog; videos and syllabus progress are kept.
- Light/dark theme changes use the Vruntime Labs ink-bleed transition, with an instant fallback for reduced motion and unsupported browsers.
- The About page now shows the app version, sourced from `package.json`.

### What's fixed

- Settings no longer hits a hydration mismatch on reload.
- Reset confirmation only enables for the exact word `RESET` (trailing or extra characters do not).

