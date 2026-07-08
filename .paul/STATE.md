# Project State

## Project Reference

See: .paul/PROJECT.md (updated 2026-07-08)

**Core value:** Every premium note-taking feature, free — no paywall, no subscription.
**Current focus:** v0.2 Hardening — editor fidelity, bundle size, signed distribution (no new features).

## Current Position

Milestone: v0.2 Hardening (v0.2.0)
Milestone: v0.2 Hardening — all phases complete (ready to close)
Phase: 8 of 8 (Build Hardening) — ✅ Complete
Plan: 08-01 complete (code-split + self-signed signing)
Status: Phase 8 complete — v0.2 scope done; run /paul:complete-milestone
Last activity: 2026-07-09 — UNIFY 08-01 + Phase 8 transition; v0.2 scope complete

Progress:
- v0.2 Hardening: [██████████] 100% (Phase 7 fidelity + Phase 8 build hardening)

## Loop Position

Current loop state:
```
PLAN ──▶ APPLY ──▶ UNIFY
  ✓        ✓        ✓     [08-01 loop closed; Phase 8 + v0.2 scope complete]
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
Repo: master. Commits: a4b26bb (v0.1), dd62998 (v0.1 archive), 5877be0 (Phase 7). Tag v0.1.0.
No remote yet. Build artifacts (target/node_modules/dist) gitignored.

## Session Continuity

Last session: 2026-07-09
Stopped at: Phase 8 complete (v0.2 scope done) — all phases unified
Next action: /paul:complete-milestone to archive + tag v0.2
Resume file: .paul/ROADMAP.md

---
*STATE.md — Updated after every significant action*
