import { Panel } from "@/components/ui";
import { APP_VERSION } from "@/lib/version";

export default function AboutPage() {
  return (
    <>
      <Panel
        title="About JEE Tracker"
        sub="Offline-first JEE study tracker. Built as an installable web app; a native Android app can wrap the same build later."
      >
        <p className="muted">
          It tracks syllabus progress, your daily study log and streaks, mock test scores, a weekly
          planner with revision reminders, weekly report cards, mistake notebook, and you can add
          YouTube videos for revision.
        </p>
        <p className="muted">
          All data is stored on your device unless you sign in and sync. Nothing is uploaded except
          what you explicitly back up.
        </p>
        <p className="muted">Version {APP_VERSION}</p>
      </Panel>
      <Panel title="Credits">
        <p className="muted">JEE Tracker is built by Mukesh Babu.</p>
        <p className="muted">
          UI theme design is inspired by{" "}
          <a href="https://github.com/vruntime-labs/vruntime-ink-theme/" target="_blank" rel="noreferrer">
            vruntime-ink-theme
          </a>{" "}
          (Vruntime Labs).
        </p>
        <p className="muted">
          Videos featured in JEE Tracker come from Team MasterClass’s YouTube channel{" "}
          <a
            className="credit-link"
            href="https://www.youtube.com/@JEEByMasterClass"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="JEE MasterClass on YouTube (opens in a new tab)"
          >
            JEE MasterClass
          </a>
          . All credit belongs to the original creator. Find Team MasterClass on{" "}
          <a
            className="credit-link"
            href="https://github.com/icse-cbse-10-12"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Team MasterClass on GitHub (opens in a new tab)"
          >
            GitHub
          </a>
          .
        </p>
      </Panel>
    </>
  );
}
