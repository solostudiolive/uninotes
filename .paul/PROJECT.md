# Project: UniNotes

## What This Is

A cross-platform desktop note-taking app in the spirit of Notesnook and Nuvopad — rich text + markdown editor with notebooks, tags, templates, reminders, favorites, archive/trash, and full-text search. Every "pro" feature ships unlocked and free. Built local-first with Tauri + React; no account or subscription required.

## Core Value

Users get every premium note-taking feature (templates, reminders, notebooks, tags, multi-tab editing, rich tables/code blocks) with no paywall and no subscription.

## Current State

| Attribute | Value |
|-----------|-------|
| Version | 0.5.0 |
| Status | v0.5 complete — folder-based cloud sync, document outline panel, per-tag typography (all pre-implemented, plans retroactive) |
| Last Updated | 2026-09-12 |

## Requirements

### Validated (Shipped)

- [x] Desktop app shell (Tauri + React + Vite) — v0.1.0
- [x] 3-pane layout (sidebar / note list / editor) — v0.1.0
- [x] Local SQLite note store, notes persist across restarts — v0.1.0
- [x] Note create/list/edit with autosave — v0.1.0
- [x] Rich text + markdown editor (TipTap, WYSIWYG, markdown-stored) — Phase 2
- [x] Formatting toolbar (bold/italic/underline/strike, headings, lists, checklists, quotes, code, code blocks, links) — Phase 2
- [x] Tables + URL images — Phase 2
- [x] Markdown-mode toggle (WYSIWYG ⇄ raw source) — Phase 2
- [x] Word/character count — Phase 2
- [x] Notebooks + assignment + sidebar filtering — Phase 3
- [x] Favorites / pinning — Phase 3
- [x] Tags (many-to-many) + tag filtering — Phase 3
- [x] Templates (save/use/delete, {{date}}/{{time}}/{{datetime}} vars) — Phase 4
- [x] Multi-tab editing (open/switch/close, filter-independent) — Phase 4
- [x] Archive + Trash lifecycle (soft delete, restore, permanent delete) — Phase 5
- [x] Full-text search (title + content, view-scoped) — Phase 5
- [x] Reminders (due date, ⏰ indicator, overdue, Reminders view; migration v6) — Phase 5
- [x] Nested notebooks (parent_id, tree, descendant notes; migration v7) — Phase 5 (off-plan)
- [x] Design overhaul: unified toolbar, browser-style tabs, folder/heart icons, refreshed tokens, sharp corners — Phase 5 (off-plan)
- [x] Markdown import/export (files + folders), round-trip — Phase 6 (06-01)
- [x] Theming (light/dark toggle), persisted, no-flash — Phase 6 (06-02)
- [x] Fullscreen (zen) editor mode — Phase 6 (06-02, ISSUE-002 resolved)
- [x] Accent tokenized to --accent-rgb — Phase 6 (06-02, ISSUE-003 resolved)
- [x] Windows installers (MSI + NSIS) — Phase 6 (06-03)
- [x] ISSUE-001: table/image markdown round-trip fidelity — Phase 7 (07-01, Markdown html:true)
- [x] Bundle code-splitting (829kB→37.6kB entry, lazy editor) — Phase 8 (08-01)
- [x] Code-signing (self-signed pipeline) — Phase 8 (08-01); auto-updater + real cert still future
- [x] Sectioned sidebar (WORKSPACE/NOTEBOOKS/TAGS, count badges) + richer note list (previews, relative time, sort) — Phase 9 (09-01)
- [x] Editor bar restructure (formatting left / actions right) + centered reading column + full status bar (view, unsaved, Ln:Col) — Phase 9 (09-02)
- [x] Custom themed reminder picker + tab overflow arrows — Phase 9 (09-01, off-plan)
- [x] Workspace backup/restore (versioned JSON, Merge/Replace) via rail ⚙ settings popover — Phase 9 (09-03)
- [x] Autobackup engine: localStorage settings (⚙ toggle/folder/interval/keep-N), interval timer + on-close JSON snapshots — Phase 10 (10-01)
- [x] Autobackup retention (keep-N prune) + human-readable markdown mirror of active notes + status-bar last-backup indicator — Phase 10 (10-02)
- [x] Visual reskin to notepad.html mock: rounded-corner token scale, warm-gray palette + accent #4657ce, flat selection surfaces, pill badges, mock tabs, dark theme harmonized — Phase 11 (11-01)
- [x] Custom titlebar: frameless window (decorations:false), in-app titlebar (logo, File/Edit/Help menus, theme/focus/zen icons, min/max/close, drag region); close() preserves autobackup hook — Phase 12 (12-01)
- [x] Chrome polish: tighter mock widths (rail 44/sidebar 218/list 280), statusbar relayout (words·Ln·chars·Wrap·UTF-8·Markdown, amber unsaved dot), backup indicator moved to always-visible left cluster — Phase 13 (13-01)

