---
phase: 09-ui-refresh
plan: 01
subsystem: ui
tags: [sidebar, notelist, counts, sort, preview, tabs, reminder-picker, react]

requires:
  - phase: 06-interop-polish
    provides: theming tokens (--accent-rgb, data-theme)
  - phase: 05-productivity
    provides: views, lifecycle, reminders, nested notebooks
provides:
  - Sectioned collapsible sidebar (WORKSPACE/NOTEBOOKS/TAGS) with live count badges
  - Note list with markdown-stripped previews, relative time, sort control
  - Tab bar overflow arrows (hidden scrollbar) [off-plan]
  - Custom themed reminder picker popover (replaces native datetime-local) [off-plan]
affects: [09-02, 09-03]

tech-stack:
  added: []
  patterns: ["fixed-position popover measured from trigger rect (clip-immune)", "SQL GROUP BY count maps for sidebar badges", "refreshCounts piggybacks on refreshNotes"]

key-files:
  created: [src/components/ReminderPicker.tsx]
  modified: [src/lib/notes.ts, src/lib/notebooks.ts, src/lib/tags.ts, src/components/Sidebar.tsx, src/components/NoteList.tsx, src/components/TabBar.tsx, src/components/EditorPane.tsx, src/App.tsx, src/App.css, src/main.tsx]

key-decisions:
  - "Sharp corners kept (user re-confirmed); reference structure only"
  - "Skip Inbox/Statistics/QUICK PIN — no backing features"
  - "Notebook badges = own + descendant note counts (UI-side aggregation)"
  - "Reminder picker = custom popover, position:fixed from chip rect (ancestor overflow clipped absolute positioning)"

patterns-established:
  - "Popovers: fixed position from getBoundingClientRect + outside-click/Escape close"
  - "Count badges hidden at zero"

duration: ~45min (incl. off-plan additions + white-screen diagnosis)
started: 2026-07-09
completed: 2026-07-09
---

# Phase 9 Plan 01: Sidebar + Note List Redesign Summary

**Sectioned collapsible sidebar (WORKSPACE / NOTEBOOKS / TAGS) with live count badges, and a richer note list (2-line markdown-stripped previews, relative timestamps, Updated/Created/Title sort) — plus off-plan: tab-bar overflow arrows, a custom themed reminder-picker popover replacing the native datetime-local, and editor-bar wrap polish.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~45 min |
| Started | 2026-07-09 |
| Completed | 2026-07-09 |
| Tasks | 4 of 4 (3 auto + 1 human-verify) + 3 off-plan additions |
| Files modified | 11 (1 created, 10 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Sectioned sidebar with counts | Pass | 3 sections; view/notebook(desc-incl)/tag badges; Templates folded into WORKSPACE |
| AC-2: Sections collapse/expand | Pass | Chevron rotates; session-only state |
| AC-3: Previews + relative time | Pass | previewText strip + 2-line clamp; "3m ago" w/ absolute tooltip |
| AC-4: Sort control | Pass | Updated/Created/Title; Reminders view stays due-asc |
| AC-5: No regressions | Pass | Human-verified after all additions; build green throughout |

## Accomplishments

- Left half of the app now matches the Nuvopad reference structure with UniNotes' flat sharp identity
- Live count badges across views/notebooks/tags (single-pass SQL aggregates; refresh piggybacked on note refresh)
- Note list previews make rows scannable; relative time matches reference
- Off-plan: tab overflow solved (hidden scrollbar + ‹ › arrows + active-tab scrollIntoView); native calendar replaced with themed picker

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/lib/notes.ts` | Modified | NoteSort param on listNotes; getViewCounts() |
| `src/lib/notebooks.ts` | Modified | notebookNoteCounts() |
| `src/lib/tags.ts` | Modified | tagNoteCounts() |
| `src/components/Sidebar.tsx` | Modified | Sectioned rewrite + badges + collapse |
| `src/components/NoteList.tsx` | Modified | previewText, relativeTime, sort select |
| `src/components/TabBar.tsx` | Modified | Scroll container + overflow arrows [off-plan] |
| `src/components/ReminderPicker.tsx` | Created | Custom calendar/time popover [off-plan] |
| `src/components/EditorPane.tsx` | Modified | ReminderPicker swap; dead helpers removed |
| `src/App.tsx` | Modified | counts/sort state, refreshCounts, handleSort, prop wiring |
| `src/App.css` | Modified | Section/badge/snippet/sort/tab-arrow/picker styles |
| `src/main.tsx` | Modified | (debug overlay added then removed — net no change) |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Counts refreshed inside refreshNotes | Most mutations already trigger it; tag ops add explicit refreshCounts | Badges always current, minimal wiring |
| Reminder picker fixed-position | Absolute popover was clipped by ancestor overflow (user-reported bug) | Clip-immune; pattern reused for 09-03 ⚙ popover |
| Compact reminder chip ("Jul 8"; today→time) | Long chip wrapped the editor bar | Bar fits one row usually; full datetime in tooltip |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Off-plan additions (user-requested mid-apply) | 3 | Tab arrows, reminder picker, bar wrap polish |
| Auto-fixed | 1 | Picker clipping bug (reported at checkpoint, fixed, re-verified) |
| Deferred | 0 | — |

**Total impact:** Plan scope delivered fully; additions are coherent Phase 9 UI work pulled forward from user feedback. Editor-bar crowding remains — properly addressed by 09-02's grouped toolbar.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| White screen after Task 3 | Transient (stale HMR); resolved on reload — temp error overlay added for diagnosis, then removed |
| Reminder popover clipped (left half hidden) | Switched to position:fixed measured from chip rect |

## Next Phase Readiness

**Ready:**
- 09-03 (backup/restore) planned — reuses the fixed-popover pattern for ⚙ menu
- 09-02 (grouped toolbar + centered column + status bar) — will resolve remaining editor-bar crowding

**Concerns:** none new

**Blockers:** None

---
*Phase: 09-ui-refresh, Plan: 01*
*Completed: 2026-07-09*
