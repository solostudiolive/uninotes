---
phase: 05-productivity
plan: 03
subsystem: ui
tags: [reminders, sqlite, tiptap, react, notebooks, design-system]

requires:
  - phase: 05-01
    provides: note status lifecycle (active/archived/trashed) + status-scoped views
  - phase: 05-02
    provides: NoteFilter + search merged into views
provides:
  - Per-note reminders (reminder_at, migration v6) with editor control, list ⏰ indicator, Reminders view
  - Nested notebooks (parent_id, migration v7) with tree render + descendant note inclusion
  - Unified single editor toolbar (note actions + formatting in one bar)
  - Refreshed design system (tokens, browser-style tabs, folder icons, sharp corners)
affects: [06-interop-polish]

tech-stack:
  added: ["@tiptap/extension-highlight"]
  patterns:
    - Lifted TipTap editor instance to parent so a shared toolbar can host both note + formatting controls
    - Computed SQL order/IN-clauses (no user-string concat) for reminder sort + notebook descendant filter

key-files:
  created: []
  modified:
    - src-tauri/src/lib.rs
    - src/lib/notes.ts
    - src/lib/notebooks.ts
    - src/components/EditorPane.tsx
    - src/components/Editor.tsx
    - src/components/EditorToolbar.tsx
    - src/components/NoteList.tsx
    - src/components/Sidebar.tsx
    - src/components/icons.tsx
    - src/App.tsx
    - src/App.css

key-decisions:
  - "Reminders: in-app indicator only, no OS notifications (deferred to later phase)"
  - "Nested notebooks added mid-session (migration v7); parent selection includes descendant notes"
  - "Global sharp corners (border-radius 0) as the design language"
  - "Combined note actions + formatting into one toolbar by lifting the editor instance"

patterns-established:
  - "Sidebar/note-list active state = accent-soft fill + 3px left accent bar"
  - "Design tokens in :root drive color/spacing; components consume vars"

duration: ~1 session
started: 2026-07-08
completed: 2026-07-08
---

# Phase 5 Plan 03: Reminders Summary

**Per-note reminders (migration v6) shipped — editor set/clear control, ⏰ list indicator with overdue styling, and a due-sorted Reminders view — plus a large in-session UI overhaul (nested notebooks migration v7, unified single toolbar, browser-style tabs, folder icons, and a refreshed design system).**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~1 session |
| Started | 2026-07-08 |
| Completed | 2026-07-08 |
| Tasks | 3 auto + 1 human-verify checkpoint |
| Files modified | 11 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Set a reminder | Pass | datetime-local persists reminder_at; ⏰ + due time shows in list |
| AC-2: Clear a reminder | Pass | Clear nulls reminder_at; ⏰ gone; note leaves Reminders view |
| AC-3: Reminders view | Pass | Active + has-reminder only, ORDER BY reminder_at ASC |
| AC-4: Overdue styling | Pass | reminder_at < now → danger/overdue class on control + list |
| AC-5: Migration non-destructive + no regressions | Pass | v6 additive (nullable); prior features intact; `npm run build` green |

## Accomplishments

- Reminders end-to-end: migration v6, `setReminder`, `NoteFilter.hasReminder` + due-asc order, editor control, list indicator, Reminders sidebar view — Phase 5 feature-complete.
- Nested notebooks (out-of-plan): migration v7 `parent_id`, tree build, collapse/expand carets, folder icons, and parent selection including all descendant notes (`notebook_id IN (...)`).
- Unified editor chrome: single toolbar combining note actions + formatting (lifted TipTap instance), browser-style tab strip, highlight mark (new dep), heading dropdown, undo/redo.
- Design-system refresh: refined tokens, sharp corners, aligned sidebar, compacted panels, cohesive accent-bar active states.

## Task Commits

No git repo initialized — commits deferred per project state. No atomic commits recorded.

