import { isValidYouTubeId, videoExternalUrl, youtubeEmbedUrl } from "./youtube.js";
import { applyThemeWithInkBleed } from "./inkbleed.js";
import { JEE_MAIN_2027_SESSIONS, JEE_MAIN_2027_PRESETS } from "./exam-presets.js";

const AG = window.AntiGem;

const STORAGE_KEY = "jee_tracker_v1";
const FOCUS_TIMER_KEY = "jee_tracker_focus_timer_v1";
// Deliberately outside the legacy app-state namespace so older mini-app builds cannot erase it.
const STUDY_SESSIONS_KEY = "jee_study_sessions_v1";
const SEED_VIDEOS = [
  { id: "QrTIPL5HvgQ", title: "🧪 Are PYQs Enough for JEE Main Chemistry? Data Breakdown of 470 Questions | JEE MasterClass", url: "https://www.youtube.com/watch?v=QrTIPL5HvgQ", subject: "Chemistry", chapter: "PYQ Strategy", courseIds: ["jee2027"], date: "2026-12-25" },
  { id: "VRUmFRQ0lo8", title: "JEE 2028 Strategy: 17L+ Competition, 120 Target & 3-Phase Roadmap", url: "https://www.youtube.com/watch?v=VRUmFRQ0lo8", subject: "Other", chapter: "Preparation Roadmap", courseIds: ["jee2028"], date: "2026-12-15" },
  { id: "I5HicSOfM-E", title: "🧠 Mind Management for JEE & NEET: Stop Distractions & Build Multi-Hour Focus", url: "https://www.youtube.com/watch?v=I5HicSOfM-E", subject: "Other", chapter: "Mindset & Focus", courseIds: ["jee2027", "jee2028"], date: "2026-12-14" },
  { id: "6fg4qxv2bXQ", title: "⏳ Skip These JEE Time-Trap Chapters When Short on Time! #Shorts", url: "https://www.youtube.com/watch?v=6fg4qxv2bXQ", subject: "Other", chapter: "Study Strategy", courseIds: ["jee2027"], date: "2026-12-14" },
  { id: "PB_s7MnRzEc", title: "🎯 Stalled JEE Mock Scores? 2-Minute Start + Little Notebook Fix #Shorts", url: "https://www.youtube.com/watch?v=PB_s7MnRzEc", subject: "Other", chapter: "Mindset & Focus", courseIds: ["jee2027"], date: "2026-12-14" },
  { id: "gOQjJVunxKI", title: "📊 JEE Main 2027 Maths Strategy: High-Weightage Chapters & Repeated Topics (325 PYQs Data)", url: "https://www.youtube.com/watch?v=gOQjJVunxKI", subject: "Mathematics", chapter: "Strategy", courseIds: ["jee2027"], date: "2026-12-14" },
  { id: "LguDjgY76NQ", title: "🧪 JEE Main Chemistry Strategy (14 Dec Onward) | Complete Roadmap & Chapter Priority", url: "https://www.youtube.com/watch?v=LguDjgY76NQ", subject: "Chemistry", chapter: "Strategy", courseIds: ["jee2027"], date: "2026-12-11" },
  { id: "O55gnGYx0d0", title: "JEE Main 2027 Maths: 7-Week Sprint to Score 50+ Marks! (Jan Attempt)", url: "https://www.youtube.com/watch?v=O55gnGYx0d0", subject: "Mathematics", chapter: "Strategy", courseIds: ["jee2027"], date: "2026-12-07" },
  { id: "OJyBjpCJ-qU", title: "🔥 JEE 2027 Physics Strategy: 5 Secrets That Actually Work 🚀 | JEE MasterClass", url: "https://www.youtube.com/watch?v=OJyBjpCJ-qU", subject: "Physics", chapter: "Strategy", courseIds: ["jee2027"], date: "2026-12-06" },
  { id: "XINWIgxEhIA", title: "JEE 2027🔥Physics, Chemistry & Maths Weightage Chapters REVEALED #JEE2027 #JEE #JEEMains #JEEAdvanced", url: "https://www.youtube.com/watch?v=XINWIgxEhIA", subject: "Other", chapter: "Subject Weightage", courseIds: ["jee2027"], date: "2026-11-30" }
];

const DEFAULT = {
  settings: { theme: "system", dailyTargetMinutes: 180, exams: [] },
  videos: [],
  syllabusProgress: {},
  studySessions: []
};

const NAV = [
  { id: "home", label: "Home" },
  { id: "syllabus", label: "Syllabus" },
  { id: "log", label: "Logs" },
  { id: "pyqs", label: "PYQs" },
  { id: "courses", label: "Courses" },
  { id: "mocks", label: "Mocks", phase: "Phase 3" },
  { id: "planner", label: "Planner", phase: "Phase 4" },
  { id: "videos", label: "Videos" },
  { id: "errors", label: "Mistakes", phase: "Phase 3" },
  { id: "reports", label: "Reports", phase: "Phase 4" },
  { id: "settings", label: "Settings" },
  { id: "about", label: "About" }
];

