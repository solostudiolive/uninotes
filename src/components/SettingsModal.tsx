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
  DEFAULT_TAG_STYLES,
  type Appearance,
  type UiFontKey,
  type EditorFontKey,
  type TagKey,
  type TagStyle,
} from "../lib/appearance";
import {
  IconType,
  IconPalette,
  IconInfo,
  IconDownload,
  IconUpload,
  IconLogo,
  IconClose,
  IconCloud,
  IconSync,
} from "./icons";
import type { SyncSettings, SyncResult } from "../lib/sync";

const APP_VERSION = "0.4.0";

type Tab = "editor" | "appearance" | "sync" | "about";

interface Props {
  onClose: () => void;
  theme: Theme;
  onSetTheme: (t: Theme) => void;
  appearance: Appearance;
  onUpdateAppearance: (patch: Partial<Appearance>) => void;
  autobackup: AutobackupSettings;
  onAutobackupChange: (patch: Partial<AutobackupSettings>) => void;
  syncSettings: SyncSettings;
  onSyncSettingsChange: (patch: Partial<SyncSettings>) => void;
  onTriggerSync: () => Promise<void | SyncResult>;
  isSyncing: boolean;
  syncResultMsg: string | null;
  onRestored: () => void;
}

const TABS: { key: Tab; label: string; icon: ReactNode; keywords: string }[] = [
  { key: "editor",     label: "Editor",       icon: <IconType size={17} />,     keywords: "font family size line height width padding typography" },
  { key: "appearance", label: "Appearance",   icon: <IconPalette size={17} />,  keywords: "theme light dark color app font ui scale layout sidebar list width" },
  { key: "sync",       label: "Sync & Backup", icon: <IconCloud size={17} />,   keywords: "sync cloud dropbox google drive onedrive multi device auto sync backup restore auto interval folder export import data" },
  { key: "about",      label: "About",         icon: <IconInfo size={17} />,    keywords: "version about uninotes" },
];

