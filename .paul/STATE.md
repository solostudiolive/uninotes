# Project State

## Project Reference

See: .paul/PROJECT.md (updated 2026-07-08)

**Core value:** Every premium note-taking feature, free — no paywall, no subscription.
**Current focus:** v0.1 milestone COMPLETE (all 6 phases). Awaiting next milestone.

## Current Position

Milestone: v0.1 Initial Release — ✅ COMPLETE (2026-07-08)
Phase: 6 of 6 (Interop + Polish) — ✅ Complete
Plan: 06-03 complete (packaging / installers)
Status: Milestone complete — run /paul:complete-milestone or /paul:discuss-milestone for v0.2
Last activity: 2026-07-08 — UNIFY 06-03 + Phase 6 transition; v0.1 milestone done

Progress:
- Milestone: [██████████] 100% (6 of 6 phases complete)
- Phase 6: [██████████] 100% (06-01 interop, 06-02 theming, 06-03 packaging)

## Loop Position

Current loop state:
```
PLAN ──▶ APPLY ──▶ UNIFY
  ✓        ✓        ✓     [06-03 loop closed; Phase 6 + v0.1 milestone complete]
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
| ISSUE-001: table/image markdown round-trip fidelity (prosemirror-markdown limitation) | Phase 2 / 02-02 | M | Phase 6 (interop) or custom serializer — still open (accepted in 06-01) |
| ~~ISSUE-002: `zen` state dead code~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — re-exposed as fullscreen toggle |
| ~~ISSUE-003: hover bg hardcode old accent rgba(85,102,246)~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — tokenized to --accent-rgb |

### Blockers/Concerns
- Bundle JS ~829kB — code-split candidate for v0.2 (not blocking v0.1)
- Unsigned installer → Windows SmartScreen warns first run; code-signing a v0.2 concern
- No git repo yet — whole project uncommitted; recommend git init before distributing installers
- ISSUE-001 (table/image markdown round-trip) still open

### Git State
Repo not initialized. Entire v0.1 codebase uncommitted. Offer git init before milestone archive / distribution.

## Session Continuity

Last session: 2026-07-08
Stopped at: v0.1 milestone COMPLETE — all 6 phases shipped, installers built
Next action: /paul:complete-milestone (archive v0.1) or /paul:discuss-milestone (scope v0.2). Consider git init first.
Resume file: .paul/ROADMAP.md

---
*STATE.md — Updated after every significant action*