const COURSES = {
  jee2027: {
    id: "jee2027",
    title: "JEE 2027 Batch",
    badge: "JEE 2027",
    description: "For Class 12 / 1st-year droppers targeting JEE 2027.",
    subjects: [
      { id: "Physics", name: "Physics", icon: "⚛", videoSubject: "Physics", topics: ["Mechanics", "Electrostatics", "Optics", "Modern Physics"] },
      { id: "Chemistry", name: "Chemistry", icon: "⚗", videoSubject: "Chemistry", topics: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"] },
      { id: "Mathematics", name: "Mathematics", icon: "π", videoSubject: "Mathematics", topics: ["Algebra", "Trigonometry", "Calculus", "Coordinate Geometry"] },
      { id: "Common", name: "Common", icon: "✦", videoSubject: "Other", topics: ["Revision plan", "Formula sheet", "Mock tests", "Strategy"] }
    ]
  },
  jee2028: {
    id: "jee2028",
    title: "JEE 2028 Batch",
    badge: "JEE 2028",
    description: "For Class 11 students starting JEE preparation early.",
    subjects: [
      { id: "Physics", name: "Physics", icon: "⚛", videoSubject: "Physics", topics: ["Mechanics", "Thermodynamics", "Electromagnetic Theory", "Modern Physics"] },
      { id: "Chemistry", name: "Chemistry", icon: "⚗", videoSubject: "Chemistry", topics: ["Physical Chemistry", "Organic Chemistry", "Inorganic Chemistry"] },
      { id: "Mathematics", name: "Mathematics", icon: "π", videoSubject: "Mathematics", topics: ["Sets & Relations", "Matrices", "Vectors", "Duality"] },
      { id: "Common", name: "Common", icon: "✦", videoSubject: "Other", topics: ["Revision plan", "Formula sheet", "Mock tests", "Strategy"] }
    ]
  }
};

let activeCourseId = null;
let activeSubjectId = null;
let courseTab = "subjects";
let syllabusSubject = "Physics";
let syllabusClass = "all";
const syllabusOpen = {};

function videosForCourse(courseId) {
  return state.videos.filter(v => Array.isArray(v.courseIds) && v.courseIds.includes(courseId));
}

function videosForSubject(courseId, videoSubject) {
  return videosForCourse(courseId).filter(v => v.subject === videoSubject);
}

function showCourse(courseId) {
  if (!COURSES[courseId]) return;
  activeCourseId = courseId;
  activeSubjectId = null;
  courseTab = "subjects";
  renderCoursePage();
  showPage("course");
}

function showSubject(courseId, subjectId) {
  if (!COURSES[courseId]) return;
  activeCourseId = courseId;
  activeSubjectId = subjectId;
  renderSubjectPage();
  showPage("subject");
}

// ==================== Rendering: Course / Subject / Video cards ====================
function renderCoursePage() {
  const course = COURSES[activeCourseId];
  if (!course) return;
  const band = `<div class="course-band${course.id === "jee2028" ? " band-2028" : ""}">
    <a class="btn small" href="#" data-go="courses">← Courses</a>
    <h2>${escapeHtml(course.title)}</h2>
    <p>${escapeHtml(course.description)}</p>
  </div>`;
  const tabs = `<div class="tabs" role="tablist">
    <button class="tab-btn${courseTab === "subjects" ? " active" : ""}" data-course-tab="subjects" type="button" role="tab" aria-selected="${courseTab === "subjects"}">Subjects</button>
    <button class="tab-btn${courseTab === "schedule" ? " active" : ""}" data-course-tab="schedule" type="button" role="tab" aria-selected="${courseTab === "schedule"}">Schedule</button>
    <button class="tab-btn${courseTab === "notices" ? " active" : ""}" data-course-tab="notices" type="button" role="tab" aria-selected="${courseTab === "notices"}">Notices</button>
  </div>`;
  let content = "";
  if (courseTab === "subjects") {
    const items = course.subjects.map(s => {
      const count = videosForSubject(activeCourseId, s.videoSubject).length;
      return `<a class="course-subject subject-${escapeHtml(s.id.toLowerCase())}" href="#" data-open-subject="${escapeHtml(s.id)}" type="button">
        <span class="subject-icon" aria-hidden="true">${escapeHtml(s.icon || "✦")}</span>
        <h2>${escapeHtml(s.name)}</h2>
        <p class="muted small">${count} video${count === 1 ? "" : "s"}</p>
        <span class="course-cta">Open →</span>
      </a>`;
    }).join("");
    content = `<div class="grid cols-2">${items}</div>`;
  }
  if (courseTab === "schedule") {
    const withDates = videosForCourse(activeCourseId)
      .filter(v => v.date)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    if (withDates.length === 0) {
      content = `<section class="card"><h2>No scheduled videos yet</h2><p class="card-sub">Videos with an upload date appear here, newest first.</p></section>`;
    } else {
      const groups = [];
      for (const v of withDates) {
        let group = groups.find(g => g.date === v.date);
        if (!group) { group = { date: v.date, items: [] }; groups.push(group); }
        group.items.push(v);
      }
      content = groups.map(g => `<section class="card"><h2>${escapeHtml(fmtDay(g.date))}</h2>${g.items.map(renderVideoCard).join("")}</section>`).join("");
    }
  }
  if (courseTab === "notices") {
    content = `<section class="card"><h2>Notices</h2><p class="card-sub">Batch announcements and schedule changes will show up here.</p><div class="empty-state"><div class="empty-glyph" aria-hidden="true">✦</div><h3>No notices yet</h3><p>Batch announcements and schedule changes will show up here.</p></div></section>`;
  }
  const el = document.getElementById("courseTabContent");
  if (!el) return;
  el.innerHTML = band + tabs + content;
  // Tab and subject clicks are handled by the delegated listeners in bind().
  // Do not attach direct listeners here: they fire together on the same click
  // and the re-render corrupts the second handler (tabs lag one step behind).
}

function renderSubjectPage() {
  const course = COURSES[activeCourseId];
  const subject = course && course.subjects.find(s => s.id === activeSubjectId);
  if (!course || !subject) return;
  const band = `<div class="course-band${course.id === "jee2028" ? " band-2028" : ""}">
    <a class="btn small" href="#" data-go-course-back="1">← Back</a>
    <h2>${escapeHtml(subject.icon)} ${escapeHtml(subject.name)} <span style="opacity: 0.8; font-size: 14px">· ${escapeHtml(course.badge)}</span></h2>
  </div>`;
  const el = document.getElementById("subjectVideoList");
  if (!el) return;
  const items = videosForSubject(activeCourseId, subject.videoSubject);
  if (items.length === 0) {
    el.innerHTML = band + `<section class="card"><h2>No ${escapeHtml(subject.name)} videos yet</h2><p class="card-sub">Videos for ${escapeHtml(course.badge)} ${escapeHtml(subject.name)} will appear here as they are uploaded.</p></section>`;
    return;
  }
  el.innerHTML = band + items.map(renderVideoCard).join("");
}

function thumbUrl(id) {
  // Bundled posters for the curated list (work offline, no network needed).
  return "thumbs/" + encodeURIComponent(id) + ".jpg";
}

function thumbButton(v) {
  const embedUrl = youtubeEmbedUrl(v.id);
  if (!embedUrl) {
    // Not a valid YouTube id: never build an iframe from it. Keep the
    // thumbnail and the external link as a graceful fallback.
    return `<div class="video-thumb video-thumb-fallback" role="img" aria-label="Thumbnail for ${escapeHtml(v.title)}">
    <img src="${thumbUrl(v.id)}" alt="" loading="lazy">
  </div>`;
  }
  return `<button class="video-thumb" type="button" data-play-video="${escapeHtml(v.id)}" aria-label="Play in JEE Tracker: ${escapeHtml(v.title)}">
    <img src="${thumbUrl(v.id)}" alt="" loading="lazy">
    <span class="play-badge" aria-hidden="true">▶</span>
  </button>`;
}

function renderVideoCard(v) {
  const subj = v.subject === "Other" ? "Common" : v.subject;
  const subjSlug = v.subject === "Other" ? "common" : v.subject.toLowerCase();
  const watchUrl = videoExternalUrl(v.url, v.id);
  const externalLink = watchUrl
    ? `<a class="btn small" href="${escapeHtml(watchUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeHtml(v.title)} on YouTube (opens in a new tab)"><span>Open on YouTube</span><svg class="external-link-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg></a>`
    : "";
  return `<div class="video-card subject-${subjSlug}">
    ${thumbButton(v)}
    <div class="video-head">
      <div>
        <h2>${escapeHtml(v.title)}</h2>
        <p class="video-meta">
          <span class="subject-chip subject-${subjSlug}">${escapeHtml(subj)}</span>
          ${v.chapter ? `<span>• ${escapeHtml(v.chapter)}</span>` : ""}
          ${v.date ? `<span>• ${escapeHtml(fmtDay(v.date))}</span>` : ""}
        </p>
      </div>
      <div class="video-actions">
        ${externalLink}
      </div>
    </div>
  </div>`;
}


// ==================== Data layer ====================
function mergeSeedVideos(videos) {
  const byId = new Set();
  const merged = [];
  for (const video of videos) {
    if (!video || !video.id || byId.has(video.id)) continue;
    byId.add(video.id);
    merged.push(video);
  }
  for (const seed of SEED_VIDEOS) {
    if (!byId.has(seed.id)) {
      byId.add(seed.id);
      merged.push({ ...seed, curated: true });
    }
  }
  return merged.map(v => ({ ...v, curated: !!v.curated || SEED_VIDEOS.some(s => s.id === v.id) }));
}

function isRealStudyDate(value) {
  if (typeof value !== "string") return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function normalizeStudySessions(value) {
  if (!Array.isArray(value)) return [];
  return value.filter(item => item && typeof item === "object" && !Array.isArray(item)
    && typeof item.id === "string" && item.id.trim()
    && typeof item.date === "string" && isRealStudyDate(item.date)
    && ["Physics", "Chemistry", "Mathematics", "Other"].includes(item.subject)
    && typeof item.durationMinutes === "number" && Number.isInteger(item.durationMinutes)
    && item.durationMinutes >= 1 && item.durationMinutes <= 1440
    && (item.topic === undefined || typeof item.topic === "string")
    && (item.note === undefined || typeof item.note === "string")
    && (item.kind === undefined || item.kind === "manual" || item.kind === "focus")
    && (item.createdAt === undefined || (typeof item.createdAt === "string" && !Number.isNaN(Date.parse(item.createdAt))))
  ).slice(0, 2000).map(item => ({
    id: item.id.trim().slice(0, 100), date: item.date, subject: item.subject,
    topic: typeof item.topic === "string" ? item.topic.trim().slice(0, 120) : "",
    durationMinutes: item.durationMinutes,
    note: typeof item.note === "string" ? item.note.trim().slice(0, 500) : "",
    kind: item.kind === "focus" ? "focus" : "manual",
    createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date(Date.UTC(Number(item.date.slice(0,4)), Number(item.date.slice(5,7))-1, Number(item.date.slice(8,10)), 12)).toISOString()
  }));
}

function readStudySessions(legacyValue = []) {
  try {
    const raw = localStorage.getItem(STUDY_SESSIONS_KEY);
    if (raw !== null) return normalizeStudySessions(JSON.parse(raw));
    const migrated = normalizeStudySessions(legacyValue);
    if (migrated.length) localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(migrated));
    return migrated;
  } catch {
    return normalizeStudySessions(legacyValue);
  }
}

function persistStudySessions(sessions) {
  try {
    localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(sessions));
    return true;
  } catch {
    return false;
  }
}

function validateImportedStudySessions(value) {
  if (!Array.isArray(value) || value.length > 2000) throw new Error("Backup study history must be a list of at most 2,000 entries.");
  const normalized = normalizeStudySessions(value);
  if (normalized.length !== value.length) throw new Error("The backup contains invalid study history. Nothing was changed.");
  const ids = new Set(normalized.map(item => item.id));
  if (ids.size !== normalized.length) throw new Error("The backup contains duplicate study-session IDs. Nothing was changed.");
  return normalized;
}

function localDateISO(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatStudyDate(date) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));
}

function loadFocusTimer() {
  const fresh = { durationMinutes: 25, remainingSeconds: 25 * 60, deadline: null, subject: "Physics", intervalId: null, completing: false };
  try {
    const raw = localStorage.getItem(FOCUS_TIMER_KEY);
    if (!raw) return fresh;
    const value = JSON.parse(raw);
    const durationMinutes = value?.durationMinutes === 50 ? 50 : 25;
    const subject = ["Physics", "Chemistry", "Mathematics", "Other"].includes(value?.subject) ? value.subject : "Physics";
    const deadline = Number.isFinite(value?.deadline) && value.deadline > 0 ? value.deadline : null;
    const storedRemaining = Number(value?.remainingSeconds);
    const remainingSeconds = deadline
      ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
      : Number.isFinite(storedRemaining)
        ? Math.max(0, Math.min(durationMinutes * 60, storedRemaining))
        : durationMinutes * 60;
    return { durationMinutes, remainingSeconds, deadline, subject, intervalId: null, completing: false };
  } catch {
    return fresh;
  }
}