const LINE_HEIGHT_PRESETS = [
  { value: 1.2, label: "Tight (1.2)" },
  { value: 1.4, label: "Compact (1.4)" },
  { value: 1.6, label: "Normal (1.6)" },
  { value: 1.7, label: "Default (1.7)" },
  { value: 1.8, label: "Relaxed (1.8)" },
  { value: 2.0, label: "Loose (2.0)" },
] as const;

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
  syncSettings,
  onSyncSettingsChange,
  onTriggerSync,
  isSyncing,
  syncResultMsg,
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

  const pickSyncDir = async () => {
    const dir = await openDialog({ directory: true, multiple: false });
    if (dir && typeof dir === "string") onSyncSettingsChange({ folder: dir });
  };

  const [customLineHeight, setCustomLineHeight] = useState(false);

  const activeLhPreset = LINE_HEIGHT_PRESETS.find(
    (p) => Math.abs(p.value - appearance.editorLineHeight) < 0.02
  );
  const showCustomLh = customLineHeight || !activeLhPreset;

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
                <Row
                  label="Line Height"
                  desc="Spacing between lines (preset or custom multiplier)."
                >
                  <div className="set-num-unit">
                    <select
                      className="set-select"
                      value={
                        !showCustomLh && activeLhPreset
                          ? String(activeLhPreset.value)
                          : "custom"
                      }
                      onChange={(e) => {
                        if (e.target.value === "custom") {
                          setCustomLineHeight(true);
                        } else {
                          setCustomLineHeight(false);
                          set({ editorLineHeight: Number(e.target.value) });
                        }
                      }}
                    >
                      {LINE_HEIGHT_PRESETS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                      <option value="custom">Custom…</option>
                    </select>
                    {showCustomLh && (
                      <div className="set-num-unit" style={{ marginLeft: 6 }}>
                        <NumField
                          value={appearance.editorLineHeight}
                          min={1.0}
                          max={3.0}
                          step={0.05}
                          isFloat
                          onCommit={(n) => set({ editorLineHeight: n })}
                        />
                        <span className="set-unit">x</span>
                      </div>
                    )}
                  </div>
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

                <div className="set-group-title">Tag Typography</div>
                <div className="set-tag-desc">
                  Fine-tune spacing and size for individual HTML elements rendered in rich preview mode.
                </div>
                <TagStylePanel
                  tagStyles={appearance.tagStyles || {}}
                  onChange={(ts) => set({ tagStyles: ts })}
                />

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

            {tab === "sync" && (
              <>
                <div className="set-group-title">Cloud Folder Sync</div>
                <div className="set-banner">
                  Synchronize your notes seamlessly across multiple devices using <strong>Dropbox</strong>, <strong>Google Drive</strong>, <strong>OneDrive</strong>, or any shared folder.
                </div>

                <Row
                  label="Auto-Sync"
                  desc="Automatically sync changes on launch, periodic interval, window focus, and close."
                >
                  <Toggle
                    on={syncSettings.enabled}
                    onChange={(v) => onSyncSettingsChange({ enabled: v })}
                  />
                </Row>

                <Row
                  label="Sync Folder"
                  desc={syncSettings.folder ?? "No folder chosen (Select your Dropbox / Google Drive folder)"}
                >
                  <button className="set-btn" onClick={pickSyncDir}>
                    Choose…
                  </button>
                </Row>

                <Row
                  label="Device Name"
                  desc="Identify this computer in sync logs."
                >
                  <input
                    className="set-text-input"
                    type="text"
                    value={syncSettings.deviceName}
                    onChange={(e) =>
                      onSyncSettingsChange({ deviceName: e.target.value })
                    }
                    placeholder="e.g. My Laptop"
                  />
                </Row>

                <Row
                  label="Interval"
                  desc="How frequently to check for cloud updates."
                >
                  <select
                    className="set-select"
                    value={syncSettings.intervalMin}
                    disabled={!syncSettings.enabled}
                    onChange={(e) =>
                      onSyncSettingsChange({
                        intervalMin: Number(e.target.value),
                      })
                    }
                  >
                    <option value={1}>Every 1 min</option>
                    <option value={5}>Every 5 min</option>
                    <option value={10}>Every 10 min</option>
                    <option value={30}>Every 30 min</option>
                  </select>
                </Row>

                <div className="set-sync-action-row">
                  <button
                    className="set-btn set-btn--primary"
                    disabled={!syncSettings.folder || isSyncing}
                    onClick={onTriggerSync}
                  >
                    <IconSync size={15} className={isSyncing ? "spin" : ""} />
                    {isSyncing ? "Syncing now…" : "Sync Now"}
                  </button>
                </div>

                {syncResultMsg && (
                  <div className="set-status set-status--sync">
                    {syncResultMsg}
                  </div>
                )}

                <div className="set-note">
                  {syncSettings.lastSyncAt ? (
                    <>
                      Last sync:{" "}
                      {new Date(syncSettings.lastSyncAt).toLocaleString()}
                      {syncSettings.lastSyncDevice &&
                        ` • ${syncSettings.lastSyncDevice}`}
                    </>
                  ) : (
                    "Never synced yet"
                  )}
                </div>

                <div className="set-group-title" style={{ marginTop: 24 }}>
                  How Multi-Device Setup Works
                </div>
                <div className="set-help-box">
                  <ol style={{ margin: 0, paddingLeft: 18, lineHeight: 1.6 }}>
                    <li>
                      Install <strong>Dropbox</strong> or{" "}
                      <strong>Google Drive for Desktop</strong> on all your devices.
                    </li>
                    <li>
                      Create a folder inside your cloud drive (e.g.{" "}
                      <code>UniNotesSync</code>) and select it above on each device.
                    </li>
                    <li>
                      Turn on <strong>Auto-Sync</strong>. UniNotes will automatically
                      merge and synchronize your notes between all your devices!
                    </li>
                  </ol>
                </div>

                {/* ── Backup ───────────────────────────────────────────── */}
                <div className="set-sync-divider" />

                <div className="set-group-title">Manual Backup</div>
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

                <div className="set-group-title">Auto-Backup</div>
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

// ─── Tag Typography Panel ────────────────────────────────────────────────────

type TagField = keyof TagStyle; // "fontSize" | "lineHeight" | "marginTop" | "marginBottom"

interface TagMeta {
  label: string;
  badge: string;
  desc: string;
  /** Which of the 4 controls to show. Defaults to all 4 if omitted. */
  fields?: TagField[];
}

const TAG_META: Record<TagKey, TagMeta> = {
  // Headings — all 4 controls
  h1: { label: "Heading 1", badge: "H1", desc: "# Title — main page heading" },
  h2: { label: "Heading 2", badge: "H2", desc: "## Section — major section" },
  h3: { label: "Heading 3", badge: "H3", desc: "### Sub-section heading" },
  h4: { label: "Heading 4", badge: "H4", desc: "#### Minor section heading" },
  h5: { label: "Heading 5", badge: "H5", desc: "##### Small heading" },
  h6: { label: "Heading 6", badge: "H6", desc: "###### Smallest heading" },
  // Text & inline — fontSize + lineHeight only (no block margins)
  p:      { label: "Paragraph",   badge: "P",   desc: "Body text block",              fields: ["fontSize", "lineHeight", "marginTop", "marginBottom"] },
  a:      { label: "Link",        badge: "A",   desc: "[text](url) — hyperlink",      fields: ["fontSize", "lineHeight"] },
  strong: { label: "Bold",        badge: "B",   desc: "**bold** text",                fields: ["fontSize", "lineHeight"] },
  em:     { label: "Italic",      badge: "I",   desc: "_italic_ text",                fields: ["fontSize", "lineHeight"] },
  del:    { label: "Strikethrough", badge: "~~", desc: "~~deleted~~ text",            fields: ["fontSize", "lineHeight"] },
  // Block elements — all 4 controls
  blockquote: { label: "Blockquote", badge: "❝",   desc: "> quoted or callout block" },
  pre:        { label: "Code Block", badge: "pre", desc: "``` fenced code block container" },
  code:       { label: "Inline Code", badge: "`",  desc: "`inline` code span",        fields: ["fontSize", "lineHeight"] },
  // Lists
  ul: { label: "Unordered List", badge: "• —", desc: "- bullet list container" },
  ol: { label: "Ordered List",   badge: "1.",  desc: "1. numbered list container" },
  li: { label: "List Item",      badge: "li",  desc: "Individual list item row",      fields: ["fontSize", "lineHeight", "marginTop", "marginBottom"] },
  // Tables
  table: { label: "Table",        badge: "⊞",  desc: "| table | container |" },
  th:    { label: "Table Header", badge: "TH", desc: "| **header** | cell |",         fields: ["fontSize", "lineHeight"] },
  td:    { label: "Table Cell",   badge: "TD", desc: "| data | cell |",               fields: ["fontSize", "lineHeight"] },
  // Other
  hr:  { label: "Horizontal Rule", badge: "—", desc: "--- divider line",              fields: ["marginTop", "marginBottom"] },
  img: { label: "Image",           badge: "🖼", desc: "![alt](src) image",            fields: ["marginTop", "marginBottom"] },
};

const TAG_GROUPS: { label: string; tags: TagKey[] }[] = [
  { label: "Headings",     tags: ["h1", "h2", "h3", "h4", "h5", "h6"] },
  { label: "Text & Inline", tags: ["p", "a", "strong", "em", "del"] },
  { label: "Blocks",       tags: ["blockquote", "pre", "code"] },
  { label: "Lists",        tags: ["ul", "ol", "li"] },
  { label: "Tables",       tags: ["table", "th", "td"] },
  { label: "Other",        tags: ["hr", "img"] },
];

const ALL_FIELDS: { key: TagField; label: string; unit: string; min: number; max: number }[] = [
  { key: "fontSize",     label: "Font Size",     unit: "em", min: 0.5, max: 4.0 },
  { key: "lineHeight",   label: "Line Height",   unit: "×",  min: 1.0, max: 3.0 },
  { key: "marginTop",    label: "Margin Top",    unit: "em", min: 0,   max: 4.0 },
  { key: "marginBottom", label: "Margin Bottom", unit: "em", min: 0,   max: 4.0 },
];

function TagStylePanel({
  tagStyles,
  onChange,
}: {
  tagStyles: Partial<Record<TagKey, TagStyle>>;
  onChange: (ts: Partial<Record<TagKey, TagStyle>>) => void;
}) {
  const [openTag, setOpenTag] = useState<TagKey | null>(null);

  const setField = (tag: TagKey, field: TagField, val: number) => {
    const cur = tagStyles[tag] || {};
    onChange({ ...tagStyles, [tag]: { ...cur, [field]: val } });
  };

  const resetTag = (tag: TagKey) => {
    const next = { ...tagStyles };
    delete next[tag];
    onChange(next);
  };

  const hasOverride = (tag: TagKey) =>
    !!tagStyles[tag] && Object.keys(tagStyles[tag]!).length > 0;

  const resolvedVal = (tag: TagKey, field: TagField): number => {
    const user = tagStyles[tag] || {};
    const def  = DEFAULT_TAG_STYLES[tag];
    return user[field] !== undefined ? (user[field] as number) : def[field];
  };

  return (
    <div className="set-tag-panel">
      {TAG_GROUPS.map((group) => (
        <div key={group.label} className="set-tag-group">
          <div className="set-tag-group-label">{group.label}</div>
          {group.tags.map((tag) => {
            const meta     = TAG_META[tag];
            const def      = DEFAULT_TAG_STYLES[tag];
            const fields   = meta.fields ?? ALL_FIELDS.map((f) => f.key);
            const isOpen   = openTag === tag;
            const fs       = resolvedVal(tag, "fontSize");
            const lh       = resolvedVal(tag, "lineHeight");
            const showSummary = fields.includes("fontSize") && fields.includes("lineHeight");

            return (
              <div
                key={tag}
                className={"set-tag-card" + (isOpen ? " open" : "") + (hasOverride(tag) ? " modified" : "")}
              >
                <button
                  className="set-tag-header"
                  onClick={() => setOpenTag(isOpen ? null : tag)}
                >
                  <span className="set-tag-badge">{meta.badge}</span>
                  <span className="set-tag-info">
                    <span className="set-tag-label">{meta.label}</span>
                    <span className="set-tag-subdesc">{meta.desc}</span>
                  </span>
                  {showSummary && (
                    <span className="set-tag-summary">
                      {fs.toFixed(2)}em · lh {lh.toFixed(2)}
                    </span>
                  )}
                  {!showSummary && (
                    <span className="set-tag-summary">
                      ↑ {resolvedVal(tag, "marginTop").toFixed(2)} ↓ {resolvedVal(tag, "marginBottom").toFixed(2)}em
                    </span>
                  )}
                  {hasOverride(tag) && <span className="set-tag-dot" title="Custom values" />}
                  <span className="set-tag-chevron">{isOpen ? "▲" : "▼"}</span>
                </button>

                {isOpen && (
                  <div className="set-tag-body">
                    <div className="set-tag-grid">
                      {ALL_FIELDS.filter((f) => fields.includes(f.key)).map((f) => {
                        const val = resolvedVal(tag, f.key);
                        return (
                          <div key={f.key} className="set-tag-field">
                            <label className="set-tag-field-label">{f.label}</label>
                            <div className="set-num-unit">
                              <NumField
                                value={val}
                                min={f.min}
                                max={f.max}
                                step={0.05}
                                isFloat
                                onCommit={(n) => setField(tag, f.key, n)}
                              />
                              <span className="set-unit">{f.unit}</span>
                            </div>
                            <span className="set-tag-field-hint">
                              default: {def[f.key]}{f.unit === "em" ? "em" : ""}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {hasOverride(tag) && (
                      <button className="set-tag-reset" onClick={() => resetTag(tag)}>
                        Reset to defaults
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// Numeric field that allows free typing (clearing, multi-digit) and only
// commits a clamped value — while in range on change, and normalized on blur.
function NumField({
  value,
  min,
  max,
  step,
  isFloat,
  disabled,
  onCommit,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  isFloat?: boolean;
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

  const roundVal = (n: number) =>
    isFloat ? Math.round(n * 100) / 100 : Math.round(n);

  return (
    <input
      className="set-num"
      type="number"
      min={min}
      max={max}
      step={step ?? (isFloat ? 0.05 : 1)}
      disabled={disabled}
      value={str}
      onChange={(e) => {
        const raw = e.target.value;
        setStr(raw);
        const n = Number(raw);
        if (raw.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) {
          const rounded = roundVal(n);
          committed.current = rounded;
          onCommit(rounded);
        }
      }}
      onBlur={() => {
        const n = Number(str);
        const c = clamp(Number.isFinite(n) ? roundVal(n) : min, min, max);
        committed.current = c;
        onCommit(c);
        setStr(String(c));
      }}
    />
  );
}
