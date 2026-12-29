"use client";

import { useRef, useState } from "react";
import {
  FEEDBACK_CATEGORIES,
  FEATURE_STATUS_LABELS,
  GITHUB_FEATURE_REQUESTS_URL,
  GITHUB_REPO_URL,
  buildDiagnostics,
  createSubmission,
  deleteSubmission,
  feedbackProblems,
  feedbackToGitHubUrl,
  feedbackToText,
  saveSubmission,
  updateSubmission,
  useFeedbackSubmissions,
  type FeedbackDraft,
  type FeedbackKind,
  type FeedbackScreenshot,
  type FeedbackSubmission,
} from "@/lib/feedback";
import { useSettings } from "@/lib/store";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { Panel, FieldError, EmptyState } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";

const KIND_OPTIONS: { kind: FeedbackKind; label: string; category: FeedbackDraft["category"] }[] = [
  { kind: "general", label: "Feedback", category: "Other" },
  { kind: "bug", label: "Report a bug", category: "Bug Report" },
  { kind: "feature", label: "Request a feature", category: "Feature Request" },
];

const EMPTY_DRAFT: FeedbackDraft = {
  kind: "general",
  category: "Other",
  subject: "",
  description: "",
  rating: null,
  quickLikes: "",
  quickImprove: "",
  quickNext: "",
  expected: "",
  actual: "",
  steps: "",
  contactEmail: "",
  screenshot: null,
};

/** Downscale an uploaded image to a small JPEG data URL that fits local storage. */
async function fileToScreenshot(file: File): Promise<FeedbackScreenshot> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That image couldn’t be read. Try a PNG or JPEG screenshot.");
  const maxSide = 1280;
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Couldn’t process that image here.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return { name: file.name.slice(0, 120), dataUrl: canvas.toDataURL("image/jpeg", 0.82) };
}