### v0.5 Sync + Polish

- [x] Heading outline panel: H1-H6 tree from markdown, clean labels, click-to-scroll by text — Phase 14 (14-01)
- [x] Per-tag typography: configurable line-height, margins, font-size for all editor HTML tags via CSS vars — Phase 15 (15-01)
- [x] Folder-based two-way cloud sync: GUID migration (v8), entity reconciliation, auto-sync (interval/focus/close), Sync & Backup settings tab, status bar indicator — Phase 16 (16-01)

### Active (In Progress)

- (none — v0.5 milestone complete)

### Planned (Next)

- [ ] macOS / Linux packaging (next milestone)
- [ ] Cloud sync accounts (authenticated multi-device sync, beyond folder-based)
- [ ] Auto-updater + real OV/EV code-signing cert
- [ ] Cloud sync / accounts (deferred from v0.1)
- [ ] Auto-updater + real OV/EV code-signing cert

### Out of Scope (for now)

- Cloud sync accounts (auth-based) — deferred (folder-based sync ships in v0.5; auth-based sync is next milestone)
- End-to-end encrypted sync — deferred to later milestone
- Mobile apps — desktop first
- End-to-end encrypted sync — deferred to later milestone
- Mobile apps — desktop first

## Target Users

**Primary:** Power note-takers, writers, students, developers who want a full-featured notes app without a subscription.
- Value offline/local control of their data
- Comfortable with markdown
- Want templates, tags, notebooks without hitting a paywall

## Context

**Product Context:**
Reference apps — https://notesnook.com (feature-rich, E2E encrypted, subscription pro tier) and https://nuvopad.com (markdown editor, multi-tab, templates). UniNotes targets the union of their feature sets, all free.

**Technical Context:**
Local-first desktop app. No backend server in current scope. Data on device; interop via markdown files.

## Constraints

### Technical Constraints
- Desktop app built on Tauri (Rust core) + React frontend
- Cross-platform: Windows, macOS, Linux
- Local persistence via SQLite (no server)
- Import/export must round-trip standard markdown

### Business Constraints
- All features free — no paywall, no subscription tier

## Key Decisions

