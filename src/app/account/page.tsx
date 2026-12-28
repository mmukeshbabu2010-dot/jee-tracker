"use client";

import { useRef, useState } from "react";
import { recordLastBackupAt, store } from "@/lib/store";
import { exportBackup, importBackup } from "@/lib/backup";
import { backupFilename } from "@/lib/backupMeta";
import { EmptyState, Panel } from "@/components/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { showToast } from "@/lib/toast";
import { settleExpiredFocusTimer } from "@/lib/studyLog";

export default function AccountPage() {
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmImport, setConfirmImport] = useState<File | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleExport() {
    try {
      if (!(await settleExpiredFocusTimer())) throw new Error("A completed focus session could not be saved. Retry before exporting.");
      const now = new Date();
      const backup = exportBackup(store);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = backupFilename(now);
      anchor.click();
      URL.revokeObjectURL(url);
      recordLastBackupAt(now);
      showToast("Backup downloaded.");
    } catch {
      showToast("Couldn’t create the backup file. Try again.", { tone: "warning" });
    }
  }

  async function runImport(file: File) {
    setImportError(null);
    try {
      const text = await file.text();
      const backup = JSON.parse(text) as unknown;
      importBackup(store, backup);
      window.location.reload();
    } catch (e) {
      setImportError(e instanceof Error ? e.message : "Couldn’t read this file.");
    }
  }

  return (
    <div>
      <Panel title="Account">
        <p className="card-sub">Account sign-in and cloud sync are not available yet.</p>
        <EmptyState
          title="Login coming soon"
          message="Account sign-in is not available yet. Your data is stored on this device only for now."
        />
        <div style={{ display: "grid", gap: 10, marginTop: 12, maxWidth: 420 }}>
          <label className="field">
            <span>Email</span>
            <input className="input" type="email" placeholder="you@example.com" disabled />
          </label>
          <label className="field">
            <span>Password</span>
            <input className="input" type="password" placeholder="Password" disabled />
          </label>
          <div>
            <button className="btn primary" type="button" disabled>Sign in (coming soon)</button>
          </div>
        </div>
      </Panel>

      <Panel title="Your data">
        <p className="card-sub">Export a backup of your data or import one back.</p>
        <div className="row">
          <button className="btn primary" type="button" onClick={handleExport}>Export data</button>
          <button className="btn" type="button" onClick={() => fileInput.current?.click()}>Import backup</button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) setConfirmImport(file);
            }}
          />
        </div>
        {importError ? <p className="hint" style={{ color: "var(--bad)", marginTop: 10 }} role="alert">{importError}</p> : null}
        <p className="hint" style={{ marginTop: 10 }}>
          Export downloads a JSON backup. Import replaces current data; older backups preserve study history.
        </p>
      </Panel>

      <ConfirmDialog
        open={confirmImport !== null}
        title="Replace current data?"
        message="Importing a backup will replace data on this device, including study history when the file contains it. If the backup predates Study Logs, your current study history is preserved. Download a backup first if you want a separate copy."
        confirmLabel="Import backup"
        destructive
        onCancel={() => setConfirmImport(null)}
        onConfirm={() => {
          const file = confirmImport;
          setConfirmImport(null);
          if (file) void runImport(file);
        }}
      />
    </div>
  );
}