function persistFocusTimer() {
  try {
    const { durationMinutes, remainingSeconds, deadline, subject } = focusTimer;
    localStorage.setItem(FOCUS_TIMER_KEY, JSON.stringify({ durationMinutes, remainingSeconds, deadline, subject }));
  } catch {
    // The timer remains usable for this page session if storage is unavailable.
  }
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...structuredClone(DEFAULT), videos: mergeSeedVideos([]), studySessions: readStudySessions([]) };
    const parsed = JSON.parse(raw);
    const videos = Array.isArray(parsed?.videos) ? parsed.videos.filter(v => v && typeof v === "object").map(v => ({
      id: String(v.id || uid()),
      title: String(v.title || "").trim(),
      url: String(v.url || "").trim(),
      subject: ["Physics","Chemistry","Mathematics","Other"].includes(v.subject) ? v.subject : "Other",
      chapter: String(v.chapter || "").trim(),
      courseIds: Array.isArray(v.courseIds)
        ? v.courseIds.filter(c => c === "jee2027" || c === "jee2028")
        : (v.courseId === "jee2027" || v.courseId === "jee2028" ? [v.courseId] : []),
      date: typeof v.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.date) ? v.date : ""
    })).filter(v => v.title && v.url && youtubeId(v.url)) : [];
    return {
      settings: {
        theme: ["system", "light", "dark"].includes(parsed?.settings?.theme) ? parsed.settings.theme : "system",
        dailyTargetMinutes: clampInt(parsed?.settings?.dailyTargetMinutes, 5, 600, 180),
        exams: Array.isArray(parsed?.settings?.exams) ? parsed.settings.exams.filter(validExam).map(e => ({ id: String(e.id || uid()), label: String(e.label || ""), date: String(e.date || "") })) : []
      },
      videos: mergeSeedVideos(videos),
      syllabusProgress: sanitizeSyllabusProgress(parsed?.syllabusProgress),
      studySessions: readStudySessions(parsed?.studySessions)
    };
  } catch {
    return { ...structuredClone(DEFAULT), videos: mergeSeedVideos([]), studySessions: readStudySessions([]) };
  }
}

function save(state) {
  try {
    const { studySessions: _studySessions, ...persistedState } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedState));
  } catch {
    // storage full or unavailable: ignore (toast handled elsewhere)
  }
}

// ==================== Utilities ====================
let storageWarned = false;
function showToast(message, { action = null, warning = false, durationMs = null } = {}) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const el = document.createElement("div");
  el.className = "toast" + (warning ? " warning" : "");
  el.setAttribute("role", "status");
  const text = document.createElement("span");
  text.textContent = message;
  el.appendChild(text);
  if (action) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toast-action";
    btn.textContent = action.label;
    btn.addEventListener("click", () => { action.run(); el.remove(); });
    el.appendChild(btn);
  }
  const close = document.createElement("button");
  close.type = "button";
  close.className = "toast-close";
  close.textContent = "✕";
  close.setAttribute("aria-label", "Dismiss");
  close.addEventListener("click", () => el.remove());
  el.appendChild(close);
  stack.appendChild(el);
  let t = null;
  if (durationMs !== null) {
    t = setTimeout(() => { stack.innerHTML = ""; }, durationMs);
  } else {
    t = setTimeout(() => { stack.innerHTML = ""; }, action ? 8000 : 4000);
  }
}

async function confirmNative(title, message, confirmLabel = "Confirm", destructive = true) {
  const native = window.AntiGem?.ui?.confirm;
  if (typeof native === "function") {
    return native({ title, message, ok: confirmLabel, cancel: "Cancel", destructive });
  }
  return window.confirm(`${title}\n\n${message}`);
}

function debounce(fn, ms) {
  let timer = null;
  return (...args) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

function uid() { return "id_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
function sanitizeSyllabusProgress(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out = {};
  for (const [key, done] of Object.entries(value)) {
    if (typeof key === "string" && done === true) out[key] = true;
  }
  return out;
}
function syllabusKey(chapterId, topicName, subtopic) { return chapterId + "|" + topicName + "|" + subtopic; }
function syllabusKeys(chapter) {
  const keys = [];
  for (const topic of chapter.topics) {
    for (const subtopic of topic.subtopics) keys.push(syllabusKey(chapter.id, topic.name, subtopic));
  }
  return keys;
}
function countDone(keys) {
  let n = 0;
  for (const k of keys) if (state.syllabusProgress[k]) n++;
  return n;
}
function clampInt(v, min, max, fallback) { const n = Number(v); if (!Number.isFinite(n)) return fallback; return Math.min(max, Math.max(min, Math.trunc(n))); }
function validExam(e) { return e && typeof e === "object" && typeof e.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && isRealDate(e.date); }
function isRealDate(s) { const [y,m,d]=s.split("-").map(Number); const dt=new Date(y,m-1,d); return dt.getFullYear()===y && dt.getMonth()===m-1 && dt.getDate()===d; }
function escapeHtml(s) { return String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;"); }
function daysLeft(iso) {
  const [y,m,d]=iso.split("-").map(Number);
  const target = new Date(y,m-1,d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86400000);
}
function fmtDate(iso) {
  if (!isRealDate(iso)) return iso;
  const [y,m,d]=iso.split("-").map(Number);
  return new Date(y,m-1,d).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"});
}
function fmtDay(iso) {
  if (!isRealDate(iso)) return iso;
  const [y,m,d]=iso.split("-").map(Number);
  return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:"short",year:"numeric",month:"short",day:"numeric"});
}
function fmtMinutes(mins) {
  const h = Math.floor(mins/60), m = mins % 60;
  if (m===0) return `${h}h`;
  if (h===0) return `${m}m`;
  return `${h}h ${m}m`;
}
function youtubeId(rawUrl) {
  const candidate = youtubeIdCandidate(rawUrl);
  return isValidYouTubeId(candidate) ? candidate : null;
}
function youtubeIdCandidate(rawUrl) {
  let url = String(rawUrl||"").trim();
  if (!url) return null;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./,"");
    if (host === "youtu.be") return u.pathname.split("/")[1] || null;
    if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
      if (u.pathname === "/watch") return u.searchParams.get("v");
      const m = u.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/);
      return m ? m[1] : null;
    }
  } catch {}
  return null;
}

// ==================== State & navigation ====================

async function refreshRemoteVideoCatalog() {
  try {
    const response = await fetch(new URL("./videos.json", import.meta.url), { cache: "no-store" });
    if (!response.ok) return;
    const catalog = await response.json();
    if (!catalog || !Array.isArray(catalog.videos)) return;
    const remote = catalog.videos.filter(v =>
      v && typeof v.id === "string" && /^[A-Za-z0-9_-]{11}$/.test(v.id) &&
      typeof v.title === "string" && v.title.trim() &&
      typeof v.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.date)
    ).map(v => ({
      id: v.id,
      title: v.title.trim(),
      url: "https://www.youtube.com/watch?v=" + v.id,
      subject: ["Physics", "Chemistry", "Mathematics", "Other"].includes(v.subject) ? v.subject : "Other",
      chapter: typeof v.chapter === "string" ? v.chapter : "Auto-synced",
      courseIds: Array.isArray(v.courseIds) ? v.courseIds.filter(c => c === "jee2027" || c === "jee2028") : ["jee2027", "jee2028"],
      date: v.date
    }));
    const previousCount = state.videos.length;
    state.videos = mergeSeedVideos([...remote, ...state.videos]);
    if (state.videos.length !== previousCount) {
      save(state);
      renderHome();
      renderVideos();
      renderCoursePage();
      if (activePage === "subject") renderSubjectPage();
    }
  } catch {
    // The last successful catalogue is already part of the locally saved state.
  }
}

let state = load();
let activePage = "home";
const focusTimer = loadFocusTimer();
let appliedTheme = null;

function resolveCurrentTheme() {
  const mode = state.settings.theme;
  const dark = mode === "dark" || (mode === "system" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return dark ? "dark" : "light";
}

function setThemeAttribute(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function applyTheme(animate = false, origin) {
  const next = resolveCurrentTheme();
  if (next === appliedTheme) return;
  const firstApply = appliedTheme === null;
  appliedTheme = next;
  if (!animate || firstApply) {
    setThemeAttribute(next);
    return;
  }
  applyThemeWithInkBleed(next, origin, setThemeAttribute);
}

function showPage(id) {
  activePage = id;
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === "page-" + id));
  const navId = (id === "course" || id === "subject") ? "courses" : id;
  document.querySelectorAll("[data-go]").forEach(btn => {
    if (btn.classList.contains("nav-btn")) btn.classList.toggle("active", btn.dataset.go === navId);
  });
  document.querySelectorAll(".drawer-link").forEach(a => a.classList.toggle("active", a.dataset.go === navId));
  let title = "Home";
  const item = NAV.find(n => n.id === id);
  if (item) title = item.label;
  if (id === "account") title = "Account";
  if (id === "course" && activeCourseId && COURSES[activeCourseId]) title = COURSES[activeCourseId].title;
  if (id === "subject" && activeCourseId && activeSubjectId) {
    const course = COURSES[activeCourseId];
    const subject = course && course.subjects.find(s => s.id === activeSubjectId);
    if (subject) title = subject.name;
  }
  document.getElementById("pageTitle").textContent = title;
  closeDrawer();
  window.scrollTo({ top: 0, behavior: "instant" });
  if (id === "home") renderHome();
  if (id === "courses") renderCourses();
  if (id === "videos") renderVideos();
  if (id === "settings") renderSettings();
  if (id === "syllabus") renderSyllabus();
  if (id === "course") renderCoursePage();
  if (id === "subject") renderSubjectPage();
  if (id === "account") renderAccount();
  if (id === "log") renderLogPage();
}

