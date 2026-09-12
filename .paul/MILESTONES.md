# Milestones

Completed milestone log for this project.

| Milestone | Completed | Duration | Stats |
|-----------|-----------|----------|-------|
| v0.1 Initial Release | 2026-07-08 | ~1 day | 6 phases, 13 plans |
| v0.2 Hardening | 2026-07-09 | ~1 day | 3 phases, 5 plans |
| v0.3 Autobackup | 2026-07-15 | ~6 days | 1 phase, 2 plans |
| v0.4 UI Refresh | 2026-07-16 | ~8 days | 3 phases, 3 plans |
| v0.5 Sync + Polish | 2026-09-12 | ~2mo* (pre-implemented)**, APPLIED ✓ + UNIFIED ✓ | 3 phases, 3 plans |

---

## ✅ v0.3 Autobackup (v0.3.0)

**Completed:** 2026-07-15
**Duration:** ~6 days (2026-07-09 → 2026-07-15)

### Stats

| Metric | Value |
|--------|-------|
| Phases | 1 (Phase 10) |
| Plans | 2 |
| Files changed | 8 unique (1 created) |
| New backend cmds | 3 (list_dir/remove_file/create_dir) |

### Key Accomplishments

- Hands-off autobackup: enable + pick a folder in the rail ⚙ popover, then timestamped JSON workspace archives write automatically on a fixed interval AND on window close
- Settings persisted via localStorage (theme pattern, no DB migration): enable · folder · interval · keep-N
- Retention: keep-last-N prune of `uninotes-auto-*.json` (sortable-stamp lexicographic sort; only touches the auto-json set)
- Human-readable markdown mirror: flat `mirror/` subfolder rewritten each run from active notes (deleted notes leave no orphans; JSON archives carry history)
- Status-bar "Backed up HH:MM" indicator (accent-colored), updates on each backup
- Three plugin-free Rust fs commands (list_dir/remove_file/create_dir) — no tauri-plugin-fs, no capability config
- Archives restore unchanged through the existing ⚙ Restore (Merge/Replace) flow

### Key Decisions

- Autobackup settings in localStorage (theme pattern), no DB migration — keep-N stored in the shape from 10-01, enforced in 10-02
- runAutobackup never throws; prune/mirror swallow own errors — backup/close must never block or trap the user
- Autobackup fs via new app invoke commands, not plugin-fs (pruned 06-03) — app commands need no capability config
- Markdown mirror = flat overwrite-each-run subfolder of active notes — human-readable current state, JSON carries history
- Added capability core:window:allow-destroy (10-01) — required for getCurrentWindow().destroy() on the close hook
- prune + mirror reuse the single collectBackup snapshot from performAutobackup (no double DB query)

### Deferred / Open

- Last-backup indicator in statusbar-right → hidden when no note open (cosmetic; backups still run) — future: move to statusbar-left
- Out of scope by design: skip-if-unchanged, mirror on/off toggle, notebook subfolders in mirror, mirror-by-age prune
- Carried forward: editor chunk 598kB; SmartScreen/real cert; auto-updater; macOS/Linux packaging; cloud sync

---

## ✅ v0.4 UI Refresh (v0.4.0)

**Completed:** 2026-07-16
**Duration:** ~8 days

### Stats

| Metric | Value |
|--------|-------|
| Phases | 3 (11–13) |
| Plans | 3 |
| Files changed | ~12 unique |

### Key Accomplishments

