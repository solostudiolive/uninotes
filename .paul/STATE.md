# Project State

## Project Reference

See: .paul/PROJECT.md (updated 2026-07-09)

**Core value:** Every premium note-taking feature, free — no paywall, no subscription.
**Current focus:** Between milestones — v0.2 Hardening closed; next milestone undefined.

## Current Position

Version: v0.2.0
Milestone: Awaiting next milestone
Phase: None active
Plan: None
Status: Milestone v0.2 Hardening complete — ready for next
Last activity: 2026-07-09 — v0.2 milestone closed: archived, MILESTONES.md entry, tagged v0.2.0

Progress:
- v0.1 Initial Release: [██████████] 100% ✓
- v0.2 Hardening: [██████████] 100% ✓

## Loop Position

Current loop state:
```
PLAN ──▶ APPLY ──▶ UNIFY
  ○        ○        ○     [Milestone complete — ready for next]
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

### Git State
Repo: master. Latest: ad10178 feat(09-ui-refresh) — all Phase 9 work committed. Tag v0.1.0 (v0.2.0 tag pending complete-milestone).
Feature branches merged: none (all work on master). No remote yet. Build artifacts (target/node_modules/dist) gitignored.

## Session Continuity

Last session: 2026-07-09
Stopped at: Milestone v0.2 Hardening complete (archived + tagged v0.2.0)
Next action: /paul:discuss-milestone or /paul:milestone — define next milestone (candidates: macOS/Linux packaging, cloud sync, auto-updater + real cert)
Resume file: .paul/MILESTONES.md

---
*STATE.md — Updated after every significant action*
