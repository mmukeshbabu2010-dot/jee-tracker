# JEE Main Syllabus Reference — Tracker Data

**Target examination:** JEE Main 2028  
**Reference baseline:** JEE Main 2027 syllabus  
**Dataset status:** Provisional  
**Organisation:** Class 11 and Class 12 × Physics, Chemistry and Mathematics

> **Important:** NTA publishes a combined JEE Main syllabus, not an official Class 11/Class 12 split. The folders in this directory organise that combined syllabus for study planning. They are not an official class-wise classification. Do not label this dataset as the confirmed JEE Main 2028 syllabus until NTA publishes the relevant notification.

## Documents

| Class | Subject | Document |
|---|---|---|
| 11 | Physics | [Open syllabus](class-11/Physics/syllabus.md) |
| 11 | Chemistry | [Open syllabus](class-11/Chemistry/syllabus.md) |
| 11 | Mathematics | [Open syllabus](class-11/Mathematics/syllabus.md) |
| 12 | Physics | [Open syllabus](class-12/Physics/syllabus.md) |
| 12 | Chemistry | [Open syllabus](class-12/Chemistry/syllabus.md) |
| 12 | Mathematics | [Open syllabus](class-12/Mathematics/syllabus.md) |

## Data conventions

- Each subject document contains chapter, topic and subtopic headings for planning and tracking.
- Keep identifiers stable and unique across the dataset.
- Track syllabus inclusion/verification separately from a learner's completion status.
- Suggested learner states: Not Started, Learning, Practicing, Completed and Needs Revision.
- Preserve the reference year and provisional status in generated data, exports and documentation.
- When NTA changes the syllabus, update the reference mapping and record the source/version instead of silently relabelling old data.

## Runtime data and app integration

The Markdown files in this directory are human-readable reference documents. They are **not imported directly** by either client. The current apps use structured copies:

- Web app: [`src/data/syllabus.ts`](../../src/data/syllabus.ts)
- Mini app: [`mini-app/syllabus-data.js`](../../mini-app/syllabus-data.js)

The syllabus browsing UI is wired to these structured datasets. Keep both runtime copies aligned with the Markdown documents when making content changes. Changes to syllabus data should be checked in both clients to prevent the web and mini-app experiences from drifting.

## Official references

- [NTA JEE Main documents](https://jeemain.nta.nic.in/documents/)
- [NTA JEE Main portal](https://jeemain.nta.nic.in/)

Always prefer the latest official NTA information over this planning map.