function openDrawer() {
  document.getElementById("drawer").classList.add("open");
  document.getElementById("drawer").setAttribute("aria-hidden","false");
  document.getElementById("drawerBackdrop").hidden = false;
  document.getElementById("menuBtn").setAttribute("aria-expanded","true");
}
function closeDrawer() {
  document.getElementById("drawer").classList.remove("open");
  document.getElementById("drawer").setAttribute("aria-hidden","true");
  document.getElementById("drawerBackdrop").hidden = true;
  document.getElementById("menuBtn").setAttribute("aria-expanded","false");
}
function buildDrawer() {
  const el = document.getElementById("drawerLinks");
  el.innerHTML = NAV.map(item => `
    <a href="#" class="drawer-link ${item.id===activePage?"active":""}" data-go="${item.id}">
      <span>${escapeHtml(item.label)}</span>
      ${item.phase ? `<span class="phase">${escapeHtml(item.phase)}</span>` : ""}
    </a>
  `).join("");
  el.querySelectorAll("[data-go]").forEach(a => a.addEventListener("click", (e) => { e.preventDefault(); showPage(a.dataset.go); }));
}

// ==================== Rendering: Home ====================
function renderHome() {
  const el = document.getElementById("homeContent");
  if (!el) return;
  const exams = [...state.settings.exams].sort((a,b)=>a.date.localeCompare(b.date));

  // Hero: next exam or empty state
  let hero;
  const nextExam = exams.find(ex => daysLeft(ex.date) >= 0) ?? exams[0];
  if (exams.length === 0) {
    hero = `<section class="hero">
      <p class="hero-label">Exam countdown</p>
      <h2 class="hero-exam">No exam date yet</h2>
      <p class="hero-date">Add your exam to see a live countdown here.</p>
      <a class="btn primary" href="#" data-go-home>Add exam date</a>
    </section>`;
  } else {
    const d = daysLeft(nextExam.date);
    hero = `<section class="hero">
      <p class="hero-label">Next exam</p>
      <h2 class="hero-exam">${escapeHtml(nextExam.label || "Exam")}</h2>
      ${d >= 0 ? `<p class="hero-days">${d}<span class="hero-days-unit">days to go</span></p>` : `<p class="hero-days">Exam day passed</p>`}
      <p class="hero-date">${escapeHtml(fmtDate(nextExam.date))}</p>
      <a class="btn primary" href="#" data-go-home>Manage exams</a>
    </section>`;
  }

  // Stat cards
  const statTarget = fmtMinutes(state.settings.dailyTargetMinutes);
  const statVideos = String(state.videos.length);
  const statExams = String(exams.length);
  const stats = `
  <div class="stat-grid">
    <div class="stat-card" style="--stat-color: var(--accent);">
      <p class="stat-label">Daily target</p>
      <p class="stat-num">${escapeHtml(statTarget)}</p>
    </div>
    <div class="stat-card" style="--stat-color: var(--chemistry);">
      <p class="stat-label">Videos saved</p>
      <p class="stat-num">${escapeHtml(statVideos)}</p>
    </div>
    <div class="stat-card" style="--stat-color: var(--mathematics);">
      <p class="stat-label">Exams</p>
      <p class="stat-num">${escapeHtml(statExams)}</p>
    </div>
  </div>`;

  // Exam countdown table panel (only when >1 exam)
  let tablePanel = "";
  if (exams.length > 1) {
    const rows = exams.map(ex => {
      const d = daysLeft(ex.date);
      return `<tr><td>${escapeHtml(ex.label || "Exam")}</td><td>${escapeHtml(fmtDate(ex.date))}</td><td>${d >= 0 ? d + " days" : "Passed"}</td></tr>`;
    }).join("");
    tablePanel = `<section class="card">
      <h2>Exam countdown</h2>
      <p class="card-sub">Days left for each exam, computed from today's date.</p>
      <div class="table-wrap"><table class="table">
        <thead><tr><th>Exam</th><th>Date</th><th>Days left</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
    </section>`;
  }

  // Study library panel
  const libPanel = `<section class="card">
      <h2>Study library</h2>
      <p class="card-sub">Your videos and study material.</p>
      <p class="muted" style="margin-top:0;"><strong>${state.videos.length}</strong> video${state.videos.length === 1 ? "" : "s"} in your library.</p>
      <div class="row" style="margin-top:8px">
        <a class="btn primary" href="#" data-go="videos">Open videos</a>
        <a class="btn" href="#" data-go="courses">Courses</a>
        <a class="btn" href="#" data-go="log">Study log</a>
      </div>
    </section>`;

  // Quick actions panel
  const quickPanel = `<section class="card">
      <h2>Quick actions</h2>
      <div class="row" style="margin-top:8px">
        <a class="btn" href="#" data-go="settings">Settings</a>
        <a class="btn" href="#" data-go="planner">Planner</a>
        <a class="btn" href="#" data-go="mocks">Mocks</a>
      </div>
    </section>`;

  el.innerHTML = hero + stats + tablePanel + libPanel + quickPanel;
  el.querySelectorAll('[data-go-home]').forEach(a => a.addEventListener("click", (e)=>{e.preventDefault(); showPage("settings");}));
  el.querySelectorAll("[data-go]").forEach(a => {
    a.addEventListener("click", (e)=>{ e.preventDefault(); showPage(a.dataset.go); });
  });
}


// ==================== Rendering: Study log and focus timer ====================
function formatStudyDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return hours ? `${hours} h${mins ? ` ${mins} min` : ""}` : `${mins} min`;
}

