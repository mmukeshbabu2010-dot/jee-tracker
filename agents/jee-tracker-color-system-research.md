# JEE Tracker — Competitor Color Research & Palette Recommendation

> **Status:** Research synthesis / design proposal  
> **Prepared:** 16 December 2026  
> **Repository:** `mmukeshbabu2010-dot/jee-tracker`  
> **Scope:** Web app and responsive mobile experience for JEE preparation and progress tracking.

## Executive summary

The strongest direction for JEE Tracker is a **calm, cool blue–teal foundation with a restrained warm accent**, supported by neutral surfaces and consistent subject colors. This creates a focused academic environment without visually imitating any one coaching brand.

The research survey found recurring patterns:

- Indian coaching products commonly use saturated brand colors to create recognition and energy: orange at Vedantu, purple/teal at BYJU'S, sky blue at Aakash, crimson/red with gold cues at ALLEN, and purple with black/white treatments at Physics Wallah (PW).
- Study and productivity products often use a simpler interface system: neutral surfaces, one recognizable primary hue, and separate semantic colors for task states.
- JEE Tracker should prioritize sustained readability, clear progress visualization, and fast scanning over promotional intensity or heavy gamification.

**Recommended direction:** Cool-Trustworthy (teal-blue + slate + warm orange accent).

## 1. Competitor and product survey

The following is a qualitative survey of brand and app-interface examples gathered during the research. Brand identity and in-product UI are not always the same. HEX values described as approximate should be treated as visual estimates, not official brand specifications.

| Product | Observed color direction | Interface/design lesson |
|---|---|---|
| Vedantu | Orange-led app/promotional screens; purple also appears in logo/brand material | Warm color can create energy, but should be an accent rather than a full-page study background. |
| BYJU'S | Purple and teal/blue, with coral/orange panels and varied subject icon colors | Distinct modules can use controlled color accents; avoid giving every card a different saturated background. |
| Aakash / Aakash BYJU'S | Sky-blue-led screens with white/yellow highlights; colorful subject icons and chart colors | Blue is a familiar academic/trust cue. Subject colors need consistent meaning across the app. |
| ALLEN | Crimson/red and gold brand cues | Strong identity and emphasis; red is better reserved for important actions/statuses than large reading surfaces. |
| Physics Wallah (PW) | Purple identity, often paired with black/white UI treatments | A strong single brand hue can work with restrained neutrals. |
| Notion | Neutral, typography-led interface | Content hierarchy and whitespace can carry the interface without constant color. |
| Todoist | Strong red brand/action accent | One recognizable action color helps scanning; do not reuse it for errors if it is also the main action color. |
| Forest | Green-led focus/productivity identity | Green can reinforce focus and completion, but should not be the only completion signal. |
| Google Classroom | Green-led identity and simple classroom organization | Familiar, functional color coding can aid recognition. |
| Khan Academy | Teal/green learning identity | Cool green/teal is a suitable learning-oriented accent. |
| Quizlet | Coral/red identity | A warm accent can make study activities feel approachable. |
| Anki | Blue identity | Blue is a familiar utility/learning cue. |
| MyStudyLife | Blue-led student planner interface | Student planning benefits from a clear, calm primary color and distinct schedule/status states. |
| Study Bunny | Pastel, playful colors | A playful palette can suit casual motivation, but may feel too juvenile for a serious JEE dashboard. |

### What to borrow — and what not to copy

**Borrow:**
- The calm, content-first structure seen in productivity tools.
- The recognizable single-primary-color approach used by learning products.
- Clear subject differentiation and progress/status cues.
- Restrained warm accents for reminders, deadlines, and calls to action.

**Avoid:**
- Reproducing a competitor's exact logo palette or signature combinations.
- Large saturated orange, red, or purple panels behind long study content.
- Using color alone to communicate status or subject.
- Assigning multiple unrelated colors to the same subject in different screens.
- Using success green as a decorative accent everywhere.

## 2. Recommended color principles

1. **Neutral first:** Most reading, syllabus, and task surfaces should be neutral.
2. **One primary identity:** Use teal-blue consistently for navigation, selected states, and primary actions.
3. **Warm accent sparingly:** Use orange for reminders, due-soon states, and selected highlights—not for error messages.
4. **Semantic colors stay semantic:** Green = completed/success, amber = attention, red = error/overdue, blue = information.
5. **Subject colors are stable:** Physics, Chemistry, and Mathematics retain their colors across syllabus, timetable, analytics, and revision screens.
6. **Do not rely on hue alone:** Pair color with labels, icons, patterns, or text.
7. **Support long sessions:** Avoid large high-saturation backgrounds and excessive gradients.
8. **Design light mode first, then derive dark mode:** Preserve semantic meaning while adjusting luminance and contrast.

