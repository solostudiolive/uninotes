import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { open as openDialog } from "@tauri-apps/plugin-dialog";
import {
  exportBackup,
  readBackupFile,
  restoreBackup,
  type BackupData,
} from "../lib/backup";
import { lastAutobackupAt, type AutobackupSettings } from "../lib/autobackup";
import type { Theme } from "../lib/theme";
import {
  UI_FONTS,
  EDITOR_FONTS,
  DEFAULT_APPEARANCE,
  type Appearance,
  type UiFontKey,
  type EditorFontKey,
} from "../lib/appearance";
import {
  IconType,
  IconPalette,
  IconInfo,
  IconDownload,
  IconUpload,
  IconLogo,
  IconClose,
} from "./icons";

const APP_VERSION = "0.4.0";

type Tab = "editor" | "appearance" | "backup" | "about";

interface Props {
  onClose: () => void;
  theme: Theme;
  onSetTheme: (t: Theme) => void;
  appearance: Appearance;
  onUpdateAppearance: (patch: Partial<Appearance>) => void;
  autobackup: AutobackupSettings;
  onAutobackupChange: (patch: Partial<AutobackupSettings>) => void;
  onRestored: () => void;
}

const TABS: { key: Tab; label: string; icon: ReactNode; keywords: string }[] = [
  { key: "editor", label: "Editor", icon: <IconType size={17} />, keywords: "font family size line height width padding typography" },
  { key: "appearance", label: "Appearance", icon: <IconPalette size={17} />, keywords: "theme light dark color app font ui scale layout sidebar list width" },
  { key: "backup", label: "Backup", icon: <IconDownload size={17} />, keywords: "backup restore auto interval folder export import data" },
  { key: "about", label: "About", icon: <IconInfo size={17} />, keywords: "version about uninotes" },
];

// Row: label + description on the left, control on the right.
function Row({
  label,
  desc,
  children,
}: {
  label: string;
  desc?: string;
  children: ReactNode;
}) {
  return (
    <div className="set-row">
      <div className="set-row-text">
        <div className="set-row-label">{label}</div>
        {desc && <div className="set-row-desc">{desc}</div>}
      </div>
      <div className="set-row-control">{children}</div>
    </div>
  );
}

function Toggle({
  on,
  onChange,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      className={"set-toggle" + (on ? " on" : "")}
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
    >
      <span className="set-toggle-knob" />
    </button>
  );
}