| Decision | Rationale | Date | Status |
|----------|-----------|------|--------|
| Tauri + React | Lightweight vs Electron, native perf, web ecosystem for editor | 2026-07-08 | Active |
| Local storage + markdown import/export, no server | Simplest start, privacy, power-user interop; sync deferred | 2026-07-08 | Active |
| All pro features free | Core differentiator vs Notesnook/Nuvopad paid tiers | 2026-07-08 | Active |
| SQLite via tauri-plugin-sql, content as markdown | Portable, no schema for rich content, sets up file export | 2026-07-08 | Active |
| TipTap v3 WYSIWYG + markdown-mode toggle | Notesnook-style rich + Nuvopad-style source; markdown stored | 2026-07-08 | Active |
| Inter UI font (offline) + monospace editor body | Consistent typography; user preference | 2026-07-08 | Active |
| Nested notebooks (parent_id, migration v7) | User request; parent selection includes descendant notes | 2026-07-08 | Active |
| Sharp corners (border-radius 0) + refreshed tokens | User design direction; flat/modern language | 2026-07-08 | Superseded (Phase 11) |
| Reminders in-app only (no OS notifications) | Local-first, no background scheduler this milestone | 2026-07-08 | Active |
| Markdown I/O via custom Rust std::fs commands | Avoids tauri-plugin-fs scope config for dialog-picked paths | 2026-07-08 | Active |
| Theme = data-theme on <html>, set pre-render | No light-theme flash; localStorage canonical | 2026-07-08 | Active |
| Windows MSI + NSIS installers, unsigned, currentUser | v0.1 local distribution; signing/updater deferred | 2026-07-08 | Superseded (self-signed, Phase 8) |
| Markdown html:true — complex tables fall back to embedded HTML | Only lossless round-trip option without custom serializers | 2026-07-09 | Active |
| Nuvopad reference structure, sharp corners kept | User re-confirmed flat identity; adopt layout, not radius | 2026-07-09 | Active |
| Popovers = position:fixed from trigger rect | Ancestor overflow clipped absolute positioning | 2026-07-09 | Active |
| Backup = versioned JSON archive (5 tables), Merge/Replace restore | Exact, human-inspectable; covers what md export can't | 2026-07-09 | Active |
| Status bar consumes lifted editor state (onModeChange/onCursor) | EditorPane owns mode; App renders status | 2026-07-09 | Active |
| Autobackup settings in localStorage (theme pattern), no DB migration | Simple, no schema churn; keep-N stored in shape | 2026-07-15 | Active |
| runAutobackup never throws; prune/mirror swallow own errors | Backup/close must never be blocked or trap the user | 2026-07-15 | Active |
| Autobackup fs via new app invoke commands (list_dir/remove_file/create_dir), not plugin-fs | plugin-fs pruned 06-03; app commands need no capability config | 2026-07-15 | Active |
| Markdown mirror = flat overwrite-each-run subfolder of active notes | Human-readable current state; JSON archives carry history | 2026-07-15 | Active |
| Rounded corners return via radius token scale (sm/base/lg/pill); notepad.html mock = design source of truth for v0.4 | User-directed restyle; reverses sharp-corners decision | 2026-07-15 | Active |
| Selection styling = flat --bg-hover/--bg-active surfaces (no accent bars/tints) | Mock pattern; accent reserved for tab underline/links/toggles | 2026-07-15 | Active |
| Mock's "Upgrade" button excluded from reskin | Violates all-features-free core value | 2026-07-15 | Active |
| Frameless window (decorations:false) + custom in-app titlebar | Match notepad.html mock; unified chrome | 2026-07-16 | Active |
| Titlebar ✕ / File→Exit call close() not destroy() | Autobackup onCloseRequested hook must run before close | 2026-07-16 | Active |
| Focus icon = zen pane-hide; Zen icon = OS fullscreen | Two distinct mock icons mapped to distinct behaviors | 2026-07-16 | Active |
| In-app DOM titlebar menus (no Tauri Menu API) | Simpler, styleable to mock, no new deps | 2026-07-16 | Active |
| Backup indicator moved to statusbar-left | Stays visible with no note open (was hidden in right cluster) | 2026-07-16 | Active |
| --warn token for amber unsaved dot | Single-source palette (parallels --danger) | 2026-07-16 | Active |

## Success Criteria

- All pro-tier features from reference apps are available and free
- App runs offline, data stored locally
- Notes round-trip to/from markdown files without loss
- [To be refined during planning]

## Tech Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Shell | Tauri (Rust) | Native window, filesystem, small footprint |
| Frontend | React | Editor + UI |
| Editor | TipTap v3 (+ tiptap-markdown, html:true) | WYSIWYG + markdown-source toggle; markdown stored |
| Database | SQLite | Local persistence |
| Interop | Markdown files | Import/export |

## Links

| Resource | URL |
|----------|-----|
| Reference | https://notesnook.com |
| Reference | https://nuvopad.com |

---
*PROJECT.md — Updated when requirements or context change*
*Last updated: 2026-09-12 after v0.5 milestone complete (cloud sync, outline, typography)*
