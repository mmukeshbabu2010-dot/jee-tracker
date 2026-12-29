# Student Profile, Feedback & Insights — Architecture

JEE Tracker is local-first: a static Next.js export storing everything in
`localStorage` (namespace `jee_tracker_<name>_v1`). There is no backend,
database, or account system, and this feature deliberately adds none.

## Data model (all on-device)

| Store key | Contents | In backups? |
|---|---|---|
| `jee_tracker_profile_v1` | Standard (required), board (required); optional nickname, state, exam goal, language, subjects of interest; setup state (`unset`/`completed`/`dismissed`) | Yes (strictly validated) |
| `jee_tracker_feedback_v1` | Feedback submissions incl. optional downscaled screenshot, diagnostics (app version/platform/theme), feature-request status and local vote | Yes (strictly validated) |
| `jee_tracker_analytics_v1` | Consent state + aggregated counters (totals + 90 days of daily counts) | **No** — local-only, preserved across imports, consent never travels |

No phone, address, school name, email-for-account, or date-of-birth fields
exist anywhere in these schemas.

## Feedback delivery

1. Every submission is saved locally first (Feedback Centre → "Saved on
   this device").
2. **Submit via GitHub** opens a prefilled public issue
   (`issues/new?title&body&labels`) — the UI warns that GitHub issues are
   public before opening. Screenshots are never embedded in the URL; the
   student attaches the file to the issue manually.
3. **Download / Copy** produces a complete text bundle the student shares
   through any channel they choose. Nothing is transmitted automatically.

Feature-request voting: a local ♥ toggle on this device, plus GitHub
issue 👍 reactions for the public list. Statuses
(Under Review → Planned → In Development → Completed / Not Planned) are
managed locally in Insights and mirrored by GitHub labels when the student
posts publicly.

## Analytics & consent

- Off until the student explicitly turns it on (Privacy Settings).
- Events are coarse counters only: app opened, section opened (route slug),
  study tracker used, progress viewed, revision used, profile completed,
  feedback submitted. No content, answers, names, or precise location.
- Opt-out stops recording immediately; counters can be wiped in one tap.

## Insights dashboard

Aggregates only this device's stored data (single profile, local feedback
copies, consented counters) because there are no server-side student
records to aggregate. The downloadable bundle strips nickname, contact
emails, and screenshot bytes by construction.

## Future multi-user path (not implemented)

If real cross-student aggregates, deduped voting, or admin accounts are
ever required, the free-tier-compatible next step is Supabase (Postgres +
Row Level Security): `student_profiles`, `feedback_submissions`,
`feature_votes`, `analytics_events`, `analytics_consent`, with admin access
via a custom claim/role checked in RLS — never the service-role key in the
app. The local schemas above map 1:1 onto those tables.