| Task | Commit | Type | Description |
|------|--------|------|-------------|
| Task 1: Migration v6 + reminder data layer | (uncommitted) | feat | reminder_at column, setReminder, hasReminder filter + due order |
| Task 2: Editor reminder control | (uncommitted) | feat | datetime-local set/clear, overdue styling, App handler |
| Task 3: List indicator + Reminders view | (uncommitted) | feat | ⏰ indicator, Reminders nav view, filterForView |

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src-tauri/src/lib.rs` | Modified | Migration v6 (reminder_at) + v7 (notebook parent_id) |
| `src/lib/notes.ts` | Modified | reminder_at, setReminder, hasReminder + notebookIds filter/order |
| `src/lib/notebooks.ts` | Modified | parent_id, tree build, collectNotebookIds (descendants) |
| `src/components/EditorPane.tsx` | Modified | Reminder control; single combined toolbar; lifted editor instance; removed fullscreen toggle |
| `src/components/Editor.tsx` | Modified | Expose editor via onEditor; added Highlight; toolbar moved out |
| `src/components/EditorToolbar.tsx` | Modified | Inline (fragment); undo/redo, heading dropdown, highlight |
| `src/components/NoteList.tsx` | Modified | ⏰ indicator + overdue; removed content preview |
| `src/components/Sidebar.tsx` | Modified | Nested notebook tree, carets, folder icons, add-sub |
| `src/components/icons.tsx` | Modified | Heart/folder/folder-open/chevron; tag redesign; undo/redo/highlight |
| `src/App.tsx` | Modified | Reminder handler, panel resizer, notebook descendant filter |
| `src/App.css` | Modified | Reminder styles + full design overhaul (tokens, tabs, radius 0, compaction) |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Reminders in-app only | Local-first, no background scheduler this milestone | OS notifications deferred |
| Nested notebooks (migration v7) | User request mid-session | New DB feature; parent shows descendant notes |
| border-radius 0 globally | User design direction | Sharp/flat visual language app-wide |
| Combined single toolbar | User request | Editor instance lifted to EditorPane |
| Added @tiptap/extension-highlight | Highlight pen in toolbar | New runtime dependency |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | — |
| Scope additions | many | Large UI/UX overhaul beyond reminders scope |
| Deferred | 2 | Logged below |

**Total impact:** Reminders delivered exactly per plan; a substantial user-driven design/feature overhaul was layered on top in the same session (nested notebooks, unified toolbar, browser tabs, icon set, design tokens). Build stays green.

### Scope Additions (user-directed, off-plan)

- Editor full-width + compaction; slim icon action bar; header redesign.
- Draggable sidebar/note-list panel resizer (0-width flush divider).
- Nested notebooks: migration v7, tree, carets, folder icons, descendant note inclusion.
- Icon redesign: favorites→heart, notebooks→folder, tag redesign, undo/redo/highlight/chevron.
- Toolbar overhaul: undo/redo, heading dropdown, highlight (new dep), then merged into ONE bar with note actions.
- Browser-style tab strip; removed note-list content preview; removed fullscreen/zen toggle button.
- Design-system refresh: tokens (color/type), sharp corners, aligned + compacted sidebar, cohesive accent-bar active states, focus ring, selection color.

### Deferred Items

- ISSUE-002: `zen` state is now dead code (fullscreen toggle button removed; only Escape path remains). Strip or re-expose. (origin: header redesign)
- ISSUE-003: Some hover backgrounds still hardcode the old accent rgba(85,102,246,…) instead of the new `--accent`. Tokenize. (origin: design refresh)

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Transient JSX parse error mid-edit (toolbar `<>`/`</div>` mismatch) | Completed the matching fragment tag; HMR + build green |
| New highlight dep needed vite re-optimize | Vite auto-optimized + reloaded |

## Next Phase Readiness

**Ready:**
- Phase 5 (Productivity) feature-complete: archive/trash (05-01) + search (05-02) + reminders (05-03).
- Nested notebooks + refreshed design system in place for Phase 6 polish.

**Concerns:**
- Bundle ~820 kB (TipTap + fonts + highlight) — still no code-split.
- Off-plan scope was large; some design choices (radius 0, mono editor body) may warrant revisit in Phase 6 polish.
- ISSUE-002 / ISSUE-003 cleanup pending.

**Blockers:** None.

---
*Phase: 05-productivity, Plan: 03*
*Completed: 2026-07-08*
