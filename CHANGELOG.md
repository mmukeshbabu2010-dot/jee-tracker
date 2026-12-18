# Changelog

## [1.2.0] - 2026-12-18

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

