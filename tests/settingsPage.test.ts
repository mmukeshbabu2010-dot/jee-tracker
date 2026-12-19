import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const page = readFileSync(resolve(root, "src/app/settings/page.tsx"), "utf8");
const dialog = readFileSync(resolve(root, "src/components/ConfirmDialog.tsx"), "utf8");
const css = readFileSync(resolve(root, "src/app/globals.css"), "utf8");
const themeApplier = readFileSync(resolve(root, "src/components/ThemeApplier.tsx"), "utf8");
const inkbleed = readFileSync(resolve(root, "src/lib/inkbleed.ts"), "utf8");

describe("Settings page: study target presets", () => {
  it("renders preset chips from the shared preset list and highlights the active one", () => {
    expect(page).toContain("DAILY_TARGET_PRESETS.map");
    expect(page).toContain('aria-pressed={active}');
    expect(page).toContain("is-active");
    expect(page).toContain("preset-chips");
  });

  it("shows the live minutes conversion beside the input", () => {
    expect(page).toContain("formatMinutesConversion(shown.dailyTargetMinutes)");
    expect(page).toContain('aria-live="polite"');
    expect(page).toContain('id="daily-target-conversion"');
  });
});

describe("Settings page: hydration safety", () => {
  it("renders the pre-rendered defaults until hydrated, avoiding reload mismatches", () => {
    expect(page).toContain("useSyncExternalStore(subscribeNever, isClientSnapshot, isServerSnapshot)");
    expect(page).toContain("const shown = hydrated ? draft : DEFAULT_SETTINGS;");
    expect(page).toContain("formatLastBackupAt(hydrated ? lastBackupAt : null)");
    expect(page).not.toContain("setHydrated");
  });
});

describe("Settings page: backup timestamp", () => {
  it("records lastBackupAt and uses the dated filename on download", () => {
    expect(page).toContain("recordLastBackupAt(now)");
    expect(page).toContain("backupFilename(now)");
    expect(page).not.toContain('"jee-tracker-backup.json"');
  });

  it("displays the last-backed-up line and a warning badge below the buttons", () => {
    expect(page).toContain("Last backed up:");
    expect(page).toContain("formatLastBackupAt(hydrated ? lastBackupAt : null)");
    expect(page).toContain("backupWarning");
    expect(page).toContain('className="chip warn"');
  });
});

describe("Settings page: Danger Zone reset", () => {
  it("keeps Reset to defaults out of the save bar and in its own danger section", () => {
    expect(page).toContain('title="Danger Zone"');
    expect(page).toContain('className="danger-zone"');
    const saveBar = page.slice(page.indexOf("save-bar"), page.indexOf("Danger Zone"));
    expect(saveBar).not.toContain("Reset to defaults");
    expect(css).toContain(".danger-zone");
    expect(css).toContain("--bad-line");
  });

  it("requires typing RESET before Confirm Reset enables, via ConfirmDialog", () => {
    expect(page).toContain('confirmationWord="RESET"');
    expect(page).toContain('confirmLabel="Confirm Reset"');
    expect(dialog).toContain("confirmationWord");
    expect(dialog).toContain("disabled={!confirmationMatches}");
    expect(dialog).toContain("typed.trim() === confirmationWord");
  });

  it("supports Escape and backdrop click to close, with focus moved into the dialog", () => {
    expect(dialog).toContain('event.key === "Escape"');
    expect(dialog).toContain("onClick={handleCancel}");
    expect(dialog).toContain('role="dialog"');
    expect(dialog).toContain('aria-modal="true"');
    expect(dialog).toContain('htmlFor={inputId}');
  });
});

describe("Settings page: ink-bleed theme", () => {
  it("queues the select as the ink origin and ThemeApplier consumes it", () => {
    expect(page).toContain("queueInkOrigin(origin)");
    expect(themeApplier).toContain("takeQueuedInkOrigin()");
    expect(themeApplier).toContain("applyThemeWithInkBleed");
  });

  it("credits the upstream Vruntime Labs ink theme", () => {
    expect(inkbleed).toContain("Vruntime Labs");
    expect(inkbleed).toContain("vruntime-ink-theme");
    expect(inkbleed).toContain("startViewTransition");
  });
});
