# Changelog

## [1.4.0] - 2026-12-30

### What's new

- Added a privacy-first Student Profile (standard and board required; nickname, state, exam goal, language, and subjects of interest optional), stored only on the device with a one-time skip-able setup prompt.
- Added a Feedback Centre with star ratings, bug reports (expected/actual behaviour, optional screenshot, auto-detected version and platform), feature requests with local voting and statuses, and quick-feedback questions. Submissions save locally first and are sent only when the student explicitly opens a prefilled GitHub issue or downloads/copies the bundle.
- Added optional, consent-based usage analytics: aggregated counters only, off by default, never included in backups, with opt-out and one-tap deletion in Privacy Settings.
- Added a local Insights dashboard aggregating this device's profile choices, feedback, and (consented) usage counters, with an anonymous export bundle that excludes nicknames, contact emails, and screenshot data.

### What's new

- Added offline daily study logs with manual entries, subject-wise time totals, a rolling 7-day summary and recent session history.
- Added 25- and 50-minute focus timer sessions that are recorded automatically when completed. The web timer survives route changes within the same tab.
- Included study sessions in validated device backups while keeping older backup files compatible.

### What's new

- Added in-app Android update checks for the latest stable GitHub Release, with release notes, optional/important/mandatory update policies, direct APK downloads, progress, retry and Android installer hand-off.
- Added native APK SHA-256, package ID, version-code and signing-certificate verification before installation.
- Added a separate PWA update prompt that waits for the student before activating a new service worker.

### Security and compatibility

- Preserved the Android package ID and existing release-signing configuration; updates require Android's normal user-approved installer.
- Signed releases now publish a verification manifest beside the APK. Update policy is configured through optional GitHub Actions repository variables.
- The first updater-enabled APK must be installed once through the existing release process; subsequent APK updates can be handled in-app.

## [1.3.2] - 2026-12-27

### What's improved

- Added the JEE Tracker badge to the mobile website top bar, with automatic light/dark variants and an accessible home link.
- Hardened Android launcher icon application so missing density or adaptive foreground assets stop the build instead of silently leaving default icons.
- Expanded branding regression tests for the mobile header and Android icon pipeline.

### Release metadata

- Synchronized website, standalone mini-app and Android wrapper versions to 1.3.2.

## [1.3.1] - 2026-12-26

### What's fixed

- Corrected the YouTube channel hostname matching checks to avoid an overly broad regular-expression match.
- Synchronized Android wrapper package and lockfile versions with the application release.
- Improved release metadata consistency across the website, Android wrapper and standalone mini-app.

### Android release

- Includes the Capacitor Android APK build and signing workflow.
- Signed release APKs are built and attached automatically when the `v1.3.1` tag is pushed.
- Android app storage and browser storage remain separate; progress does not automatically sync between them.

## [1.3.0] - 2026-12-26

### What's new

- **Android APK support:** Added a Capacitor-based Android wrapper that packages the web application for Android. GitHub Actions can build a debug APK for testing and a signed release APK when the Android release-signing secrets are configured.

### Important notes

- Android app storage and browser storage are separate; progress does not automatically sync between them.
- Keep the Android signing keystore and its passwords backed up securely. The same signing identity is required for future updates to the installed Android app.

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