function formatFocusClock(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function getTodayStudySessions() {
  const today = localDateISO();
  return state.studySessions.filter(session => session.date === today);
}

function renderLogPage({ preserveDraft = true } = {}) {
  const root = document.getElementById("logContent");
  if (!root) return;
  const existingForm = preserveDraft ? root.querySelector("#studyLogForm") : null;
  const draft = existingForm ? Object.fromEntries(new FormData(existingForm).entries()) : null;
  const today = localDateISO();
  const todaySessions = getTodayStudySessions();
  const todayMinutes = todaySessions.reduce((sum, session) => sum + session.durationMinutes, 0);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  const weekStartISO = localDateISO(weekStart);
  const weekMinutes = state.studySessions.filter(session => session.date >= weekStartISO && session.date <= today).reduce((sum, session) => sum + session.durationMinutes, 0);
  const subjects = ["Physics", "Chemistry", "Mathematics", "Other"];
  const rows = state.studySessions.slice(0, 12).map(session => `<article class="study-session-row">
    <div class="study-session-main"><strong>${escapeHtml(session.topic || session.subject)}</strong><span>${escapeHtml(session.subject)} · ${escapeHtml(formatStudyDate(session.date))}${session.kind === "focus" ? " · Focus timer" : ""}</span>${session.note && session.kind !== "focus" ? `<small>${escapeHtml(session.note)}</small>` : ""}</div>
    <strong class="study-session-duration">${formatStudyDuration(session.durationMinutes)}</strong>
  </article>`).join("");
  const breakdown = subjects.map(subject => {
    const minutes = todaySessions.filter(session => session.subject === subject).reduce((sum, session) => sum + session.durationMinutes, 0);
    const pct = todayMinutes ? Math.round(minutes / todayMinutes * 100) : 0;
    return `<div class="subject-time-row"><span>${subject}</span><div class="subject-time-track"><span style="width:${pct}%"></span></div><strong>${formatStudyDuration(minutes)}</strong></div>`;
  }).join("");
  const remaining = focusTimer.deadline ? Math.max(0, Math.ceil((focusTimer.deadline - Date.now()) / 1000)) : focusTimer.remainingSeconds;
  root.innerHTML = `
    <div class="study-log-intro"><div><p class="eyebrow">YOUR DAILY PRACTICE</p><h2>Make every session count.</h2><p class="muted">Record what you studied and keep the work on this device.</p></div><span class="study-log-date">${escapeHtml(fmtDate(today))}</span></div>
    <div class="study-summary-grid">
      <div class="study-summary-card"><span>Today</span><strong>${formatStudyDuration(todayMinutes)}</strong><small>${todaySessions.length} session${todaySessions.length === 1 ? "" : "s"}</small></div>
      <div class="study-summary-card"><span>Last 7 days</span><strong>${formatStudyDuration(weekMinutes)}</strong><small>Rolling weekly total</small></div>
      <div class="study-summary-card"><span>Daily target</span><strong>${Math.round(todayMinutes / state.settings.dailyTargetMinutes * 100)}%</strong><small>Of your ${state.settings.dailyTargetMinutes}-minute target</small></div>
    </div>
    <div class="study-log-columns">
      <section class="card focus-card"><div class="study-section-heading"><div><p class="eyebrow">FOCUS TIMER</p><h2>One block at a time</h2></div><span class="focus-tag">${focusTimer.durationMinutes} min</span></div>
        <div class="focus-clock" id="focusTimeLeft" role="timer" aria-live="off">${formatFocusClock(remaining)}</div>
        <p class="muted focus-caption">Your timer continues across refreshes. A completed focus block is added to your study log automatically.</p>
        <label class="field"><span>Study subject</span><select class="select" id="focusSubject" ${focusTimer.deadline ? "disabled" : ""}>${subjects.map(subject => `<option value="${subject}"${focusTimer.subject === subject ? " selected" : ""}>${subject}</option>`).join("")}</select></label>
        <div class="focus-presets"><button class="btn${focusTimer.durationMinutes === 25 ? " primary" : ""}" type="button" data-focus-length="25" ${focusTimer.deadline ? "disabled" : ""}>25 minutes</button><button class="btn${focusTimer.durationMinutes === 50 ? " primary" : ""}" type="button" data-focus-length="50" ${focusTimer.deadline ? "disabled" : ""}>50 minutes</button></div>
        <div class="focus-actions"><button class="btn primary" type="button" data-focus-action="${focusTimer.deadline ? "pause" : "start"}">${focusTimer.deadline ? "Pause" : remaining === focusTimer.durationMinutes * 60 ? "Start focus" : "Resume"}</button><button class="btn" type="button" data-focus-action="reset">Reset</button></div>
      </section>
      <section class="card"><p class="eyebrow">MANUAL ENTRY</p><h2>Log a study session</h2><p class="card-sub">Add time spent in class, practice, revision or self-study.</p>
        <form class="study-entry-form" id="studyLogForm">
          <label class="field"><span>Date</span><input class="input" type="date" name="date" value="${today}" max="${today}" required></label>
          <label class="field"><span>Subject</span><select class="select" name="subject">${subjects.map(subject => `<option>${subject}</option>`).join("")}</select></label>
          <label class="field"><span>Topic or chapter</span><input class="input" name="topic" maxlength="120" placeholder="e.g. Rotational motion"></label>
          <label class="field"><span>Duration (minutes)</span><input class="input" name="duration" type="number" min="1" max="1440" value="45" required></label>
          <label class="field"><span>Note (optional)</span><textarea class="input study-note" name="note" maxlength="500" rows="2" placeholder="What did you complete?"></textarea></label>
          <button class="btn primary" type="submit">Save study session</button>
        </form>
      </section>
    </div>
    <section class="card study-breakdown"><div class="study-section-heading"><div><p class="eyebrow">TODAY</p><h2>Time by subject</h2></div><span class="muted">${formatStudyDuration(todayMinutes)} total</span></div>${breakdown}</section>
    <section class="card"><div class="study-section-heading"><div><p class="eyebrow">HISTORY</p><h2>Recent sessions</h2></div><span class="muted">${state.studySessions.length} saved</span></div>${rows ? `<div class="study-session-list">${rows}</div>` : `<div class="study-empty"><strong>Your first session starts here.</strong><p>Log your study time or complete a focus block to build your history.</p></div>`}</section>
    <p class="study-local-note">Your study history is stored locally and included in device backups. It is not synced to an account or cloud.</p>`;
  if (draft) {
    for (const [name, value] of Object.entries(draft)) {
      const field = root.querySelector(`[name="${name}"]`);
      if (field) field.value = String(value);
    }
  }
}

async function recordStudySession({ id = uid(), date, subject, topic = "", durationMinutes, note = "", kind = "manual" }) {
  const duration = Number(durationMinutes);
  if (!isRealStudyDate(date) || date > localDateISO() || !["Physics", "Chemistry", "Mathematics", "Other"].includes(subject) || !Number.isInteger(duration) || duration < 1 || duration > 1440) {
    showToast("Enter a valid date, subject and duration.", { warning: true });
    return false;
  }
  const session = { id: String(id).slice(0, 100), date, subject, topic: String(topic).trim().slice(0, 120), durationMinutes: duration, note: String(note).trim().slice(0, 500), kind, createdAt: new Date().toISOString() };
  const commit = () => {
    const latest = readStudySessions(state.studySessions);
    if (latest.some(item => item.id === session.id)) { state.studySessions = latest; return true; }
    const next = [session, ...latest].slice(0, 2000);
    if (!persistStudySessions(next)) return false;
    state.studySessions = next;
    return true;
  };
  try {
    const saved = navigator.locks
      ? await navigator.locks.request("jee-tracker-study-sessions", { mode: "exclusive" }, commit)
      : commit();
    if (!saved) showToast("Couldn’t save this study session. Your timer is kept so you can retry.", { warning: true });
    return saved;
  } catch {
    showToast("Couldn’t save this study session. Your timer is kept so you can retry.", { warning: true });
    return false;
  }
}

function stopFocusInterval() {
  if (focusTimer.intervalId !== null) window.clearInterval(focusTimer.intervalId);
  focusTimer.intervalId = null;
}

async function updateFocusTimer() {
  const deadline = focusTimer.deadline;
  const remaining = deadline ? Math.max(0, Math.ceil((deadline - Date.now()) / 1000)) : focusTimer.remainingSeconds;
  const display = document.getElementById("focusTimeLeft");
  if (display) display.textContent = formatFocusClock(remaining);
  if (deadline && remaining <= 0) {
    stopFocusInterval();
    if (focusTimer.completing) return;
    focusTimer.completing = true;
    const durationMinutes = focusTimer.durationMinutes;
    const subject = focusTimer.subject;
    const saved = await recordStudySession({
      id: `focus-${Math.trunc(deadline)}`,
      date: localDateISO(new Date(deadline)),
      subject, topic: "Focus timer", durationMinutes,
      note: "Completed focus session", kind: "focus"
    });
    focusTimer.completing = false;
    if (saved) {
      focusTimer.deadline = null;
      focusTimer.remainingSeconds = 0;
      persistFocusTimer();
      showToast(`${durationMinutes}-minute focus session saved.`);
      renderLogPage();
      renderHome();
    } else {
      persistFocusTimer();
      showToast("The completed focus block is still pending. Retry saving it.", {
        warning: true,
        action: { label: "Retry", run: () => { void updateFocusTimer(); } }
      });
    }
  }
}

function startFocusTimer() {
  if (focusTimer.remainingSeconds <= 0) focusTimer.remainingSeconds = focusTimer.durationMinutes * 60;
  focusTimer.deadline = Date.now() + focusTimer.remainingSeconds * 1000;
  persistFocusTimer();
  stopFocusInterval();
  focusTimer.intervalId = window.setInterval(updateFocusTimer, 1000);
  renderLogPage();
}

function pauseFocusTimer() {
  if (focusTimer.deadline && focusTimer.deadline <= Date.now()) { void updateFocusTimer(); return; }
  if (focusTimer.deadline) focusTimer.remainingSeconds = Math.max(0, Math.ceil((focusTimer.deadline - Date.now()) / 1000));
  focusTimer.deadline = null;
  persistFocusTimer();
  stopFocusInterval();
  renderLogPage();
}

function resetFocusTimer() {
  if (focusTimer.deadline && focusTimer.deadline <= Date.now()) { void updateFocusTimer(); return; }
  focusTimer.deadline = null;
  focusTimer.remainingSeconds = focusTimer.durationMinutes * 60;
  persistFocusTimer();
  stopFocusInterval();
  renderLogPage();
}

// ==================== Rendering: Syllabus ====================
const SYLLABUS_COLORS = { Physics: "var(--physics)", Chemistry: "var(--chemistry)", Mathematics: "var(--mathematics)" };
const SYLLABUS_INK = { Physics: "var(--physics-ink)", Chemistry: "var(--chemistry-ink)", Mathematics: "var(--mathematics-ink)" };

function subjectSlug(name) {
  return name === "Common" || name === "Other" ? "common" : String(name).toLowerCase();
}

function renderSyllabus() {
  const el = document.getElementById("syllabusContent");
  const data = window.SYLLABUS;
  const meta = window.SYLLABUS_META;
  if (!el || !data) return;
  const subject = data.find(s => s.name === syllabusSubject) || data[0];
  const color = SYLLABUS_COLORS[subject.name] || "var(--accent)";
  const ink = SYLLABUS_INK[subject.name] || "var(--accent-contrast)";
  const chapters = subject.chapters.filter(c => syllabusClass === "all" || c.classLevel === syllabusClass);
  const totalTopics = chapters.reduce((n, c) => n + c.topics.length, 0);
  const allKeys = chapters.flatMap(syllabusKeys);
  const totalSubtopics = allKeys.length;
  const totalDone = countDone(allKeys);
  const overallPct = totalSubtopics === 0 ? 0 : Math.round((totalDone / totalSubtopics) * 100);

  const subjectTabs = `<div class="tabs" role="tablist" aria-label="Syllabus subject">
    ${data.map(s => `<button type="button" role="tab" aria-selected="${s.name === subject.name}" class="tab-btn subject-${subjectSlug(s.name)}${s.name === subject.name ? " active" : ""}" data-syllabus-subject="${escapeHtml(s.name)}" style="${s.name === subject.name ? `background:${SYLLABUS_COLORS[s.name]};border-color:${SYLLABUS_COLORS[s.name]};color:${SYLLABUS_INK[s.name]}` : ""}">${escapeHtml(s.name)}</button>`).join("")}
  </div>`;

  const classTabs = `<div class="tabs" role="tablist" aria-label="Class level">
    ${["all", "11", "12"].map(level => `<button type="button" role="tab" aria-selected="${syllabusClass === level}" class="tab-btn${syllabusClass === level ? " active" : ""}" data-syllabus-class="${level}">${level === "all" ? "All classes" : "Class " + level}</button>`).join("")}
  </div>`;

  const chapterCards = chapters.map(ch => {
    const open = Boolean(syllabusOpen[subject.name + ":" + ch.id]);
    const keys = syllabusKeys(ch);
    const done = countDone(keys);
    const total = keys.length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    const topicsHtml = ch.topics.map(t => `<div class="syllabus-topic">
      <div class="syllabus-topic-name">${escapeHtml(t.name)}</div>
      <ul class="subtopic-list">
        ${t.subtopics.map(st => {
          const key = syllabusKey(ch.id, t.name, st);
          const checked = Boolean(state.syllabusProgress[key]);
          return `<li><label class="subtopic${checked ? " done" : ""}" style="--subject:${color}">
            <input type="checkbox" data-syllabus-check="${escapeHtml(key)}"${checked ? " checked" : ""}>
            <span>${escapeHtml(st)}</span>
          </label></li>`;
        }).join("")}
      </ul>
    </div>`).join("");
    return `<div class="card syllabus-card">
      <button type="button" class="syllabus-chapter" data-syllabus-chapter="${escapeHtml(ch.id)}" aria-expanded="${open}">
        <div class="syllabus-chapter-main">
          <div class="syllabus-chapter-head">
            <span class="subject-chip" style="--subject:${color}">${escapeHtml(ch.id)}</span>
            <strong class="syllabus-chapter-name">${escapeHtml(ch.name)}</strong>
          </div>
          <div class="muted small">${ch.topics.length} topic${ch.topics.length === 1 ? "" : "s"} · ${total} subtopic${total === 1 ? "" : "s"}</div>
          ${ch.note ? `<div class="muted small syllabus-note">${escapeHtml(ch.note)}</div>` : ""}
          <div class="chapter-progress">
            <div class="progress" role="progressbar" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${escapeHtml(ch.name)} progress"><span style="width:${pct}%;background:${color}"></span></div>
            <span class="progress-label">${done}/${total} done</span>
          </div>
        </div>
        <span aria-hidden="true" class="chapter-toggle" style="color:${color}">${open ? "−" : "+"}</span>
      </button>
      ${open ? `<div class="syllabus-body">${topicsHtml}</div>` : ""}
    </div>`;
  }).join("");

  el.innerHTML = `<section class="card">
      <h2>Syllabus</h2>
      <p class="card-sub">JEE Main 2028 — PCM (${escapeHtml(meta ? meta.status : "provisional")}).</p>
      <p class="muted small" style="margin-top:0">${escapeHtml(meta ? meta.note : "")}</p>
      ${subjectTabs}
      ${classTabs}
      <div class="muted small syllabus-summary"><strong style="color:${color}">${escapeHtml(subject.name)}</strong> · ${chapters.length} chapters · ${totalTopics} topics · ${totalDone}/${totalSubtopics} subtopics done</div>
      <div class="chapter-progress">
        <div class="progress" role="progressbar" aria-valuenow="${totalDone}" aria-valuemin="0" aria-valuemax="${totalSubtopics}" aria-label="${escapeHtml(subject.name)} overall progress"><span style="width:${overallPct}%;background:${color}"></span></div>
        <span class="progress-label">${overallPct}%</span>
      </div>
    </section>
    ${chapterCards}`;

  el.querySelectorAll("[data-syllabus-subject]").forEach(btn => btn.addEventListener("click", () => {
    syllabusSubject = btn.dataset.syllabusSubject;
    renderSyllabus();
  }));
  el.querySelectorAll("[data-syllabus-class]").forEach(btn => btn.addEventListener("click", () => {
    syllabusClass = btn.dataset.syllabusClass;
    renderSyllabus();
  }));
  el.querySelectorAll("[data-syllabus-chapter]").forEach(btn => btn.addEventListener("click", () => {
    const key = subject.name + ":" + btn.dataset.syllabusChapter;
    syllabusOpen[key] = !syllabusOpen[key];
    renderSyllabus();
  }));
}

// ==================== Rendering: Courses ====================
function renderAccount() {
  const root = document.getElementById("accountContent");
  if (!root) return;
  root.innerHTML = `
  <div class="card">
    <h2>Account</h2>
    <p class="sub">Account sign-in and cloud sync are not available yet.</p>
    <div class="empty-state">
      <div class="empty-glyph">👤</div>
      <h3>Login coming soon</h3>
      <p>Account sign-in is not available yet. Your data is stored on this device only for now.</p>
    </div>
    <div style="display:grid; gap:10px; margin-top:12px; max-width:420px;">
      <label class="field"><span>Email</span><input class="input" type="email" placeholder="you@example.com" disabled></label>
      <label class="field"><span>Password</span><input class="input" type="password" placeholder="Password" disabled></label>
      <div><button class="btn primary" type="button" disabled>Sign in (coming soon)</button></div>
    </div>
  </div>
  <div class="card">
    <h2>Your data</h2>
    <p class="sub">Export a backup of your data or import one back.</p>
    <div class="row">
      <button class="btn primary" type="button" id="accountExportBtn">Export data</button>
      <button class="btn" type="button" id="accountImportBtn">Import backup</button>
      <input id="accountImportFile" type="file" accept="application/json,.json" hidden>
    </div>
    <p class="hint" id="accountImportError" style="color:var(--bad); margin-top:10px; display:none;" role="alert"></p>
    <p class="hint" style="margin-top:10px;">Export downloads a JSON backup. Import replaces the current data on this device.</p>
  </div>`;

  const exp = root.querySelector("#accountExportBtn");
  if (exp) exp.addEventListener("click", () => { exportBackup(); });
  const fileInput = root.querySelector("#accountImportFile");
  const err = root.querySelector("#accountImportError");
  const impBtn = root.querySelector("#accountImportBtn");
  if (impBtn && fileInput) impBtn.addEventListener("click", () => fileInput.click());
  if (fileInput) fileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (err) { err.style.display = "none"; err.textContent = ""; }
    try {
      await importBackup(file);
    } catch (e2) {
      if (err) { err.textContent = e2 instanceof Error ? e2.message : "Could not read this file."; err.style.display = "block"; }
    }
  });
}

