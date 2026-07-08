# Project State

## Project Reference

See: .paul/PROJECT.md (updated 2026-07-08)

**Core value:** Every premium note-taking feature, free — no paywall, no subscription.
**Current focus:** Awaiting next milestone. v0.1 shipped, archived, tagged.

## Current Position

Milestone: Awaiting next milestone (v0.1 archived)
Phase: None active
Plan: None
Status: v0.1 Initial Release complete + archived — ready to scope v0.2
Last activity: 2026-07-09 — Completed + archived v0.1 milestone; git tag v0.1.0

Progress:
- v0.1 Initial Release: [██████████] 100% ✓ (6 phases, 13 plans)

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

### Deferred Issues
| Issue | Origin | Effort | Revisit |
|-------|--------|--------|---------|
| ISSUE-001: table/image markdown round-trip fidelity (prosemirror-markdown limitation) | Phase 2 / 02-02 | M | Phase 6 (interop) or custom serializer — still open (accepted in 06-01) |
| ~~ISSUE-002: `zen` state dead code~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — re-exposed as fullscreen toggle |
| ~~ISSUE-003: hover bg hardcode old accent rgba(85,102,246)~~ | Phase 5 / 05-03 | S | RESOLVED 06-02 — tokenized to --accent-rgb |

### Blockers/Concerns
- Bundle JS ~829kB — code-split candidate for v0.2 (not blocking v0.1)
- Unsigned installer → Windows SmartScreen warns first run; code-signing a v0.2 concern
- ISSUE-001 (table/image markdown round-trip) still open

### Git State
Repo initialized 2026-07-09. Branch: master. Initial commit a4b26bb (full v0.1, 83 files).
No remote yet. Build artifacts (target/node_modules/dist) gitignored.

## Session Continuity

Last session: 2026-07-09
Stopped at: v0.1 milestone archived (MILESTONES.md, milestones/v0.1.0-ROADMAP.md, git tag v0.1.0)
Next action: /paul:discuss-milestone or /paul:milestone to scope v0.2
Resume file: .paul/MILESTONES.md

---
*STATE.md — Updated after every significant action*
