"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStudentProfile } from "@/lib/profile";
import {
  FEATURE_STATUS_LABELS,
  FEATURE_STATUSES,
  deleteSubmission,
  updateSubmission,
  useFeedbackSubmissions,
  type FeatureStatus,
} from "@/lib/feedback";
import { useAnalytics } from "@/lib/analytics";
import { buildAnonymizedExport, buildInsights } from "@/lib/insights";
import { buildDiagnostics } from "@/lib/feedback";
import { useSettings } from "@/lib/store";
import { Panel, EmptyState } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";

export default function InsightsPage() {
  const profile = useStudentProfile();
  const submissions = useFeedbackSubmissions();
  const analytics = useAnalytics();
  const settings = useSettings();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const insights = useMemo(
    () => buildInsights(profile, submissions, analytics),
    [profile, submissions, analytics],
  );
  const diagnostics = buildDiagnostics(settings.theme);
  const maxDayCount = Math.max(1, ...insights.usage.last30Days.map((d) => d.count));

  function downloadExport() {
    const bundle = buildAnonymizedExport(
      profile,
      submissions,
      analytics,
      diagnostics.appVersion,
      diagnostics.platform,
    );
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `jee-tracker-insights-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Anonymous insights bundle downloaded.");
  }

  return (
    <div>
      <Panel
        title="Insights (this device)"
        sub="JEE Tracker has no accounts or server, so there is no multi-student admin database yet. This dashboard aggregates only what is stored on this device: your profile choices, your feedback copies, and — only with your consent — simple usage counters. Use the export below to voluntarily share an anonymous summary."
      >
        <div className="row" style={{ borderBottom: "none" }}>
          <button className="btn primary" type="button" onClick={downloadExport}>
            Download anonymous insights bundle
          </button>
          <Link className="btn" href="/privacy">
            Privacy settings
          </Link>
        </div>
        <p className="hint" style={{ marginTop: 8 }}>
          The bundle excludes your nickname, contact emails, and screenshot data by construction.
        </p>
      </Panel>

      <Panel title="Student overview (this device)">
        {insights.profile.hasProfile ? (
          <div className="stat-grid">
            <div className="stat-card" style={{ "--stat-color": "var(--accent)" } as React.CSSProperties}>
              <p className="stat-label">Standard</p>
              <p className="stat-num">{insights.profile.standard ?? "—"}</p>
            </div>
            <div className="stat-card" style={{ "--stat-color": "var(--chemistry)" } as React.CSSProperties}>
              <p className="stat-label">Board</p>
              <p className="stat-num">{insights.profile.board ?? "—"}</p>
            </div>
            <div className="stat-card" style={{ "--stat-color": "var(--mathematics)" } as React.CSSProperties}>
              <p className="stat-label">Exam goal</p>
              <p className="stat-num">{insights.profile.examGoal ?? "Not set"}</p>
            </div>
            <div className="stat-card" style={{ "--stat-color": "var(--teal, var(--accent))" } as React.CSSProperties}>
              <p className="stat-label">State shared</p>
              <p className="stat-num">{insights.profile.stateProvided ? "Yes" : "No"}</p>
            </div>
          </div>
        ) : (
          <EmptyState
            kind="empty"
            title="No profile saved yet"
            message="Set up a student profile to see its summary here."
            action={{ href: "/profile", label: "Set up profile" }}
          />
        )}
        {insights.profile.subjectsOfInterest.length > 0 ? (
          <p className="muted">
            Subjects of interest: {insights.profile.subjectsOfInterest.join(", ")}
          </p>
        ) : null}
      </Panel>

      <Panel title="Feedback management (this device)">
        <div className="stat-grid">
          <div className="stat-card" style={{ "--stat-color": "var(--accent)" } as React.CSSProperties}>
            <p className="stat-label">Submissions</p>
            <p className="stat-num">{insights.feedback.total}</p>
          </div>
          <div className="stat-card" style={{ "--stat-color": "var(--chemistry)" } as React.CSSProperties}>
            <p className="stat-label">Average rating</p>
            <p className="stat-num">
              {insights.feedback.averageRating !== null
                ? `${insights.feedback.averageRating} / 5`
                : "No ratings"}
            </p>
          </div>
          <div className="stat-card" style={{ "--stat-color": "var(--mathematics)" } as React.CSSProperties}>
            <p className="stat-label">Feature requests</p>
            <p className="stat-num">{insights.feedback.featureRequests.length}</p>
          </div>
        </div>

        {insights.feedback.byCategory.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Count</th>
                </tr>
              </thead>
              <tbody>
                {insights.feedback.byCategory.map((row) => (
                  <tr key={row.category}>
                    <td>{row.category}</td>
                    <td>{row.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        <h3 style={{ fontSize: 14, margin: "16px 0 8px" }}>Recent bug reports</h3>
        {insights.feedback.recentBugs.length === 0 ? (
          <p className="muted">No bug reports saved on this device.</p>
        ) : (
          insights.feedback.recentBugs.map((bug) => (
            <p key={bug.id} className="muted" style={{ margin: "4px 0" }}>
              <strong>{bug.subject}</strong> — {bug.createdAt.slice(0, 10)} · v{bug.diagnostics.appVersion} ·{" "}
              {bug.diagnostics.platform}
            </p>
          ))
        )}

        <h3 style={{ fontSize: 14, margin: "16px 0 8px" }}>Feature requests & statuses</h3>
        {insights.feedback.featureRequests.length === 0 ? (
          <p className="muted">No feature requests saved on this device.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Request</th>
                  <th>Status</th>
                  <th>Local votes</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {insights.feedback.featureRequests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.subject}</td>
                    <td>
                      <label className="sr-only" htmlFor={`status-${req.id}`}>
                        Status for {req.subject}
                      </label>
                      <select
                        id={`status-${req.id}`}
                        className="select"
                        value={req.status}
                        onChange={(e) =>
                          updateSubmission(req.id, { status: e.target.value as FeatureStatus })
                        }
                      >
                        {FEATURE_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {FEATURE_STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>{req.voted ? 1 : 0}</td>
                    <td>
                      <button className="btn small danger" type="button" onClick={() => setConfirmDeleteId(req.id)}>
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

      <Panel
        title="Usage insights"
        sub={
          insights.consentGiven
            ? "Aggregated counters recorded with consent on this device."
            : "Analytics consent is off, so no new counters are recorded. Turn it on in Privacy Settings to collect simple totals."
        }
      >
        <p className="muted" style={{ marginTop: 0 }}>
          Platform: <strong>{diagnostics.platform}</strong> · App version:{" "}
          <strong>{diagnostics.appVersion}</strong> · Total events:{" "}
          <strong>{insights.usage.totalEvents}</strong>
        </p>
        {insights.usage.byEvent.length === 0 ? (
          <EmptyState kind="empty" title="No usage counters yet" />
        ) : (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Event</th>
                    <th>Count</th>
                  </tr>
                </thead>
                <tbody>
                  {insights.usage.byEvent.map((row) => (
                    <tr key={row.event}>
                      <td>{row.event}</td>
                      <td>{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <h3 style={{ fontSize: 14, margin: "16px 0 8px" }}>Last 30 days</h3>
            <div style={{ display: "grid", gap: 4 }}>
              {insights.usage.last30Days.map((day) => (
                <div key={day.date} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span className="muted small" style={{ width: 84, flex: "none" }}>
                    {day.date.slice(5)}
                  </span>
                  <span className="mini-bar" style={{ flex: 1 }}>
                    <span style={{ width: `${Math.round((day.count / maxDayCount) * 100)}%` }} />
                  </span>
                  <span className="small" style={{ width: 32, textAlign: "right" }}>
                    {day.count}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </Panel>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete this submission?"
        message="This removes the copy saved on this device. A copy posted on GitHub is not changed."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) deleteSubmission(confirmDeleteId);
          setConfirmDeleteId(null);
          showToast("Submission deleted.");
        }}
      />
    </div>
  );
}
