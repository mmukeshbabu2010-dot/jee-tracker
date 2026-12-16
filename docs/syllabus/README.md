# JEE Main Syllabus Reference — Tracker Data

**Target examination:** JEE Main 2028  
**Reference baseline:** JEE Main 2027 syllabus  
**Dataset status:** Provisional  
**Organisation:** Class 11 and Class 12 × Physics, Chemistry and Mathematics

> **Important:** NTA publishes a combined JEE Main syllabus, not an official Class 11/Class 12 split. The folders in this directory are a study-planning organisation of that combined syllabus. They are not an official class-wise classification, and this dataset must not be labelled as the confirmed JEE Main 2028 syllabus until NTA publishes the relevant notification.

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
- Keep identifiers stable and unique when the data is imported into the app.
- Track learner completion separately from syllabus inclusion or verification status.
- Suggested learner states: Not Started, Learning, Practicing, Completed and Needs Revision.
- Preserve the reference year and provisional status in any generated JSON, database records or exports.
- If NTA changes the syllabus, update the reference mapping and record the source/version rather than silently relabelling old data.

## Official references

- [NTA JEE Main documents](https://jeemain.nta.nic.in/documents/)
- [JEE Main 2027 syllabus reference](https://jeemain.nta.nic.in/document/syllabus-2027/)
- [JEE Main portal](https://jeemain.nta.nic.in/)

Always prefer the latest official NTA information over this planning map.

## App integration note

These Markdown files currently serve as repository documentation/reference data. They are not, by themselves, a runtime data source for the web app or mini app. An application integration should parse or convert them into a validated structured dataset and add progress persistence, backup/restore support and tests before claiming syllabus tracking is implemented.