function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function FeedbackPage() {
  const settings = useSettings();
  const submissions = useFeedbackSubmissions();
  const [draft, setDraft] = useState<FeedbackDraft>({ ...EMPTY_DRAFT });
  const [problems, setProblems] = useState<string[]>([]);
  const [shotError, setShotError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const diagnostics = buildDiagnostics(settings.theme);

  function patch(next: Partial<FeedbackDraft>) {
    setDraft((prev) => ({ ...prev, ...next }));
    setProblems([]);
    setConfirmation(null);
  }

  function pickKind(kind: FeedbackKind) {
    const option = KIND_OPTIONS.find((o) => o.kind === kind) ?? KIND_OPTIONS[0];
    patch({ kind, category: option.category });
  }

  async function handleScreenshot(file: File | undefined) {
    setShotError(null);
    if (!file) return;
    try {
      const screenshot = await fileToScreenshot(file);
      if (screenshot.dataUrl.length > 450_000) {
        setShotError("Screenshot is too large to attach here. Please use a smaller image.");
        return;
      }
      patch({ screenshot });
    } catch (e) {
      setShotError(e instanceof Error ? e.message : "Couldn’t read that image.");
    }
  }

  function prepare(): FeedbackSubmission | null {
    const found = feedbackProblems(draft);
    setProblems(found);
    if (found.length > 0) return null;
    const sub = createSubmission(draft, diagnostics);
    saveSubmission(sub);
    trackAnalyticsEvent("feedback_submitted");
    return sub;
  }

  function handleGitHub() {
    const sub = prepare();
    if (!sub) return;
    updateSubmission(sub.id, { delivery: "github-prepared" });
    setConfirmation(
      "Saved on this device. Opening GitHub now — your feedback becomes a public issue there, so please remove anything private before posting. You can also attach your screenshot to the issue after it opens.",
    );
    window.open(feedbackToGitHubUrl(sub), "_blank", "noopener,noreferrer");
  }

  function handleDownload() {
    const sub = prepare();
    if (!sub) return;
    updateSubmission(sub.id, { delivery: "downloaded" });
    downloadText(`jee-tracker-feedback-${sub.createdAt.slice(0, 10)}.txt`, feedbackToText(sub));
    setConfirmation(
      "Saved on this device and downloaded as a text file. Share it with the developer however you like — nothing was sent automatically.",
    );
    if (sub.screenshot) {
      const anchor = document.createElement("a");
      anchor.href = sub.screenshot.dataUrl;
      anchor.download = sub.screenshot.name || "jee-tracker-screenshot.jpg";
      anchor.click();
    }
  }

  function handleCopy() {
    const sub = prepare();
    if (!sub) return;
    updateSubmission(sub.id, { delivery: "downloaded" });
    void navigator.clipboard
      ?.writeText(feedbackToText(sub))
      .then(() => setConfirmation("Saved on this device and copied to your clipboard."))
      .catch(() => setConfirmation("Saved on this device. Copying failed — use Download instead."));
  }

  const featureRequests = submissions.filter((s) => s.kind === "feature");

  return (
    <div>
      <Panel
        title="Feedback Centre"
        sub="Tell us what works, what’s broken, and what you want next. Everything saves on this device first — nothing is sent until you choose below."
      >
        <div className="preset-chips" role="group" aria-label="Feedback type">
          {KIND_OPTIONS.map((option) => (
            <button
              key={option.kind}
              type="button"
              className={`preset-chip btn${draft.kind === option.kind ? " is-active" : ""}`}
              aria-pressed={draft.kind === option.kind}
              onClick={() => pickKind(option.kind)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={(event) => event.preventDefault()}
          style={{ display: "grid", gap: 14, maxWidth: 560, marginTop: 16 }}
        >
          <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 600, marginBottom: 4 }}>Overall experience (optional)</legend>
            <div className="star-row" role="radiogroup" aria-label="Overall experience rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={draft.rating === value}
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  className={`star-btn${draft.rating !== null && value <= draft.rating ? " active" : ""}`}
                  onClick={() => patch({ rating: draft.rating === value ? null : value })}
                >
                  ★
                </button>
              ))}
              {draft.rating !== null ? <span className="hint">{draft.rating} / 5</span> : null}
            </div>
          </fieldset>

          <label className="field">
            <span>Category *</span>
            <select
              className="select"
              required
              value={draft.category}
              onChange={(e) => {
                const category = e.target.value as FeedbackDraft["category"];
                patch({
                  category,
                  kind:
                    category === "Bug Report" ? "bug" : category === "Feature Request" ? "feature" : draft.kind,
                });
              }}
            >
              {FEEDBACK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Subject *</span>
            <input
              className="input"
              type="text"
              maxLength={120}
              required
              placeholder={draft.kind === "bug" ? "e.g. Timer resets after opening Study Log" : "Short summary"}
              value={draft.subject}
              onChange={(e) => patch({ subject: e.target.value })}
            />
          </label>

          <label className="field">
            <span>{draft.kind === "bug" ? "Problem description *" : "Details *"}</span>
            <textarea
              className="input"
              required
              rows={5}
              maxLength={4000}
              placeholder="Tell us in your own words…"
              value={draft.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </label>

          {draft.kind === "bug" ? (
            <>
              <label className="field">
                <span>Expected behaviour *</span>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="What should have happened?"
                  value={draft.expected}
                  onChange={(e) => patch({ expected: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Actual behaviour *</span>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="What happened instead?"
                  value={draft.actual}
                  onChange={(e) => patch({ actual: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Steps to reproduce (optional)</span>
                <textarea
                  className="input"
                  rows={3}
                  placeholder={"1. Open …\n2. Tap …\n3. See …"}
                  value={draft.steps}
                  onChange={(e) => patch({ steps: e.target.value })}
                />
              </label>
            </>
          ) : null}

          {draft.kind === "general" ? (
            <>
              <label className="field">
                <span>What do you like most about JEE Tracker? (optional)</span>
                <input
                  className="input"
                  type="text"
                  maxLength={500}
                  value={draft.quickLikes}
                  onChange={(e) => patch({ quickLikes: e.target.value })}
                />
              </label>
              <label className="field">
                <span>What should we improve? (optional)</span>
                <input
                  className="input"
                  type="text"
                  maxLength={500}
                  value={draft.quickImprove}
                  onChange={(e) => patch({ quickImprove: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Which feature would you like next? (optional)</span>
                <input
                  className="input"
                  type="text"
                  maxLength={500}
                  value={draft.quickNext}
                  onChange={(e) => patch({ quickNext: e.target.value })}
                />
              </label>
            </>
          ) : null}

          <div className="field">
            <span>Screenshot (optional)</span>
            <div className="row" style={{ borderBottom: "none" }}>
              <button className="btn" type="button" onClick={() => fileInput.current?.click()}>
                {draft.screenshot ? "Replace screenshot" : "Attach screenshot"}
              </button>
              {draft.screenshot ? (
                <span className="hint">
                  {draft.screenshot.name}{" "}
                  <button
                    type="button"
                    className="btn small"
                    onClick={() => patch({ screenshot: null })}
                  >
                    Remove
                  </button>
                </span>
              ) : null}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                void handleScreenshot(file);
              }}
            />
            {shotError ? <FieldError>{shotError}</FieldError> : null}
            <p className="hint">
              Screenshots stay on this device unless you attach the file yourself. Crop out anything
              personal first.
            </p>
          </div>

          <label className="field">
            <span>Contact email (optional — only if you want a reply)</span>
            <input
              className="input"
              type="email"
              placeholder="you@example.com"
              value={draft.contactEmail}
              onChange={(e) => patch({ contactEmail: e.target.value })}
            />
          </label>

          <p className="hint" role="status">
            Automatically attached: app version {diagnostics.appVersion} · {diagnostics.platform} ·{" "}
            {diagnostics.theme} theme. No passwords or keys exist in this app to include.
          </p>

          {problems.map((problem) => (
            <FieldError key={problem}>{problem}</FieldError>
          ))}
          {confirmation ? (
            <p role="status" className="page-note">
              {confirmation}
            </p>
          ) : null}

          <div style={{ display: "grid", gap: 8 }}>
            <div className="row" style={{ borderBottom: "none" }}>
              <button className="btn primary" type="button" onClick={handleGitHub}>
                Submit via GitHub
              </button>
              <button className="btn" type="button" onClick={handleDownload}>
                Download feedback file
              </button>
              <button className="btn" type="button" onClick={handleCopy}>
                Copy as text
              </button>
            </div>
            <p className="hint">
              “Submit via GitHub” opens a prefilled public issue on{" "}
              <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                the project repository
              </a>
              . Anyone can read GitHub issues — don’t include private details. Download/Copy keeps
              everything on your device until you share it yourself.
            </p>
          </div>
        </form>
      </Panel>

      <Panel
        title="Feature requests"
        sub="Ideas saved on this device. Tap ♥ to vote locally; on GitHub, vote with a 👍 reaction on the issue."
      >
        {featureRequests.length === 0 ? (
          <EmptyState
            kind="empty"
            title="No feature requests yet"
            message="Request a feature above, or browse ideas other students have posted on GitHub."
            action={{ href: GITHUB_FEATURE_REQUESTS_URL, label: "Browse requests on GitHub" }}
          />
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {featureRequests.map((sub) => (
              <div key={sub.id} className="row" style={{ borderBottom: "1px solid var(--line)" }}>
                <span>
                  <strong>{sub.subject}</strong>{" "}
                  <span className="chip">{FEATURE_STATUS_LABELS[sub.status]}</span>{" "}
                  <span className="muted small">{sub.createdAt.slice(0, 10)}</span>
                </span>
                <button
                  type="button"
                  className="btn small"
                  aria-pressed={sub.voted}
                  onClick={() => updateSubmission(sub.id, { voted: !sub.voted })}
                >
                  {sub.voted ? "♥ Voted" : "♡ Vote"}
                </button>
              </div>
            ))}
            <p className="hint">
              <a href={GITHUB_FEATURE_REQUESTS_URL} target="_blank" rel="noopener noreferrer">
                See all feature requests on GitHub →
              </a>
            </p>
          </div>
        )}
      </Panel>

      <Panel title="Saved on this device" sub="Copies of everything submitted from this Feedback Centre.">
        {submissions.length === 0 ? (
          <EmptyState kind="empty" title="Nothing saved yet" message="Your submitted feedback will appear here." />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Category</th>
                  <th>Saved</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {submissions.map((sub) => (
                  <tr key={sub.id}>
                    <td>{sub.subject}</td>
                    <td>{sub.category}</td>
                    <td>{sub.createdAt.slice(0, 10)}</td>
                    <td>
                      <button className="btn small danger" type="button" onClick={() => setConfirmDeleteId(sub.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete this feedback copy?"
        message="This removes the copy saved on this device. If you already posted it on GitHub, that public issue is not changed."
        confirmLabel="Delete copy"
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteSubmission(confirmDeleteId);
          setConfirmDeleteId(null);
          showToast("Feedback copy deleted.");
        }}
      />
    </div>
  );
}
