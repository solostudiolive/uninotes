import { invoke } from "@tauri-apps/api/core";
import { collectBackup } from "./backup";

// Automatic JSON workspace backups to a user-chosen folder.
// Settings live in localStorage (theme pattern) — no DB migration.
// keepN is stored here but enforced in 10-02 (retention prune).

export interface AutobackupSettings {
  enabled: boolean;
  dir: string | null;
  intervalMin: number;
  keepN: number;
}

const SETTINGS_KEY = "uninotes.autobackup";
const LAST_KEY = "uninotes.autobackup.last";

const DEFAULTS: AutobackupSettings = {
  enabled: false,
  dir: null,
  intervalMin: 10,
  keepN: 10,
};

export function loadAutobackupSettings(): AutobackupSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveAutobackupSettings(s: AutobackupSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

// ISO timestamp of the last successful auto-backup, or null.
export function lastAutobackupAt(): string | null {
  return localStorage.getItem(LAST_KEY);
}

// Filesystem-safe, sortable local-time stamp: YYYYMMDD-HHmmss.
function stamp(now = new Date()): string {
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return (
    `${now.getFullYear()}${p(now.getMonth() + 1)}${p(now.getDate())}` +
    `-${p(now.getHours())}${p(now.getMinutes())}${p(now.getSeconds())}`
  );
}

// Write one timestamped archive into dir. Returns the filename written.
export async function performAutobackup(dir: string): Promise<string> {
  const data = await collectBackup();
  const name = `uninotes-auto-${stamp()}.json`;
  await invoke("write_text_file", {
    path: `${dir}/${name}`,
    contents: JSON.stringify(data, null, 2),
  });
  return name;
}

export interface AutobackupResult {
  ok: boolean;
  file?: string;
  error?: string;
}

// Guarded runner: no-op when disabled or folder unset; never throws.
// Records the success timestamp for the settings UI.
export async function runAutobackup(
  s: AutobackupSettings
): Promise<AutobackupResult> {
  if (!s.enabled || !s.dir) return { ok: false, error: "disabled" };
  try {
    const file = await performAutobackup(s.dir);
    localStorage.setItem(LAST_KEY, new Date().toISOString());
    return { ok: true, file };
  } catch (e) {
    console.error("Autobackup failed:", e);
    return { ok: false, error: (e as Error).message ?? String(e) };
  }
}