## 3. Three palette directions

These are proposed design directions, not copies of competitor palettes. HEX values are starting tokens and should be contrast-tested in the actual component states before release.

### Option A — Warm-Energetic

A lively orange-red identity grounded by navy and neutral surfaces.

| Token | HEX | Intended use |
|---|---|---|
| Primary | `#E75E26` | Primary actions and selected highlights |
| Secondary | `#264653` | Navigation, headings, strong UI anchors |
| Accent | `#A8C546` | Limited decorative accent; not small text on white |
| Background | `#FAFAFA` | Main light background |
| Surface | `#FFFFFF` | Cards and panels |
| Text | `#263238` | Main text |
| Muted text | `#59666D` | Secondary text |
| Border | `#D9E0E3` | Dividers and outlines |
| Success | `#237A3B` | Completed states |
| Warning | `#9A5B00` | Warning text/icons |
| Error | `#B3261E` | Errors and overdue states |
| Info | `#006B9A` | Informational states |

**Subject colors**
- Physics: `#1769AA`
- Chemistry: `#00796B`
- Mathematics: `#9A6500`

**Trade-off:** Memorable and energetic, but orange is easy to overuse. Best if the product should feel more active and coaching-like.

### Option B — Cool-Trustworthy (recommended)

A calm teal-blue identity with slate neutrals and a warm orange accent.

| Token | HEX | Intended use |
|---|---|---|
| Primary | `#087E8B` | Primary actions, active navigation |
| Primary dark | `#075B66` | Hover/pressed states and strong emphasis |
| Secondary | `#425B76` | Secondary navigation and supporting UI |
| Accent | `#C65A2E` | Reminders, due-soon emphasis, selected highlights |
| Background | `#F4F7F9` | Main light background |
| Surface | `#FFFFFF` | Cards, dialogs, tables |
| Surface subtle | `#EAF0F3` | Secondary panels and grouped areas |
| Text | `#172B36` | Main text |
| Muted text | `#52636D` | Secondary text |
| Border | `#CFD9DE` | Dividers and outlines |
| Success | `#237A45` | Completed states |
| Warning | `#8A5700` | Warning text/icons |
| Error | `#B3261E` | Errors and overdue states |
| Info | `#155E9A` | Informational states |

**Subject colors**
- Physics: `#2457A6` (blue)
- Chemistry: `#087B68` (teal-green)
- Mathematics: `#946000` (deep amber)

**Trade-off:** Calm and professional, suitable for long study sessions. It is less immediately energetic than the orange-led option, so the warm accent should be used deliberately for important moments.

### Option C — Neutral-Minimal with Purple Accent

A mostly neutral interface with a distinctive purple primary accent.

| Token | HEX | Intended use |
|---|---|---|
| Primary | `#63369A` | Primary actions and selected states |
| Secondary | `#394653` | Navigation and strong UI anchors |
| Accent | `#0B8278` | Secondary emphasis |
| Background | `#F7F7F8` | Main light background |
| Surface | `#FFFFFF` | Cards and panels |
| Text | `#202832` | Main text |
| Muted text | `#56616D` | Secondary text |
| Border | `#D8DCE1` | Dividers and outlines |
| Success | `#237A45` | Completed states |
| Warning | `#8A5700` | Warning text/icons |
| Error | `#B3261E` | Errors and overdue states |
| Info | `#155E9A` | Informational states |

**Subject colors**
- Physics: `#2457A6`
- Chemistry: `#087B68`
- Mathematics: `#946000`

**Trade-off:** Clean and distinctive, but purple is already strongly associated with some large learning brands. The neutral-first approach reduces similarity, though it is less differentiated than Option B.

## 4. Subject color system

Use the same mapping everywhere:

| Subject | Color | HEX | Suggested use |
|---|---|---|---|
| Physics | Blue | `#2457A6` | Subject icon, thin card accent, chart series |
| Chemistry | Teal-green | `#087B68` | Subject icon, thin card accent, chart series |
| Mathematics | Deep amber | `#946000` | Subject icon, thin card accent, chart series |

For small icons and labels, use the subject color directly. For large card backgrounds, use a very light tint of the subject color and retain dark text. Do not use pale yellow as text on white. Always show the subject name alongside the color.

## 5. Status and progress semantics

