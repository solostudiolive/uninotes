---
phase: 05-productivity
plan: 01
subsystem: database
tags: [sqlite, migration, react, tauri, soft-delete, lifecycle]

# Dependency graph
requires:
  - phase: 03-organization
    provides: NoteFilter, Sidebar view model, notebooks/tags
  - phase: 04-templates-tabs
    provides: tab-session (openNotes/closeTab), full Note objects in tabs
provides:
  - Note lifecycle status column (active/archived/trashed) via migration v5
  - setNoteStatus + deleteNotePermanently data functions
  - Archive + Trash sidebar views with status-scoped filtering
  - Editor header lifecycle actions (archive/unarchive/trash/restore/delete-forever)
affects: [05-02-search, 05-03-reminders, 06-interop]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Soft-delete lifecycle: active → archived → trashed → permanent delete"
    - "Status-scoped views: every list view passes explicit status filter"

key-files:
  created: []
  modified:
    - src-tauri/src/lib.rs
    - src/lib/notes.ts
    - src/components/Sidebar.tsx
    - src/components/EditorPane.tsx
    - src/App.tsx
    - src/App.css

key-decisions:
  - "Soft delete first: trash keeps the row; permanent delete is explicit + confirmed"
  - "Note stays open in its tab even after leaving the current view"
  - "Permanent delete cleans note_tags then closes the tab and refreshes tags"

patterns-established:
  - "filterForView attaches status to every view (active for normal, archived/trashed for their views)"

# Metrics
duration: ~20min
started: 2026-07-08
completed: 2026-07-08
---

# Phase 5 Plan 01: Archive + Trash Summary

**Note lifecycle (active/archived/trashed) over non-destructive SQLite migration v5, with Archive/Trash sidebar views and editor lifecycle actions including confirmed permanent delete.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~20 min |
| Started | 2026-07-08 |
| Completed | 2026-07-08 |
| Tasks | 4 completed (3 auto + 1 human-verify) |
| Files modified | 6 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Archive a note | Pass | Archive removes from normal views, appears under Archive |
| AC-2: Trash + restore | Pass | Trash → restore returns note to active |
| AC-3: Permanent delete | Pass | Removes note + note_tags, closes tab, gone everywhere |
| AC-4: Views scope correctly | Pass | Each view lists only its status |
| AC-5: Migration non-destructive + no regressions | Pass | Existing notes intact as 'active'; prior features work |

## Accomplishments

- Note lifecycle end-to-end and persistent across restart
- Non-destructive migration v5 (`notes.status` default 'active')
- Data protected: soft delete → Trash → explicit confirmed permanent delete (also clears tag links)
- Multi-tab handles permanent delete by closing the note's tab

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src-tauri/src/lib.rs` | Modified | Migration v5 adds `notes.status` (pre-existed from partial work) |
| `src/lib/notes.ts` | Modified | `setNoteStatus`, `deleteNotePermanently`; status type/filter (pre-existed) |
| `src/components/Sidebar.tsx` | Modified | Archive + Trash real nav views; View gains archive/trash |
| `src/components/EditorPane.tsx` | Modified | Status-based lifecycle buttons + danger styling |
| `src/App.tsx` | Modified | filterForView status scoping, handleSetStatus, handleDeletePermanent, wiring |
| `src/App.css` | Modified | `.mode-toggle-danger` for Delete forever |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Soft delete before permanent | Protect user data (local-first "your data") | Trash retains row until explicit delete |
| Keep note open in tab after status change | Avoid jarring tab close on archive/trash | Tab survives view exit; closes only on permanent delete |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | — |
| Scope additions | 0 | — |
| Pre-existing work | 1 | No scope creep |

**Total impact:** Migration v5 + `status` type/filter already existed from earlier partial work; only the missing pieces (`setNoteStatus`, `deleteNotePermanently`, sidebar views, editor actions, wiring, CSS) were added. Net result matches plan exactly.

### Deferred Items

None new. Existing ISSUE-001 (markdown round-trip) unaffected.

## Issues Encountered

None. `npm run build` clean; cargo build clean (2m13s); human-verify approved.

## Next Phase Readiness

**Ready:**
- Status column + scoped views established — search (05-02) can respect status
- Lifecycle handlers reusable for bulk actions later

**Concerns:**
- Bundle size 808 kB (unchanged; pre-existing concern — code-split before v0.1 ship)
- No auto-empty-trash / retention (out of scope, may want later)

**Blockers:**
- None

---
*Phase: 05-productivity, Plan: 01*
*Completed: 2026-07-08*