function renderCourses() {
  const el = document.getElementById("courseGrid");
  if (!el) return;
  const tiles = Object.values(COURSES).map(course => {
    const tileClass = course.id === "jee2027" ? "tile-2027" : "tile-2028";
    return `<button class="course-tile ${tileClass}" data-course="${course.id}" type="button">
      <span class="chip">${escapeHtml(course.badge)}</span>
      <div class="tile-title">${escapeHtml(course.title)}</div>
      <p>${escapeHtml(course.description)}</p>
      <span class="tile-cta">Open course →</span>
    </button>`;
  }).join("");
  el.innerHTML = `<div class="grid cols-2">${tiles}</div>`;
}

// ==================== Rendering: Videos ====================
function renderVideos() {
  const el = document.getElementById("videoPageContent");
  if (!el) return;
  const searchInput = document.getElementById("videoSearch");
  const filterInput = document.getElementById("videoFilter");
  const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
  const filter = filterInput ? filterInput.value : "All";
  const list = state.videos.filter(v => {
    if (filter !== "All" && v.subject !== filter) return false;
    if (!q) return true;
    return `${v.title} ${v.subject} ${v.chapter}`.toLowerCase().includes(q);
  });

  // Panel: Video library (search + filter)
  const libPanel = `<section class="card">
      <h2>Video library</h2>
      <p class="card-sub">Study videos organized by subject. Your curated videos and your own saved videos appear here.</p>
      <div class="grid cols-2">
        <label class="field"><span>Search</span><input class="input" id="videoSearch" placeholder="Search title or chapter"></label>
        <label class="field"><span>Subject</span>
          <select class="select" id="videoFilter">
            <option value="All"${filter === "All" ? " selected" : ""}>All subjects</option>
            <option value="Physics"${filter === "Physics" ? " selected" : ""}>Physics</option>
            <option value="Chemistry"${filter === "Chemistry" ? " selected" : ""}>Chemistry</option>
            <option value="Mathematics"${filter === "Mathematics" ? " selected" : ""}>Mathematics</option>
            <option value="Other"${filter === "Other" ? " selected" : ""}>Other</option>
          </select>
        </label>
      </div>
    </section>`;

  // Panel: Add a video (form)
  const addForm = `<section class="card">
      <h2>Add a video</h2>
      <p class="card-sub">Paste a YouTube link. It will be saved on this device.</p>
      <form id="addVideoForm">
        <div class="grid cols-2">
          <label class="field"><span>Title</span><input class="input" id="videoTitle" placeholder="e.g. Electrostatics — One Shot"></label>
          <label class="field"><span>YouTube URL</span><input class="input" id="videoUrl" placeholder="https://www.youtube.com/watch?v=..."></label>
          <label class="field"><span>Subject</span>
            <select class="select" id="videoSubject">
              <option value="Physics">Physics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Other">Other</option>
            </select>
          </label>
          <label class="field"><span>Chapter (optional)</span><input class="input" id="videoChapter" placeholder="e.g. Kinematics"></label>
          <label class="field"><span>Course</span>
            <select class="select" id="videoCourse">
              <option value="jee2027">JEE 2027</option>
              <option value="jee2028">JEE 2028</option>
            </select>
          </label>
          <label class="field"><span>Upload date (optional)</span><input class="input" id="videoDate" type="date"></label>
        </div>
        <button class="btn primary" id="addVideoBtn" type="submit">Add video</button>
      </form>
    </section>`;

  // Video groups
  let groupsHtml = "";
  if (list.length === 0) {
    if (state.videos.length === 0) {
      groupsHtml = `<section class="card"><h2>No videos yet</h2><p class="card-sub">Paste a YouTube link above and it appears here, grouped by subject.</p></section>`;
    } else {
      const what = q ? `Nothing matches “${escapeHtml(q)}”` : `No ${escapeHtml(filter)} videos saved yet.`;
      groupsHtml = `<section class="card"><h2>No matches</h2><p class="card-sub">${what}</p></section>`;
    }
  } else {
    const groups = ["Physics","Chemistry","Mathematics","Other"]
      .map(s => ({ subject: s, items: list.filter(v => v.subject === s) }))
      .filter(g => g.items.length > 0);
    groupsHtml = groups.map(g => `<section class="card">
      <h2>${escapeHtml(g.subject)}</h2>
      <p class="card-sub">${g.items.length} video${g.items.length===1?"":"s"}</p>
      ${g.items.map(renderVideoCard).join("")}
    </section>`).join("");
  }

  el.innerHTML = libPanel + addForm + groupsHtml;

  // Restore search/filter values
  const si = document.getElementById("videoSearch");
  const fs = document.getElementById("videoFilter");
  if (si) { si.value = q; si.addEventListener("input", () => renderVideos()); }
  if (fs) { fs.value = filter; fs.addEventListener("change", () => renderVideos()); }
}