| State | Suggested color | Meaning |
|---|---|---|
| Completed / success | `#237A45` | Task or topic completed |
| In progress | Primary teal-blue | Active work |
| Due soon / attention | `#8A5700` | Upcoming deadline or revision |
| Overdue / error | `#B3261E` | Missed deadline or failed operation |
| Informational | `#155E9A` | Neutral guidance or explanation |
| Not started | Neutral gray | No progress recorded |

Progress charts should use labels, percentages, and legends in addition to color. Avoid red/green-only comparisons; include text or icons for accessibility.

## 6. Dark mode direction

For Option B, use a dedicated dark palette rather than simply inverting the light theme.

| Token | Light mode | Dark mode |
|---|---|---|
| Background | `#F4F7F9` | `#101A20` |
| Surface | `#FFFFFF` | `#18262E` |
| Surface subtle | `#EAF0F3` | `#21333D` |
| Text | `#172B36` | `#E8F0F3` |
| Muted text | `#52636D` | `#B2C1C8` |
| Border | `#CFD9DE` | `#344852` |
| Primary | `#087E8B` | `#45C2C7` |
| Accent | `#C65A2E` | `#FF9A70` |

Keep semantic colors distinct and test every foreground/background pairing in its real component state. Do not use the light-mode text colors unchanged on dark surfaces.

## 7. Accessibility and contrast notes

- WCAG 2.2 AA generally requires a contrast ratio of **4.5:1 for normal text** and **3:1 for large text**. UI component boundaries and meaningful graphical objects generally need **3:1** against adjacent colors.
- A color that looks vivid is not automatically readable as text. Yellow and light orange frequently fail on white.
- Use darker shades for text and small icons; reserve brighter shades for fills, large indicators, or decorative details.
- Do not claim the entire palette is WCAG AA compliant until the actual foreground/background pairs have been measured. The values above are candidate tokens, not a completed accessibility certification.
- Test normal, hover, pressed, focused, disabled, selected, error, and dark-mode states.
- Include visible keyboard focus indicators and do not remove outlines without an accessible replacement.

## 8. Implementation guidance

Use semantic design tokens rather than scattering raw HEX values throughout components.

Suggested token groups:

- `color.bg.*` — page and panel backgrounds
- `color.surface.*` — cards, dialogs, inputs
- `color.text.*` — primary, secondary, inverse
- `color.border.*` — subtle, default, strong, focus
- `color.action.*` — primary, hover, pressed, disabled
- `color.status.*` — success, warning, error, info
- `color.subject.physics`, `color.subject.chemistry`, `color.subject.mathematics`
- `color.chart.*` — chart series, gridlines, labels

Implementation rules:
1. Store the shared design tokens centrally and use them in both web and mobile clients.
2. Use CSS custom properties for the web theme and equivalent constants for the mini app.
3. Keep the subject mapping in one shared source of truth where the architecture permits; otherwise add a synchronization test.
4. Use color tints for chart fills and the stronger subject color for labels/legend markers.
5. Prefer solid surfaces over gradients for dense data tables, syllabus lists, and long-form study content.
6. Keep animations and color transitions subtle; honor reduced-motion preferences.
7. Test on desktop Chrome and mobile Chrome at narrow widths, including dark mode and high zoom.

## 9. Final recommendation

Adopt **Option B — Cool-Trustworthy** as the JEE Tracker identity:

- Teal-blue primary for the product identity.
- Slate-blue secondary for structure and hierarchy.
- Restrained terracotta/orange for reminders and important highlights.
- Neutral light surfaces for long reading and syllabus work.
- A separate dark theme with deep blue-green surfaces.
- Stable blue / teal-green / deep-amber subject colors for Physics / Chemistry / Mathematics.

This direction balances trust, clarity, motivation, and long-session comfort. It also avoids looking like a direct clone of Vedantu, BYJU'S, Aakash, ALLEN, or PW.

## Research limitations and validation required

This is a qualitative competitive survey and palette proposal, not a formal brand-guideline audit or usability study. Some observed brand/app colors are approximate visual estimates. Product interfaces can change by app version, campaign, region, and logged-in state. The initial research synthesis did not preserve a complete bibliography of direct source URLs in the report transcript; therefore, the competitor observations should be rechecked against current official product pages and app screenshots before publication as externally sourced claims.

Before implementation:
- Verify current competitor screenshots and official brand assets.
- Recalculate contrast ratios for every actual text/UI pairing in both themes.
- Run a WCAG 2.2 AA audit on representative screens.
- Review the palette with real syllabus, timetable, progress, and analytics screens.
- Keep this report as design guidance, not as a claim that the app already implements these colors.