export default function SettingsModal({
  onClose,
  theme,
  onSetTheme,
  appearance,
  onUpdateAppearance,
  autobackup,
  onAutobackupChange,
  onRestored,
}: Props) {
  const [tab, setTab] = useState<Tab>("editor");
  const [query, setQuery] = useState("");
  // Auto-collapse "Collapse After" field. Stored in seconds; edited via a local
  // string so partial input (empty, multi-digit) isn't clamped mid-type.
  const initUnit: "sec" | "min" =
    appearance.sidebarAutoCollapseSec % 60 === 0 &&
    appearance.sidebarAutoCollapseSec >= 60
      ? "min"
      : "sec";
  const [collapseUnit, setCollapseUnit] = useState<"sec" | "min">(initUnit);
  const [collapseStr, setCollapseStr] = useState<string>(
    String(
      initUnit === "min"
        ? Math.round(appearance.sidebarAutoCollapseSec / 60)
        : appearance.sidebarAutoCollapseSec
    )
  );

  const changeCollapseUnit = (u: "sec" | "min") => {
    setCollapseUnit(u);
    const secs = appearance.sidebarAutoCollapseSec;
    setCollapseStr(String(u === "min" ? Math.max(1, Math.round(secs / 60)) : secs));
  };

  const changeCollapseVal = (raw: string) => {
    setCollapseStr(raw);
    const n = Number(raw);
    if (raw.trim() !== "" && Number.isFinite(n) && n > 0) {
      set({
        sidebarAutoCollapseSec: clamp(
          Math.round(collapseUnit === "min" ? n * 60 : n),
          5,
          3600
        ),
      });
    }
  };
  // Snapshot to restore on Cancel (everything is applied live).
  const snapshot = useRef({ theme, appearance });

  // Backup tab local state.
  const [pending, setPending] = useState<BackupData | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [lastAuto] = useState<string | null>(() => lastAutobackupAt());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") cancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cancel = () => {
    onSetTheme(snapshot.current.theme);
    onUpdateAppearance(snapshot.current.appearance);
    onClose();
  };

  const set = (patch: Partial<Appearance>) => onUpdateAppearance(patch);

  const visibleTabs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TABS;
    return TABS.filter(
      (t) => t.label.toLowerCase().includes(q) || t.keywords.includes(q)
    );
  }, [query]);

  // Keep the active tab valid when filtering.
  useEffect(() => {
    if (visibleTabs.length && !visibleTabs.some((t) => t.key === tab)) {
      setTab(visibleTabs[0].key);
    }
  }, [visibleTabs, tab]);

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
      if (!data) return;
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
    )
      return;
    try {
      await restoreBackup(pending, mode);
      setPending(null);
      setStatus("Restore complete.");
      onRestored();
    } catch (e) {
      setStatus(`Restore failed: ${(e as Error).message}`);
    }
  };

  const pickBackupDir = async () => {
    const dir = await openDialog({ directory: true, multiple: false });
    if (dir && typeof dir === "string") onAutobackupChange({ dir });
  };

  const lineHeightValue = (lh: number) =>
    lh <= 1.45 ? "1.4" : lh <= 1.65 ? "1.6" : lh <= 1.85 ? "1.8" : "2";

  const paraSpacingValue = (g: number) =>
    g <= 0.5 ? "0.4" : g <= 0.85 ? "0.7" : "1";

  return (
    <div className="set-overlay" onClick={cancel}>
      <div
        className="set-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="set-search">
          <input
            className="set-search-input"
            placeholder="Search settings"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="set-x" title="Close" onClick={cancel}>
            <IconClose size={16} />
          </button>
        </div>

        <div className="set-body">
          {/* Left nav */}
          <nav className="set-nav">
            {visibleTabs.map((t) => (
              <button
                key={t.key}
                className={"set-nav-item" + (tab === t.key ? " active" : "")}
                onClick={() => setTab(t.key)}
              >
                <span className="set-nav-icon">{t.icon}</span>
                {t.label}
              </button>
            ))}
            <div className="set-version">v{APP_VERSION}</div>
          </nav>

          {/* Content */}
          <div className="set-content">
            <div className="set-crumb">
              Settings <span className="set-crumb-sep">›</span>{" "}
              <span className="set-crumb-cur">
                {TABS.find((t) => t.key === tab)?.label}
              </span>
            </div>

            {tab === "editor" && (
              <>
                <div className="set-group-title">Typography</div>
                <Row
                  label="Font Family"
                  desc="Font used in the editor. Monospace recommended."
                >
                  <select
                    className="set-select"
                    value={appearance.editorFont}
                    onChange={(e) =>
                      set({ editorFont: e.target.value as EditorFontKey })
                    }
                  >
                    {Object.entries(EDITOR_FONTS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </Row>
                <Row label="Font Size" desc="Editor text size in pixels.">
                  <div className="set-num-unit">
                    <NumField
                      value={appearance.editorFontSize}
                      min={11}
                      max={28}
                      onCommit={(n) => set({ editorFontSize: n })}
                    />
                    <span className="set-unit">px</span>
                  </div>
                </Row>
                <Row label="Line Height" desc="Spacing between lines.">
                  <select
                    className="set-select"
                    value={lineHeightValue(appearance.editorLineHeight)}
                    onChange={(e) =>
                      set({ editorLineHeight: Number(e.target.value) })
                    }
                  >
                    <option value="1.4">Compact</option>
                    <option value="1.6">Normal</option>
                    <option value="1.8">Relaxed</option>
                    <option value="2">Loose</option>
                  </select>
                </Row>
                <Row
                  label="Paragraph Spacing"
                  desc="Gap between paragraphs and blocks (rich mode)."
                >
                  <select
                    className="set-select"
                    value={paraSpacingValue(appearance.editorParaSpacing)}
                    onChange={(e) =>
                      set({ editorParaSpacing: Number(e.target.value) })
                    }
                  >
                    <option value="0.4">Compact</option>
                    <option value="0.7">Normal</option>
                    <option value="1">Relaxed</option>
                  </select>
                </Row>

                <div className="set-group-title">Layout</div>
                <Row
                  label="Full Width"
                  desc="Editor spans the whole pane instead of a centered column."
                >
                  <Toggle
                    on={appearance.editorFullWidth}
                    onChange={(v) => set({ editorFullWidth: v })}
                  />
                </Row>
                <Row label="Padding" desc="Horizontal editor padding in pixels.">
                  <div className="set-num-unit">
                    <NumField
                      value={appearance.editorPadX}
                      min={8}
                      max={120}
                      onCommit={(n) => set({ editorPadX: n })}
                    />
                    <span className="set-unit">px</span>
                  </div>
                </Row>
                <Row
                  label="Reading Width"
                  desc="Centered column width (used when Full Width is off)."
                >
                  <div className="set-num-unit">
                    <NumField
                      value={appearance.editorColumnWidth}
                      min={480}
                      max={1200}
                      step={20}
                      disabled={appearance.editorFullWidth}
                      onCommit={(n) => set({ editorColumnWidth: n })}
                    />
                    <span className="set-unit">px</span>
                  </div>
                </Row>

                <div className="set-group-title">Behavior</div>
                <Row
                  label="Word Wrap"
                  desc="Wrap long lines in Markdown source mode."
                >
                  <Toggle
                    on={appearance.editorWordWrap}
                    onChange={(v) => set({ editorWordWrap: v })}
                  />
                </Row>
                <Row
                  label="Auto-title with Date"
                  desc={'Title blank new notes with today’s date instead of "Untitled".'}
                >
                  <Toggle
                    on={appearance.autoTitleDate}
                    onChange={(v) => set({ autoTitleDate: v })}
                  />
                </Row>
              </>
            )}

            {tab === "appearance" && (
              <>
                <div className="set-group-title">Theme</div>
                <div className="set-themes">
                  {(["dark", "light"] as Theme[]).map((t) => (
                    <button
                      key={t}
                      className={
                        "set-theme-card " + t + (theme === t ? " active" : "")
                      }
                      onClick={() => onSetTheme(t)}
                    >
                      <span className="set-theme-preview">
                        <span className="set-theme-bar" />
                        <span className="set-theme-line" />
                        <span className="set-theme-line short" />
                      </span>
                      <span className="set-theme-name">
                        <span className="set-radio" data-on={theme === t} />
                        {t === "dark" ? "Dark" : "Light"}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="set-group-title">Typography</div>
                <Row label="App Font" desc="Font used across the interface.">
                  <select
                    className="set-select"
                    value={appearance.uiFont}
                    onChange={(e) =>
                      set({ uiFont: e.target.value as UiFontKey })
                    }
                  >
                    {Object.entries(UI_FONTS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </Row>
                <div className="set-group-title">Layout</div>
                <Row label="Sidebar Width" desc="Notebooks / tags column.">
                  <div className="set-num-unit">
                    <NumField
                      value={appearance.sidebarWidth}
                      min={160}
                      max={420}
                      onCommit={(n) => set({ sidebarWidth: n })}
                    />
                    <span className="set-unit">px</span>
                  </div>
                </Row>
                <Row label="Note List Width" desc="The note list column.">
                  <div className="set-num-unit">
                    <NumField
                      value={appearance.listWidth}
                      min={220}
                      max={560}
                      onCommit={(n) => set({ listWidth: n })}
                    />
                    <span className="set-unit">px</span>
                  </div>
                </Row>

                <div className="set-group-title">Behavior</div>
                <Row
                  label="Auto-collapse Sidebar"
                  desc="Collapse Notebooks and Tags after a period of inactivity."
                >
                  <Toggle
                    on={appearance.sidebarAutoCollapse}
                    onChange={(v) => set({ sidebarAutoCollapse: v })}
                  />
                </Row>
                <Row
                  label="Collapse After"
                  desc="Idle time before Notebooks and Tags collapse."
                >
                  <div className="set-num-unit">
                    <input
                      className="set-num"
                      type="number"
                      min={1}
                      max={collapseUnit === "min" ? 60 : 3600}
                      disabled={!appearance.sidebarAutoCollapse}
                      value={collapseStr}
                      onChange={(e) => changeCollapseVal(e.target.value)}
                      onBlur={() => {
                        // Normalize the field to the committed value on blur.
                        setCollapseStr(
                          String(
                            collapseUnit === "min"
                              ? Math.max(
                                  1,
                                  Math.round(
                                    appearance.sidebarAutoCollapseSec / 60
                                  )
                                )
                              : appearance.sidebarAutoCollapseSec
                          )
                        );
                      }}
                    />
                    <select
                      className="set-select set-select--unit"
                      disabled={!appearance.sidebarAutoCollapse}
                      value={collapseUnit}
                      onChange={(e) =>
                        changeCollapseUnit(e.target.value as "sec" | "min")
                      }
                    >
                      <option value="sec">Seconds</option>
                      <option value="min">Minutes</option>
                    </select>
                  </div>
                </Row>

                <button
                  className="set-reset"
                  onClick={() => {
                    onSetTheme("light");
                    onUpdateAppearance(DEFAULT_APPEARANCE);
                  }}
                >
                  Reset appearance to defaults
                </button>
              </>
            )}

            {tab === "backup" && (
              <>
                <div className="set-group-title">Manual</div>
                <Row label="Back up data" desc="Save all notes to a JSON file.">
                  <button className="set-btn" onClick={doBackup}>
                    <IconDownload size={15} /> Back up…
                  </button>
                </Row>
                <Row
                  label="Restore backup"
                  desc="Load notes from a backup file."
                >
                  <button className="set-btn" onClick={pickRestore}>
                    <IconUpload size={15} /> Restore…
                  </button>
                </Row>
                {status && <div className="set-status">{status}</div>}
                {pending && (
                  <div className="set-restore-choice">
                    <button className="set-btn" onClick={() => doRestore("merge")}>
                      Merge
                    </button>
                    <button
                      className="set-btn set-btn--danger"
                      onClick={() => doRestore("replace")}
                    >
                      Replace
                    </button>
                  </div>
                )}

                <div className="set-group-title">Automatic</div>
                <Row
                  label="Auto-backup"
                  desc="Periodically save a backup while the app runs and on close."
                >
                  <Toggle
                    on={autobackup.enabled}
                    onChange={(v) => onAutobackupChange({ enabled: v })}
                  />
                </Row>
                <Row label="Folder" desc={autobackup.dir ?? "No folder chosen"}>
                  <button
                    className="set-btn"
                    disabled={!autobackup.enabled}
                    onClick={pickBackupDir}
                  >
                    Choose…
                  </button>
                </Row>
                <Row label="Interval" desc="How often to auto-backup.">
                  <select
                    className="set-select"
                    value={autobackup.intervalMin}
                    disabled={!autobackup.enabled}
                    onChange={(e) =>
                      onAutobackupChange({ intervalMin: Number(e.target.value) })
                    }
                  >
                    <option value={5}>Every 5 min</option>
                    <option value={10}>Every 10 min</option>
                    <option value={30}>Every 30 min</option>
                    <option value={60}>Every 60 min</option>
                  </select>
                </Row>
                <Row label="Keep Last" desc="Number of recent backups to retain.">
                  <input
                    className="set-num"
                    type="number"
                    min={1}
                    max={100}
                    disabled={!autobackup.enabled}
                    value={autobackup.keepN}
                    onChange={(e) =>
                      onAutobackupChange({
                        keepN: clamp(Math.round(Number(e.target.value)), 1, 100),
                      })
                    }
                  />
                </Row>
                <div className="set-note">
                  Last auto-backup:{" "}
                  {lastAuto ? new Date(lastAuto).toLocaleString() : "never"}
                </div>
              </>
            )}

            {tab === "about" && (
              <div className="set-about">
                <span className="set-about-logo">
                  <IconLogo size={40} />
                </span>
                <div className="set-about-name">UniNotes</div>
                <div className="set-about-ver">Version {APP_VERSION}</div>
                <p className="set-about-tag">
                  Every premium note-taking feature, free — no paywall, no
                  subscription.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="set-footer">
          <button className="set-btn" onClick={cancel}>
            Cancel
          </button>
          <button className="set-btn set-btn--primary" onClick={onClose}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function clamp(n: number, lo: number, hi: number): number {
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

// Numeric field that allows free typing (clearing, multi-digit) and only
// commits a clamped value — while in range on change, and normalized on blur.
function NumField({
  value,
  min,
  max,
  step,
  disabled,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  onCommit: (n: number) => void;
}) {
  const [str, setStr] = useState(String(value));
  const committed = useRef(value);

  // Sync when the committed value changes from elsewhere (e.g. drag-resize).
  useEffect(() => {
    if (value !== committed.current) {
      committed.current = value;
      setStr(String(value));
    }
  }, [value]);

  return (
    <input
      className="set-num"
      type="number"
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      value={str}
      onChange={(e) => {
        const raw = e.target.value;
        setStr(raw);
        const n = Number(raw);
        if (raw.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) {
          committed.current = Math.round(n);
          onCommit(Math.round(n));
        }
      }}
      onBlur={() => {
        const n = Number(str);
        const c = clamp(Number.isFinite(n) ? Math.round(n) : min, min, max);
        committed.current = c;
        onCommit(c);
        setStr(String(c));
      }}
    />
  );
}
