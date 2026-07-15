import { useEffect, useRef, useState } from "react";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import {
  exportBackup,
  readBackupFile,
  restoreBackup,
  type BackupData,
} from "../lib/backup";
import { lastAutobackupAt, type AutobackupSettings } from "../lib/autobackup";
import { IconSettings, IconDownload, IconUpload } from "./icons";

interface Props {
  onRestored: () => void; // App refreshes all state after a restore
  autobackup: AutobackupSettings;
  onAutobackupChange: (patch: Partial<AutobackupSettings>) => void;
}

export default function SettingsMenu({
  onRestored,
  autobackup,
  onAutobackupChange,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  // Pending restore data awaiting the Merge/Replace choice.
  const [pending, setPending] = useState<BackupData | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [lastAuto, setLastAuto] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const place = () => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return;
    // Rail sits at the far left; open the menu to the right of the button.
    // Clamp so the taller popover (autobackup section) stays on-screen.
    setPos({
      top: Math.min(r.top, window.innerHeight - 340),
      left: r.right + 8,
    });
  };

  useEffect(() => {
    if (open) {
      place();
      setStatus(null);
      setPending(null);
      setLastAuto(lastAutobackupAt());
    }
  }, [open]);

  const pickBackupDir = async () => {
    const dir = await openDialog({ directory: true, multiple: false });
    if (dir && typeof dir === "string") onAutobackupChange({ dir });
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const doBackup = async () => {
    try {
      const ok = await exportBackup();
      setStatus(ok ? "Backup saved." : null);
    } catch (e) {
      setStatus(`Backup failed: ${(e as Error).message}`);
    }
  };

  const pickRestore = async () => {
    try {
      const data = await readBackupFile();
      if (!data) return; // cancelled
      setPending(data);
      setStatus(
        `Backup from ${new Date(data.created_at).toLocaleString()} — ` +
          `${data.notes.length} notes, ${data.notebooks.length} notebooks, ` +
          `${data.tags.length} tags, ${data.templates.length} templates.`
      );
    } catch (e) {
      setPending(null);
      setStatus(`Restore failed: ${(e as Error).message}`);
    }
  };

  const doRestore = async (mode: "merge" | "replace") => {
    if (!pending) return;
    if (
      mode === "replace" &&
      !window.confirm("Replace ALL current data? This cannot be undone.")
    ) {
      return;
    }
    try {
      await restoreBackup(pending, mode);
      setPending(null);
      setOpen(false);
      onRestored();
    } catch (e) {
      setStatus(`Restore failed: ${(e as Error).message}`);
    }
  };

  return (
    <div ref={rootRef} className="settings-root">
      <button
        ref={btnRef}
        className={"rail-btn" + (open ? " active" : "")}
        title="Settings"
        onClick={() => setOpen((o) => !o)}
      >
        <IconSettings size={18} />
      </button>

      {open && (
        <div className="settings-pop" style={{ top: pos.top, left: pos.left }}>
          <div className="settings-title">Settings</div>
          <button type="button" className="settings-item" onClick={doBackup}>
            <IconDownload size={15} /> Back up data…
          </button>
          <button type="button" className="settings-item" onClick={pickRestore}>
            <IconUpload size={15} /> Restore backup…
          </button>
          {status && <div className="settings-status">{status}</div>}
          {pending && (
            <div className="settings-restore-choice">
              <button
                type="button"
                className="settings-choice"
                title="Add backup items alongside existing data"
                onClick={() => doRestore("merge")}
              >
                Merge
              </button>
              <button
                type="button"
                className="settings-choice danger"
                title="Wipe current data and load the backup exactly"
                onClick={() => doRestore("replace")}
              >
                Replace
              </button>
            </div>
          )}

          <div className="settings-section">
            <label className="settings-row settings-check">
              <input
                type="checkbox"
                checked={autobackup.enabled}
                onChange={(e) =>
                  onAutobackupChange({ enabled: e.target.checked })
                }
              />
              Auto-backup
            </label>
            <div
              className={
                "settings-auto-body" + (autobackup.enabled ? "" : " off")
              }
            >
              <div className="settings-row">
                <span
                  className="settings-dir"
                  title={autobackup.dir ?? "No folder chosen"}
                >
                  {autobackup.dir ?? "No folder chosen"}
                </span>
                <button
                  type="button"
                  className="settings-choice"
                  disabled={!autobackup.enabled}
                  onClick={pickBackupDir}
                >
                  Choose…
                </button>
              </div>
              <div className="settings-row">
                <span className="settings-label">Every</span>
                <select
                  value={autobackup.intervalMin}
                  disabled={!autobackup.enabled}
                  onChange={(e) =>
                    onAutobackupChange({ intervalMin: Number(e.target.value) })
                  }
                >
                  <option value={5}>5 min</option>
                  <option value={10}>10 min</option>
                  <option value={30}>30 min</option>
                  <option value={60}>60 min</option>
                </select>
                <span className="settings-label">Keep last</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={autobackup.keepN}
                  disabled={!autobackup.enabled}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n)) {
                      onAutobackupChange({
                        keepN: Math.max(1, Math.min(100, Math.round(n))),
                      });
                    }
                  }}
                />
              </div>
              <div className="settings-last">
                Last auto-backup:{" "}
                {lastAuto ? new Date(lastAuto).toLocaleString() : "never"}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
