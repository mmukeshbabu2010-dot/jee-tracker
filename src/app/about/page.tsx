import { Panel } from "@/components/ui";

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
          Videos featured in JEE Tracker are provided by{" "}
          <a href="https://github.com/icse-cbse-10-12" target="_blank" rel="noreferrer">
            Team MasterClass
          </a>{" "}
          from their YouTube channel <strong>JEE MasterClass</strong>. Thank you for allowing us to
          feature them.
        </p>
      </Panel>
    </>
  );
}