- Visual reskin to `notepad.html` mock reference: rounded-corner token scale (--radius-sm 5/6/8/9), softer palette (accent #4657ce, warm grays), flat selection surfaces (--bg-hover/--bg-active), pill badges, mock-aligned tab style (active = bg + inset 2px accent underline)
- Custom titlebar: frameless window (decorations:false), in-app titlebar with File/Edit/Help DOM menus, theme/focus/zen icons, min/max/close controls
- Chrome polish: tighter layout widths (rail 44px, sidebar 218px, list 280px), statusbar relayout with amber unsaved dot, backup indicator moved to always-visible left cluster

### Key Decisions

- Rounded corners return via design token scale — user-directed, reverses Phase 5 sharp-corners decision
- Selection styling = flat surfaces (no accent bars/tints) — accent reserved for tab underline, links, toggles
- Mock's "Upgrade" button excluded — violates all-features-free core value
- Custom DOM titlebar menus (not Tauri Menu API) — simpler, styleable, no deps
- close() on ✕/Exit (not destroy()) — preserves autobackup onCloseRequested hook

### Deferred

- Real code-signing cert (self-signed only) — SmartScreen trust needs OV/EV cert
- Next milestone candidates: macOS/Linux packaging, cloud sync, auto-updater

---

## ✅ v0.5 Sync + Polish (v0.5.0)

**Completed:** 2026-09-12
**Duration:** ~2 months (work pre-implemented; plans retroactive)

> **Note:** All v0.5 work (commits d8743a4→d45d6f2 + working tree) was implemented
> before PAUL planning was introduced. Plans 14-01/15-01/16-01 are retroactive
> documentation. All three phases executed APPLY (verified code matches plan
> acceptance criteria) and UNIFY (SUMMARY.md created, loop closed).

### Stats

| Metric | Value |
|--------|-------|
| Phases | 3 (14–16) |
| Plans | 3 |
| Files changed | 12 (1 new: sync.ts) |
| New lines | ~2,000+ |
| DB migrations | v8 (GUID columns) |

### Key Accomplishments

- **Heading outline panel**: Parses H1-H6 from markdown, strips inline markdown for clean labels, click-to-scroll by text match (not DOM index — fixes mismatch where editor renders 1-3 but outline lists 1-6). New Outline.tsx + IconOutline.
- **Per-tag typography**: Configurable line-height, margins, font-size for 18 editor HTML tags (h1-h6, p, a, blockquote, pre, code, lists, tables, etc.) via CSS custom properties. TagStylePanel in SettingsModal with 6 grouped sections.
- **Folder-based two-way cloud sync**: GUID migration (v8) with auto-backfill; two-way entity reconciliation by updated_at timestamp; auto-sync on interval/focus/close; Sync & Backup settings tab; status bar sync indicator. Supports Dropbox, Google Drive, OneDrive, or any shared folder.
- **updated_at tracking**: All mutations (setFavorite, setNoteNotebook, setNoteStatus, setReminder) now update updated_at — enables sync conflict resolution.
- **Backup GUIDs**: collectBackup/restoreBackup updated to include guid columns — ensures backups round-trip correctly through sync.

### Key Decisions

- Folder-based sync (not authenticated cloud accounts) — leverages existing Dropbox/Drive/OneDrive apps, zero server, all pro features free
- GUID-based entity identity — local SQLite IDs are ephemeral, GUIDs survive across devices and enable reliable merge
- Last-write-wins by updated_at — simple, no conflict resolution UI; updated_at tracks all note/tag mutations
- History archive (last 5 snapshots) + markdown mirror in sync folder — human-readable + auditable
- Sync never blocks app close — errors swallowed, returns SyncResult instead of throwing
- Uses existing invoke commands (no new Tauri capabilities needed)

### Deferred

- Auth-based cloud sync accounts (beyond folder-based)
- Real-time sync (polling/sync-on-focus only)
- Conflict resolution UI (last-write-wins only)
- Sync payload encryption
- macOS/Linux packaging (Windows-only this milestone)
- Auto-updater + real OV/EV code-signing cert

---

## ✅ v0.2 Hardening (v0.2.0)

**Completed:** 2026-07-09
**Duration:** ~1 day

### Stats

| Metric | Value |
|--------|-------|
| Phases | 3 (7–9) |
| Plans | 5 |
| Files changed | 18 unique (4 created) |
| Entry bundle | 829kB → 37.6kB (editor lazy) |

### Key Accomplishments

- ISSUE-001 resolved: tables + images survive markdown round-trip (Markdown html:true; complex tables as embedded HTML) + reusable fixture docs/roundtrip-test.md
- Bundle code-split: entry 829kB → 37.6kB; react vendor + editor chunks; TipTap lazy-loads on note-open
- Signed installers: self-signed Authenticode pipeline for MSI + NSIS, documented in docs/signing.md (real cert = thumbprint swap)
- Nuvopad-style UI refresh, sharp-corner identity kept:
  - Sectioned sidebar (WORKSPACE/NOTEBOOKS/TAGS) with live count badges; note list previews, relative time, sort control
  - Editor bar restructured (formatting left / note actions right); centered 760px reading column with title rule
  - Full status bar: view label, ● Unsaved/Saved autosave indicator, words/chars, Ln:Col in source mode
  - Custom themed reminder picker + tab overflow arrows
- Workspace backup/restore: versioned JSON archive (all 5 tables), Merge (id-remap) or Replace (confirmed wipe) modes, rail ⚙ settings popover

### Key Decisions

- Markdown html:true — only lossless round-trip without custom serializers; complex tables embed HTML
- Lazy Editor + manualChunks (react / editor) — TipTap off the entry chunk
- Self-signed cert thumbprint in tauri.conf — pipeline proven; OV/EV cert later swaps thumbprint only
- Reference structure adopted, sharp corners kept (user re-confirmed)
- Popovers = position:fixed from trigger rect (ancestor overflow clips absolute)
- Backup = versioned JSON, Merge/Replace restore; tags merge by name COLLATE NOCASE

### Deferred / Open

- ISSUE-004: in-cell hardBreak collapses in simple GFM tables — cosmetic
- Editor chunk 598kB (lazy) — deeper split future option
- SmartScreen trust needs real OV/EV cert; auto-updater; macOS/Linux packaging; cloud sync

---

## ✅ v0.1 Initial Release (v0.1.0)

**Completed:** 2026-07-08
**Duration:** ~1 day

### Stats

| Metric | Value |
|--------|-------|
| Phases | 6 |
| Plans | 13 |
| Source files | 21 (src + src-tauri/src) |
| DB migrations | v1–v7 |

### Key Accomplishments

- Local-first Tauri + React desktop notes app — every pro feature free, no account/subscription
- TipTap v3 WYSIWYG editor with markdown storage + raw-markdown toggle, tables, images, word/char count
- Organization: notebooks (nested, parent_id), tags (many-to-many), favorites, sidebar filtering
- Templates with {{date}}/{{time}}/{{datetime}} vars + Nuvopad-style multi-tab editing
- Productivity: archive/trash lifecycle, view-scoped full-text search, in-app reminders
- Markdown import/export (files + folders) via native dialogs, round-trip
- Light/dark theming (persisted, no-flash) + fullscreen (zen) mode
- Windows installers (MSI 5.3M + NSIS 3.9M) built and install-verified
- Design overhaul: unified toolbar, browser-style tabs, sharp corners, tokenized design system

### Key Decisions

- Tauri + React (lightweight vs Electron); local SQLite via tauri-plugin-sql; content stored as markdown
- All pro features free — core differentiator vs Notesnook/Nuvopad paid tiers
- TipTap WYSIWYG default + markdown-source toggle
- Additive-only DB migrations (v1–v7)
- Markdown file I/O via custom Rust std::fs commands (avoids plugin-fs scope config)
- Theme = data-theme on <html>, set pre-render (no flash); localStorage canonical
- Windows MSI + NSIS installers, unsigned, currentUser install; signing/updater deferred

### Deferred / Open

- ISSUE-001: table/image markdown round-trip fidelity (custom serializer) — open
- Bundle JS ~829kB — code-split candidate
- Code-signing + auto-updater; macOS/Linux packaging; cloud sync — deferred to later milestones

---
