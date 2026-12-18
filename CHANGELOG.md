# Changelog

## [1.1.1] - 2026-12-18

### What's new
- Clearer About-page guidance in both the web app and mini-app describing the features that are available today.
- Matching Account-page messaging in both clients, so the disabled sign-in form is not presented as an available sync option.
- An explicit explanation that account sign-in and cloud sync are not available yet.

### What's updated
- Restrict GitHub Pages deployment to the main branch, so manually running verification on a feature branch cannot publish that branch to the live site.
- Updated the application package version and mini-app manifest version to `1.1.1`.
- Corrected the package and mini-app manifest descriptions to list the currently implemented capabilities: syllabus progress, exam countdowns, daily targets, courses, YouTube revision videos and local backups.
- Clarified that progress is stored locally in the current browser or device and that users should export a backup before clearing browser data or moving to another device.

### What's fixed
- Removed wording that suggested study logs, streaks, mock-test tracking, a weekly planner, revision reminders, weekly reports and a mistake notebook were already available.
- Removed the implication on both About and Account screens that signing in and syncing data across devices is currently supported.
- Added regression coverage to keep the About-page feature claims and release-version metadata accurate.

### Why students should update
- The app now explains more accurately what they can use today and which areas are still planned.
- Students are less likely to rely on unfinished study-log, mock-test, planner or reporting features.
- The local-storage and backup guidance makes it clearer that data does not automatically sync to another browser or device.
- The release metadata consistently identifies this build as `1.1.1`.

### Notes
- This is an accuracy, metadata and regression-test patch. It does not introduce a new study-tracking workflow.
- Existing local data formats are unchanged.