// ==================== addVideo ====================
function addVideo() {
  const title = document.getElementById("videoTitle").value.trim();
  const url = document.getElementById("videoUrl").value.trim();
  const subject = document.getElementById("videoSubject").value;
  const chapter = document.getElementById("videoChapter").value.trim();
  const course = document.getElementById("videoCourse").value;
  const date = document.getElementById("videoDate").value;
  const urlInput = document.getElementById("videoUrl");
  const dateInput = document.getElementById("videoDate");
  urlInput.classList.remove("invalid");
  dateInput.classList.remove("invalid");
  const id = youtubeId(url);
  if (!title) { alert("Please enter a title."); document.getElementById("videoTitle").focus(); return; }
  if (!id) { alert("That doesn’t look like a YouTube link. Use youtube.com/watch?v=… or youtu.be/…"); urlInput.classList.add("invalid"); urlInput.focus(); return; }
  if (state.videos.some(v => v.id === id)) { alert("This video is already in your list."); urlInput.classList.add("invalid"); return; }
  if (date && !isRealDate(date)) { alert("That date doesn’t exist. Pick a real date or leave it blank."); dateInput.classList.add("invalid"); dateInput.focus(); return; }
  state.videos.unshift({ id, title, url, subject, chapter, courseIds: [course], date: date || "" });
  save(state);
  document.getElementById("videoTitle").value = "";
  document.getElementById("videoUrl").value = "";
  document.getElementById("videoChapter").value = "";
  document.getElementById("videoDate").value = "";
  renderVideos();
  renderHome();
}

// ==================== Rendering: Settings ====================
function renderSettings() {
  const el = document.getElementById("settingsContent");
  if (!el) return;
  let examsHtml = "";
  if (state.settings.exams.length === 0) {
    examsHtml = `<p class="muted small" style="margin-top:0">No exam added yet. Choose a preset below or add a custom exam.</p>`;
  } else {
    examsHtml = state.settings.exams.map((ex, i) => `
      <div class="card" style="padding:12px;margin-bottom:10px;box-shadow:none">
        <label class="field"><span>Exam name</span>
          <input class="input" value="${escapeHtml(ex.label)}" data-exam-label="${i}" placeholder="e.g. JEE Main 2027 Session 1">
        </label>
        <label class="field" style="margin-bottom:0"><span>Exam date</span>
          <input class="input" type="date" value="${escapeHtml(ex.date)}" data-exam-date="${i}">
        </label>
        <div style="margin-top:10px"><button class="btn small danger" type="button" data-remove-exam="${i}">Remove</button></div>
      </div>`).join("");
  }
  const examPresetsHtml = `<div class="exam-presets">
      <p class="hint" style="margin-top:0">Quick add JEE Main 2027 — pick your exact exam day:</p>
      ${JEE_MAIN_2027_SESSIONS.map(session => `<div class="exam-preset-session">
        <p class="exam-preset-heading"><strong>${escapeHtml(session.label)}</strong> (${escapeHtml(session.examDays)})</p>
        <div class="preset-chips" role="group" aria-label="${escapeHtml(session.label)} exam dates (${escapeHtml(session.examDays)})">
          ${session.dates.map(p => `<button class="btn small" type="button" data-add-exam-preset="${escapeHtml(p.id)}" aria-label="Add ${escapeHtml(session.label)} on ${escapeHtml(p.dateLabel)}">${escapeHtml(p.dateLabel)}</button>`).join("")}
        </div>
      </div>`).join("")}
      <div class="preset-chips">
        <button class="btn small" id="addExamBtn" type="button">+ Custom exam</button>
      </div>
      <p class="hint">Each button adds that exam day under its session name, editable or removable anytime. NTA dates are tentative and may change.</p>
    </div>`;
  const saveBar = `<div class="card save-bar">
      <div>
        <strong style="font-size:13px">Changes save automatically</strong>
        <div class="muted small">Theme, target and exam dates apply as you edit.</div>
      </div>
    </div>`;

  el.innerHTML = `
    <section class="card">
      <h2>Appearance</h2>
      <p class="card-sub">Choose how the app looks.</p>
      <label class="field" style="margin:0">
        <span>Theme</span>
        <select class="select" id="settingTheme">
          <option value="system"${state.settings.theme === "system" ? " selected" : ""}>System (automatic)</option>
          <option value="light"${state.settings.theme === "light" ? " selected" : ""}>Light</option>
          <option value="dark"${state.settings.theme === "dark" ? " selected" : ""}>Dark</option>
        </select>
      </label>
    </section>
    <section class="card">
      <h2>Study target</h2>
      <p class="card-sub">How much you want to study each day.</p>
      <label class="field">
        <span>Daily target (minutes)</span>
        <input class="input" type="number" min="5" max="600" id="settingTarget" value="${state.settings.dailyTargetMinutes}">
        <div class="hint">Example: 180 = 3 hours. You can change this anytime.</div>
      </label>
    </section>
    <section class="card">
      <h2>Exam dates</h2>
      <p class="card-sub">These show the countdown on Home.</p>
      ${examsHtml}
      ${examPresetsHtml}
    </section>
    <section class="card">
      <h2>Your data</h2>
      <p class="card-sub">Save a copy of your data or bring it back.</p>
      <div class="row">
        <button class="btn" id="exportBtn" type="button">Download backup</button>
        <button class="btn" id="importBtn" type="button">Import backup</button>
        <input id="importFile" type="file" accept="application/json" style="display:none">
      </div>
      <p class="hint">Backup is a file on your device. Older backups preserve your current study history when imported.</p>
    </section>
    ${saveBar}
  `;
  // bind exam inputs
  el.querySelectorAll("[data-exam-label]").forEach(inp => inp.addEventListener("input", () => {
    state.settings.exams[Number(inp.dataset.examLabel)].label = inp.value;
    save(state);
  }));
  el.querySelectorAll("[data-exam-date]").forEach(inp => inp.addEventListener("input", () => {
    state.settings.exams[Number(inp.dataset.examDate)].date = inp.value;
    save(state);
  }));
  el.querySelectorAll("[data-remove-exam]").forEach(btn => btn.addEventListener("click", () => {
    const index = Number(btn.dataset.removeExam);
    state.settings.exams.splice(index, 1);
    save(state);
    renderSettings();
  }));
}

// ==================== Settings helpers ====================
function addExam() {
  state.settings.exams.push({ id: uid(), label: "", date: new Date().toISOString().slice(0,10) });
  save(state);
  renderSettings();
}

function addExamPreset(preset) {
  state.settings.exams.push({ id: uid(), label: preset.label, date: preset.date });
  save(state);
  renderSettings();
  renderHome();
  showToast(`${preset.label} added.`);
}

const scheduleAutosave = debounce(() => {
  state.settings.theme = document.getElementById("settingTheme").value;
  state.settings.dailyTargetMinutes = clampInt(document.getElementById("settingTarget").value, 5, 600, 180);
  save(state);
  applyTheme();
  renderHome();
}, 500);

async function saveSettings() {
  scheduleAutosave();
}

async function resetSettings() {
  const ok = await confirmNative("Reset settings?", "Theme, daily target and exam dates go back to their defaults. Your videos are kept.", "Reset settings");
  if (!ok) return;
  state.settings = structuredClone(DEFAULT.settings);
  save(state);
  applyTheme();
  renderSettings();
  renderHome();
  showToast("Settings reset to defaults.");
}

// ==================== Backup ====================
async function exportBackup() {
  if (focusTimer.deadline) await updateFocusTimer();
  if (focusTimer.deadline && focusTimer.deadline <= Date.now()) throw new Error("A completed focus session could not be saved. Retry before exporting.");
  const payload = { version: 1, exportedAt: new Date().toISOString(), data: { ...state, studySessions: readStudySessions(state.studySessions) } };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "jee-tracker-backup.json";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Backup downloaded.");
}

