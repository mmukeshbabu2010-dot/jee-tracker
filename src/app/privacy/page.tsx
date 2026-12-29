"use client";

import { useState } from "react";
import Link from "next/link";
import {
  clearAnalyticsData,
  setAnalyticsConsent,
  summarizeAnalytics,
  useAnalytics,
} from "@/lib/analytics";
import { clearSubmissions, useFeedbackSubmissions } from "@/lib/feedback";
import { useStudentProfile } from "@/lib/profile";
import { Panel, EmptyState } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";

export default function PrivacyPage() {
  const analytics = useAnalytics();
  const profile = useStudentProfile();
  const submissions = useFeedbackSubmissions();
  const [confirmClearAnalytics, setConfirmClearAnalytics] = useState(false);
  const [confirmClearFeedback, setConfirmClearFeedback] = useState(false);
  const summary = summarizeAnalytics(analytics);

  function downloadSummary() {
    const blob = new Blob([JSON.stringify(summary, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "jee-tracker-analytics-summary.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <Panel
        title="Privacy Settings"
        sub="JEE Tracker has no accounts and no server. Your study data lives on this device, and optional usage analytics stay here too unless you download and share them yourself."
      >
        <h3 style={{ margin: "0 0 6px", fontSize: 15 }}>Optional usage analytics</h3>
        <p className="card-sub">
          If you turn this on, the app counts simple totals on this device — for example how often
          each section is opened and whether the study tracker was used. It never records what you
          type, your answers, your progress details, precise location, or any personal content.
          Counters are excluded from backup files and are never sent anywhere automatically.
        </p>
        <p role="status">
          Current setting:{" "}
          <strong>
            {analytics.consent === "granted"
              ? "On"
              : analytics.consent === "denied"
                ? "Off (opted out)"
                : "Not chosen yet (off)"}
          </strong>
          {analytics.consentUpdatedAt
            ? ` — changed ${analytics.consentUpdatedAt.slice(0, 10)}`
            : null}
        </p>
        <div className="row" style={{ borderBottom: "none" }}>
          {analytics.consent !== "granted" ? (
            <button
              className="btn primary"
              type="button"
              onClick={() => {
                setAnalyticsConsent("granted");
                showToast("Analytics on. Only simple counters on this device.");
              }}
            >
              Turn analytics on
            </button>
          ) : null}
          {analytics.consent !== "denied" ? (
            <button
              className="btn"
              type="button"
              onClick={() => {
                setAnalyticsConsent("denied");
                showToast("Analytics off. No new counters will be recorded.");
              }}
            >
              Turn analytics off
            </button>
          ) : null}
        </div>
      </Panel>

      <Panel title="Your analytics data (this device)">
        {summary.totalEvents === 0 ? (
          <EmptyState
            kind="empty"
            title="No counters recorded"
            message="Counters appear here only after you turn analytics on above."
          />
        ) : (
          <>
            <p className="card-sub">{summary.totalEvents} events counted in total.</p>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.byEvent.map((row) => (
                    <tr key={row.event}>
                      <td>{row.event}</td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="row" style={{ borderBottom: "none", marginTop: 12 }}>
              <button className="btn" type="button" onClick={downloadSummary}>
                Download summary (JSON)
              </button>
              <button className="btn danger" type="button" onClick={() => setConfirmClearAnalytics(true)}>
                Delete analytics data
              </button>
            </div>
          </>
        )}
      </Panel>

      <Panel title="Your profile & feedback copies">
        <p className="card-sub">
          {profile.setupState === "completed"
            ? "A student profile is saved on this device."
            : "No student profile is saved on this device."}{" "}
          {submissions.length} feedback {submissions.length === 1 ? "copy" : "copies"} saved locally.
        </p>
        <div className="row" style={{ borderBottom: "none" }}>
          <Link className="btn" href="/profile">
            Manage profile
          </Link>
          <Link className="btn" href="/feedback">
            Manage feedback
          </Link>
          {submissions.length > 0 ? (
            <button className="btn danger" type="button" onClick={() => setConfirmClearFeedback(true)}>
              Delete all feedback copies
            </button>
          ) : null}
        </div>
        <p className="hint" style={{ marginTop: 10 }}>
          Profile and feedback copies travel inside backup files you export yourself (Account →
          Export data). Analytics counters never do.
        </p>
      </Panel>

      <Panel title="What leaves this device, and when">
        <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>
          <li>
            <strong>GitHub Issues:</strong> only when you choose “Submit via GitHub” on the Feedback
            page. Issues are public — check the text before posting.
          </li>
          <li>
            <strong>Backups:</strong> only files you download yourself from this device.
          </li>
          <li>
            <strong>YouTube videos:</strong> playing or opening a video contacts YouTube/Google.
          </li>
          <li>
            <strong>Android updates (app only):</strong> checking GitHub Releases contacts GitHub.
          </li>
        </ul>
      </Panel>

      <ConfirmDialog
        open={confirmClearAnalytics}
        title="Delete analytics data?"
        message="This permanently deletes every usage counter stored on this device and resets the analytics choice to not-chosen. Study data is not affected."
        confirmLabel="Delete analytics"
        destructive
        onCancel={() => setConfirmClearAnalytics(false)}
        onConfirm={() => {
          clearAnalyticsData();
          setConfirmClearAnalytics(false);
          showToast("Analytics data deleted.");
        }}
      />
      <ConfirmDialog
        open={confirmClearFeedback}
        title="Delete all feedback copies?"
        message="This permanently deletes every feedback copy saved on this device. Anything already posted on GitHub stays public there."
        confirmLabel="Delete all copies"
        destructive
        onCancel={() => setConfirmClearFeedback(false)}
        onConfirm={() => {
          clearSubmissions();
          setConfirmClearFeedback(false);
          showToast("Feedback copies deleted.");
        }}
      />
    </div>
  );
}
