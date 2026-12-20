function ddmm(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function makeSession(id, label, shortLabel, examDays, dates) {
  return Object.freeze({
    id,
    label,
    shortLabel,
    examDays,
    dates: Object.freeze(
      dates.map((date) =>
        Object.freeze({
          id: `${id}-${date}`,
          label,
          session: shortLabel,
          date,
          dateLabel: ddmm(date),
          examDays,
        }),
      ),
    ),
  });
}

export const JEE_MAIN_2027_SESSIONS = Object.freeze([
  makeSession(
    "jee-main-2027-session-1",
    "JEE Main 2027 Session 1",
    "Session 1",
    "20–24 & 28 Jan 2027",
    ["2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23", "2027-01-24", "2027-01-28"],
  ),
  makeSession(
    "jee-main-2027-session-2",
    "JEE Main 2027 Session 2",
    "Session 2",
    "2–7 Apr 2027",
    ["2027-04-02", "2027-04-03", "2027-04-04", "2027-04-05", "2027-04-06", "2027-04-07"],
  ),
]);

export const JEE_MAIN_2027_PRESETS = Object.freeze(
  JEE_MAIN_2027_SESSIONS.flatMap((session) => session.dates),
);
