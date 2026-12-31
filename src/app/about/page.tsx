import { Panel } from "@/components/ui";
import { AndroidUpdateCheck } from "@/components/AndroidUpdateCheck";
import { APP_VERSION } from "@/lib/version";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function AboutPage() {
  return (
    <>
      <Panel
        title="About JEE Tracker"
        sub="A free, offline-first JEE study space for keeping your preparation organised."
      >
        <p className="muted">
          Track syllabus progress and chapter-wise Theory, Questions and Revision, log daily study sessions, use a focus timer, add chapter memos, set a daily study target and exam countdown, browse courses, organise YouTube revision videos, and choose a light, dark or system theme. You can export a backup and import it later.
        </p>
        <p className="muted">
          Your progress is stored locally in this browser. Account sign-in and cloud sync are not available yet. Export a backup before clearing browser data or moving to another device.
        </p>
        <p className="muted">Version {APP_VERSION}</p>
        <AndroidUpdateCheck />
      </Panel>
      <Panel title="Credits">
        <p className="muted">JEE Tracker is built by Mukesh Babu.</p>
        <p className="muted">
          Theme transition by{" "}
          <a
            className="credit-link"
            href="https://github.com/vruntime-labs"
            target="_blank"
            rel="noopener noreferrer"
          >
            Vruntime Labs
          </a>
          {" · "}
          <a className="credit-link" href="mailto:vruntimelabs@gmail.com">Email</a>. UI theme inspired by{" "}
          <a
            className="credit-link"
            href="https://github.com/vruntime-labs/vruntime-ink-theme/"
            target="_blank"
            rel="noopener noreferrer"
          >
            vruntime-ink-theme
          </a>
          .{" "}
          <a className="credit-link" href={`${basePath}/third-party-notices.txt`}>
            Third-party notices
          </a>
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
