import { invoke } from "@tauri-apps/api/core";
import { collectBackup, type BackupData } from "./backup";
import { safeFilename } from "./markdownio";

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

// Write one timestamped archive into dir. Returns the filename written plus the
// snapshot used, so callers (prune/mirror) reuse it instead of re-querying.
export async function performAutobackup(
  dir: string
): Promise<{ file: string; data: BackupData }> {
  const data = await collectBackup();
  const name = `uninotes-auto-${stamp()}.json`;
  await invoke("write_text_file", {
    path: `${dir}/${name}`,
    contents: JSON.stringify(data, null, 2),
  });
  return { file: name, data };
}

const ARCHIVE_RE = /^uninotes-auto-.*\.json$/;

// Delete auto archives beyond the newest keepN. Names sort lexicographically =
// chronologically (sortable stamp). Only touches uninotes-auto-*.json; never
// throws — a prune failure must not fail the backup.
export async function pruneOldBackups(
  dir: string,
  keepN: number
): Promise<void> {
  if (keepN < 1) return;
  try {
    const names = await invoke<string[]>("list_dir", { path: dir });
    const archives = names.filter((n) => ARCHIVE_RE.test(n)).sort();
    const stale = archives.slice(0, Math.max(0, archives.length - keepN));
    for (const name of stale) {
      try {
        await invoke("remove_file", { path: `${dir}/${name}` });
      } catch (e) {
        console.warn("Prune failed for", name, e);
      }
    }
  } catch (e) {
    console.warn("Prune skipped:", e);
  }
}

// Rewrite dir/mirror/ as one .md per active note (overwrite each run: stale
// files cleared first, so deleted notes leave no orphan). Never throws.
export async function writeMarkdownMirror(
  dir: string,
  data: BackupData
): Promise<void> {
  const mirrorDir = `${dir}/mirror`;
  try {
    await invoke("create_dir", { path: mirrorDir });
    // Clear stale mirror files before writing the current set.
    const existing = await invoke<string[]>("list_dir", { path: mirrorDir });
    for (const name of existing) {
      if (name.toLowerCase().endsWith(".md")) {
        try {
          await invoke("remove_file", { path: `${mirrorDir}/${name}` });
        } catch (e) {
          console.warn("Mirror clear failed for", name, e);
        }
      }
    }
    for (const note of data.notes) {
      if (note.status !== "active") continue;
      const file = `${mirrorDir}/${safeFilename(note.title)}-${note.id}.md`;
      try {
        await invoke("write_text_file", { path: file, contents: note.content });
      } catch (e) {
        console.warn("Mirror write failed for note", note.id, e);
      }
    }
  } catch (e) {
    console.warn("Mirror skipped:", e);
  }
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
    const { file, data } = await performAutobackup(s.dir);
    localStorage.setItem(LAST_KEY, new Date().toISOString());
    // Retention + mirror run off the same snapshot; both swallow their own
    // errors, so neither can flip the archive's success.
    await pruneOldBackups(s.dir, s.keepN);
    await writeMarkdownMirror(s.dir, data);
    return { ok: true, file };
  } catch (e) {
    console.error("Autobackup failed:", e);
    return { ok: false, error: (e as Error).message ?? String(e) };
  }
}