async function importBackup(file) {
  const text = await file.text();
  const payload = JSON.parse(text);
  const data = payload?.data;
  if (payload?.version !== 1 || typeof payload.exportedAt !== "string" || Number.isNaN(Date.parse(payload.exportedAt)) || !data || typeof data !== "object" || Array.isArray(data)) throw new Error("Not a valid JEE Tracker backup.");
  if (data.settings !== undefined && (!data.settings || typeof data.settings !== "object" || Array.isArray(data.settings))) throw new Error("The backup has invalid settings. Nothing was changed.");
  if (data.videos !== undefined && !Array.isArray(data.videos)) throw new Error("The backup video list is invalid. Nothing was changed.");
  if (data.syllabusProgress !== undefined && (!data.syllabusProgress || typeof data.syllabusProgress !== "object" || Array.isArray(data.syllabusProgress))) throw new Error("The backup syllabus data is invalid. Nothing was changed.");
  const hasStudyHistory = Object.prototype.hasOwnProperty.call(data, "studySessions");
  const importedSessions = hasStudyHistory ? validateImportedStudySessions(data.studySessions) : readStudySessions(state.studySessions);
  const { studySessions: _ignored, ...mainData } = data;
  const previousMain = localStorage.getItem(STORAGE_KEY);
  const previousSessions = localStorage.getItem(STUDY_SESSIONS_KEY);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mainData));
    if (hasStudyHistory && !persistStudySessions(importedSessions)) throw new Error("Couldn’t save imported study history. Existing data was restored.");
  } catch (error) {
    try {
      if (previousMain === null) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, previousMain);
      if (previousSessions === null) localStorage.removeItem(STUDY_SESSIONS_KEY);
      else localStorage.setItem(STUDY_SESSIONS_KEY, previousSessions);
    } catch { /* best-effort rollback */ }
    throw error;
  }
  state = load();
  state.studySessions = importedSessions;
  applyTheme();
  renderSettings();
  renderHome();
  renderVideos();
  showToast(hasStudyHistory ? "Backup imported, including study history." : "Backup imported. Your existing study history was preserved.");
}

// ==================== Bind ====================
function bind() {
  document.getElementById("menuBtn").addEventListener("click", openDrawer);
  document.addEventListener("submit", (event) => {
    if (event.target && event.target.id === "studyLogForm") {
      event.preventDefault();
      const form = event.target;
      const data = new FormData(form);
      void recordStudySession({ date: data.get("date"), subject: data.get("subject"), topic: data.get("topic"), durationMinutes: data.get("duration"), note: data.get("note"), kind: "manual" }).then(saved => {
        if (saved) { renderLogPage({ preserveDraft: false }); renderHome(); showToast("Study session saved."); }
      });
    }
  });
  document.addEventListener("change", (event) => {
    if (event.target && event.target.id === "focusSubject") { focusTimer.subject = event.target.value; persistFocusTimer(); }
  });
  document.addEventListener("click", (event) => {
    const preset = event.target.closest("[data-focus-length]");
    if (preset && !focusTimer.deadline) {
      focusTimer.durationMinutes = Number(preset.dataset.focusLength);
      focusTimer.remainingSeconds = focusTimer.durationMinutes * 60;
      persistFocusTimer();
      renderLogPage(); return;
    }
    const action = event.target.closest("[data-focus-action]");
    if (!action) return;
    if (action.dataset.focusAction === "start") startFocusTimer();
    if (action.dataset.focusAction === "pause") pauseFocusTimer();
    if (action.dataset.focusAction === "reset") resetFocusTimer();
  });
  document.getElementById("drawerClose").addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
    const acct = document.getElementById("accountBtn");
  if (acct) acct.addEventListener("click", () => showPage("account"));

  // Load the YouTube player only after an explicit user click.
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-play-video]");
    if (!button) return;
    const id = button.dataset.playVideo;
    const embedUrl = youtubeEmbedUrl(id);
    if (!embedUrl) return;
    const video = state.videos.find(v => v.id === id);
    if (!video) return;
    const frame = document.createElement("iframe");
    frame.src = embedUrl;
    frame.title = video.title;
    frame.loading = "lazy";
    frame.allow = "accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    const wrapper = document.createElement("div");
    wrapper.className = "video-player-frame";
    wrapper.appendChild(frame);
    button.replaceWith(wrapper);
  });

  // Generic data-go clicks (bottom nav, drawer links, in-content links)
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-go]");
    if (!el) return;
    e.preventDefault();
    const id = el.dataset.go;
    if (id) showPage(id);
  });

  // Course cards (data-course)
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-course]");
    if (!el) return;
    e.preventDefault();
    showCourse(el.dataset.course);
  });

  // Course back from subject page
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-go-course-back]");
    if (!el) return;
    e.preventDefault();
    if (activeCourseId) showCourse(activeCourseId);
    else showPage("courses");
  });

  // Course tabs
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-course-tab]");
    if (!el) return;
    e.preventDefault();
    courseTab = el.dataset.courseTab;
    renderCoursePage();
  });

  // Subject open
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-open-subject]");
    if (!el) return;
    e.preventDefault();
    if (activeCourseId) showSubject(activeCourseId, el.dataset.openSubject);
  });

  // Settings: theme change
  document.addEventListener("change", (e) => {
    if (e.target.id === "settingTheme") {
      state.settings.theme = e.target.value;
      save(state);
      applyTheme(true, e.target);
    }
  });

  // Syllabus checklist
  document.addEventListener("change", (e) => {
    const box = e.target.closest("[data-syllabus-check]");
    if (!box) return;
    const key = box.dataset.syllabusCheck;
    if (!key) return;
    if (state.syllabusProgress[key]) delete state.syllabusProgress[key];
    else state.syllabusProgress[key] = true;
    save(state);
    renderSyllabus();
  });

  // Settings: target input
  document.addEventListener("input", (e) => {
    if (e.target.id === "settingTarget") {
      state.settings.dailyTargetMinutes = clampInt(e.target.value, 5, 600, 180);
      save(state);
    }
  });

  // Settings: add exam (preset or custom)
  document.addEventListener("click", (e) => {
    const presetEl = e.target.closest("[data-add-exam-preset]");
    if (presetEl) {
      const preset = JEE_MAIN_2027_PRESETS.find(p => p.id === presetEl.dataset.addExamPreset);
      if (preset) addExamPreset(preset);
      return;
    }
    const el = e.target.closest("#addExamBtn");
    if (el) { addExam(); return; }
  });

  // Settings: export backup
  document.addEventListener("click", (e) => {
    const el = e.target.closest("#exportBtn");
    if (el) { void exportBackup().catch(error => showToast(error.message || "Couldn’t create the backup.", { warning: true })); return; }
  });

  // Settings: import
  document.addEventListener("click", (e) => {
    const el = e.target.closest("#importBtn");
    if (el) { document.getElementById("importFile").click(); return; }
  });

  // Add video form submit
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "addVideoForm") {
      e.preventDefault();
      addVideo();
    }
  });

  // Settings: import file change (delegated)
  document.addEventListener("change", async (e) => {
    if (e.target && e.target.id === "importFile") {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;
      const ok = await confirmNative("Replace data on this device?", "Importing a backup replaces your videos, study history (when included), syllabus progress, target and exam dates. Older backups preserve your current study history. Export a backup first if you want a separate copy.", "Import and replace");
      if (!ok) return;
      try { await importBackup(file); } catch (error) { alert(error instanceof Error ? error.message : "That file isn’t a valid backup. Nothing was changed."); }
    }
  });

  // Exam inputs (delegated)
  document.addEventListener("input", (e) => {
    if (e.target.hasAttribute("data-exam-label")) {
      const index = Number(e.target.dataset.examLabel);
      state.settings.exams[index].label = e.target.value;
      save(state);
    }
    if (e.target.hasAttribute("data-exam-date")) {
      const index = Number(e.target.dataset.examDate);
      state.settings.exams[index].date = e.target.value;
      save(state);
    }
  });
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-remove-exam]");
    if (el) {
      const index = Number(el.dataset.removeExam);
      state.settings.exams.splice(index, 1);
      save(state);
      renderSettings();
    }
  });
}

// Keep the standalone study-history view current when another tab records a session.
window.addEventListener("storage", (event) => {
  if (event.key !== STUDY_SESSIONS_KEY) return;
  state.studySessions = readStudySessions(state.studySessions);
  if (activePage === "log") renderLogPage();
  renderHome();
});

// ==================== Init ====================
applyTheme();
if (window.matchMedia) {
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const onSystemThemeChange = () => {
    if (state.settings.theme === "system") applyTheme(true);
  };
  if (systemTheme.addEventListener) systemTheme.addEventListener("change", onSystemThemeChange);
  else if (systemTheme.addListener) systemTheme.addListener(onSystemThemeChange);
}
buildDrawer();
bind();
renderHome();
renderVideos();
renderSettings();
renderCourses();
renderCoursePage(); // populate course tab content (will re-render on navigation)
renderSyllabus();
showPage("home");
if (focusTimer.deadline !== null) {
  focusTimer.intervalId = window.setInterval(updateFocusTimer, 1000);
  updateFocusTimer();
}


// Refresh the shared catalogue when online; saved videos remain available offline.
void refreshRemoteVideoCatalog();
