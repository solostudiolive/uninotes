# Project State

## Project Reference

See: .paul/PROJECT.md (updated 2026-07-15)

**Core value:** Every premium note-taking feature, free — no paywall, no subscription.
**Current focus:** v0.4 UI Refresh — restyle to notepad.html reference mock (rounded corners, custom titlebar, softer palette, tighter layout).

## Current Position

Version: v0.3.0 (tagged)
Milestone: v0.4 UI Refresh
Phase: 12 of 13 (Custom Titlebar) — Planning
Plan: 12-01 created, awaiting approval
Status: PLAN created, ready for APPLY
Last activity: 2026-07-16 — Created .paul/phases/12-custom-titlebar/12-01-PLAN.md

Progress:
- v0.1 Initial Release: [██████████] 100% ✓
- v0.2 Hardening: [██████████] 100% ✓
- v0.3 Autobackup: [██████████] 100% ✓ (10-01 ✓, 10-02 ✓)
- v0.4 UI Refresh: [███░░░░░░░] 33% (11 ✓, 12 ○, 13 ○)

## Loop Position

Current loop state:
```
PLAN ──▶ APPLY ──▶ UNIFY
  ✓        ○        ○     [Plan 12-01 created, awaiting approval]
```

## Accumulated Context

### Decisions
- Tauri + React stack (lightweight vs Electron)
- Local SQLite storage + markdown import/export; no server this milestone
- All pro features free (core differentiator)
- Editor = TipTap v3 WYSIWYG + markdown-mode toggle; content stored as markdown (Phase 2)
- TableKit + URL images; counts derived from content string
- Guarded markdown serialization (never breaks autosave)
- Inter UI font (offline) + monospace editor body
- Additive-only DB migrations (v1→v4); notebooks flat; tags many-to-many with dedup + orphan cleanup
- Templates store raw {{vars}}, resolved at note creation
- Multi-tab: session-only, tabs hold full Note objects (survive filtering)
- Note lifecycle: soft delete (active→archived→trashed), permanent delete explicit+confirmed, clears note_tags; views status-scoped (05-01)
- Search: LIKE substring (not FTS5), escaped %/_ , ANDed into view filter; scoped to current view (05-02)
- Reminders: reminder_at (migration v6, nullable), in-app ⏰ only (no OS notifications); Reminders view sorts due-asc (05-03)
- Nested notebooks: parent_id (migration v7), tree render, parent selection includes descendant notes (notebook_id IN); delete promotes children to top (05-03, off-plan)
- Editor chrome: single combined toolbar (note actions + formatting) via lifted TipTap instance; browser-style tabs; sharp corners (radius 0); folder/heart icons; refreshed design tokens (05-03, off-plan)
- Added dep: @tiptap/extension-highlight
- 2026-07-08 (06-01): Markdown file I/O uses custom Rust invoke commands (write_text_file/read_text_file, std::fs) instead of tauri-plugin-fs — avoids fs-scope config for dialog-returned paths. plugin-fs later pruned in 06-03.
- 2026-07-08 (06-02): Theme = data-theme attr on <html>, set in main.tsx before render (no flash); localStorage canonical, system pref seeds first-run default only. Accent single-sourced via --accent-rgb.
- 2026-07-08 (06-03): Windows installers via tauri build → MSI (WiX) + NSIS (.exe, currentUser). Unsigned, no updater, Windows-only this host. plugin-fs dep removed.
- 2026-07-09: Added Phase 9 UI Refresh to v0.2 (user chose to extend milestone rather than close it) — Nuvopad-style redesign per reference D:\DOWNLOADS\notepad.png. v0.2 close deferred until Phase 9 done.
- 2026-07-09 (09-01): Sectioned sidebar + count badges (SQL GROUP BY maps); fixed-position popover pattern (ReminderPicker); sharp corners re-confirmed
- 2026-07-09 (09-03): Backup = versioned JSON (5 tables), Merge (id remap) / Replace (confirmed wipe) restore; rail ⚙ settings popover now home for future settings
- 2026-07-09 (09-02): Editor bar formatting-left/actions-right; centered 760px column, title rule on .editor-header; status bar consumes lifted onModeChange/onCursor state; no Ln in rich mode; unsaved dot = --accent
- 2026-07-09 (09-02 process): APPLY found work pre-implemented from prior session (STATE lag) — validated vs plan, build green, checkpoint approved
- 2026-07-15 (10-01): Autobackup engine — localStorage settings (enabled/dir/intervalMin/keepN), interval timer + onCloseRequested final backup, reuse collectBackup. runAutobackup never throws (close never blocked). keepN stored, enforced in 10-02. Added capability core:window:allow-destroy (needed for .destroy()). Applied prior session, unified 07-15 (STATE lag again).
- 2026-07-15 (v0.4 milestone): UI restyle per notepad.html mock (repo root) — rounded corners RETURN (reverses 05-03/09 sharp-corners decision, user-directed), softer palette (accent #4657ce, warm grays), custom titlebar (decorations:false), tighter widths. Mock's "Upgrade" button excluded — violates all-free core value.
- 2026-07-15 (11-01): Reskin shipped CSS-only in App.css. Radius scale --radius-sm 5/--radius 6/--radius-lg 8/--radius-pill 9; new surface tokens --bg-hover/--bg-active/--badge (light+dark). Flat selection surfaces replace accent bars/tints (rail/sidebar/notelist). Active tab = editor bg + inset 2px accent underline. hbtn.on = accent tint. Auto-fixed dark leaks (#40434c, #4a4d55), old-accent selectedCell tint, danger hexes → var(--danger). Inter font kept.
- 2026-07-15 (10-02): Retention + mirror + indicator. New app invoke commands list_dir/remove_file/create_dir (no plugin-fs, no capability change). pruneOldBackups sorts sortable-stamp names, keeps newest keepN, only touches uninotes-auto-*.json. writeMarkdownMirror = flat clear-then-write mirror/ of active notes (reuses one collectBackup snapshot). Status-bar "Backed up HH:MM" (accent). prune/mirror swallow errors — never block archive/close. Phase 10 + v0.3 milestone complete.

### Deferred Issues
| Issue | Origin | Effort | Revisit |
|-------|--------|--------|---------|
| ~~ISSUE-001: table/image markdown round-trip fidelity~~ | Phase 2 / 02-02 | M | RESOLVED 07-01 — Markdown html:true; tables/images round-trip (complex tables as HTML) |
| ISSUE-004: in-cell hardBreak collapses to space in *simple GFM* tables (survives in HTML-fallback tables) | Phase 7 / 07-01 | S | Future — needs custom HardBreak serialize spec + dep; cosmetic, deferred per plan guard |
| ~~ISSUE-002: `zen` state dead code~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — re-exposed as fullscreen toggle |
| ~~ISSUE-003: hover bg hardcode old accent rgba(85,102,246)~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — tokenized to --accent-rgb |

### Blockers/Concerns
- editor chunk 598kB (now lazy-loaded) — deeper split a future option
- Installers self-signed → no SmartScreen trust; real OV/EV cert a future milestone
- ISSUE-004 (in-cell break, simple GFM tables) — cosmetic, deferred
- Exported .md contains embedded HTML for complex tables (accepted 07-01)
- Last-backup status indicator lives in statusbar-right → hidden when no note open (cosmetic; backups still run). Future polish: move to statusbar-left.

### Git State
Repo: master → origin https://github.com/solostudiolive/uninotes (public). Latest: 8ebda75 (feat(11-visual-reskin), local — not pushed). Tags v0.1.0/v0.2.0/v0.3.0 pushed.
Feature branches merged: none (all work on master). notepad.html mock now committed at repo root. Build artifacts (target/node_modules/dist) gitignored.

## Session Continuity

Last session: 2026-07-16
Stopped at: Plan 12-01 created
Next action: Review and approve plan, then run /paul:apply .paul/phases/12-custom-titlebar/12-01-PLAN.md
Resume file: .paul/phases/12-custom-titlebar/12-01-PLAN.md
Resume context: Plan decisions — titlebar ✕ calls close() (never destroy, preserves autobackup close hook); Focus icon = existing zen pane-hiding state, Zen icon = OS fullscreen (setFullscreen); theme button moves rail→titlebar; rail-logo removed; in-app DOM menus (no Tauri Menu API); 8 new core:window capabilities. Phase 13 later: rail 44/sidebar 218/list 280 widths + statusbar relayout.

---
*STATE.md — Updated after every significant action*
