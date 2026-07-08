---
phase: 09-ui-refresh
plan: 03
subsystem: interop
tags: [backup, restore, json, settings, popover, sqlite]

requires:
  - phase: 06-interop-polish
    provides: dialog + custom Rust fs command IO pattern (06-01)
  - phase: 09-ui-refresh
    provides: fixed-position popover pattern (09-01 ReminderPicker)
provides:
  - Full-workspace backup to versioned JSON archive (all 5 tables)
  - Restore with Merge (id remap) or Replace (wipe + exact) modes
  - Functional rail ⚙ settings popover
affects: [09-02, next-milestone]

tech-stack:
  added: []
  patterns: ["validate-before-touch restore", "topo-ordered notebook insert for parent_id remap", "tag merge by name COLLATE NOCASE"]

key-files:
  created: [src/lib/backup.ts, src/components/SettingsMenu.tsx]
  modified: [src/App.tsx, src/App.css]

key-decisions:
  - "Backup format: versioned JSON (version:1 + created_at + 5 table arrays)"
  - "Restore mode chosen per-restore: Merge (non-destructive, remapped ids) or Replace (confirmed wipe)"
  - "Merge tags dedupe by name (COLLATE NOCASE) into existing tags"
  - "Post-restore: tabs closed, view reset to All Notes (ids may differ)"

patterns-established:
  - "Settings popover on rail ⚙ — future settings live there"

duration: ~15min
started: 2026-07-09
completed: 2026-07-09
---

# Phase 9 Plan 03: Backup/Restore Summary

**One-file workspace backup (versioned JSON: notes incl. status/reminders, notebooks tree, tags, links, templates) with Merge-or-Replace restore, housed in a new rail ⚙ settings popover — the previously dead button now works.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~15 min |
| Started | 2026-07-09 |
| Completed | 2026-07-09 |
| Tasks | 3 of 3 (2 auto + 1 human-verify) |
| Files modified | 4 (2 created, 2 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Backup writes complete archive | Pass | All 5 tables + version:1 + timestamp; save dialog |
| AC-2: Restore (merge) | Pass | ids remapped (topo notebooks; tags by name; note_tags both sides) |
| AC-3: Restore (replace) | Pass | Confirmed wipe → exact archive, original ids preserved |
| AC-4: Settings popover | Pass | Fixed-position from ⚙ rect; outside-click/Esc close; both themes |
| AC-5: No regressions | Pass | Post-restore full state refresh (tabs/view/counts); build green |

## Accomplishments

- True whole-workspace backup — covers what markdown export (06-01) can't: tags, notebook nesting, templates, reminders, statuses
- Safe restore: file validated before any write; Replace double-confirmed; Merge loses nothing
- Rail ⚙ finally functional; settings popover established as home for future options

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/lib/backup.ts` | Created | collect/export/read+validate/restore (merge topo-remap, replace wipe) |
| `src/components/SettingsMenu.tsx` | Created | ⚙ popover: Backup / Restore + Merge/Replace choice + status line |
| `src/App.tsx` | Modified | SettingsMenu in rail; handleRestored full-state reset |
| `src/App.css` | Modified | settings popover styles (display:contents wrapper keeps rail layout) |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| JSON archive (not md-dump / db-copy) | Exact, versioned, human-inspectable | version field enables future migration |
| Merge dedupes tags by name | Matches app's NOCASE-unique tags | Restoring twice won't duplicate tags (notes will) |
| Replace preserves original ids | Exact snapshot semantics | Post-restore tab/view reset required (done) |

## Deviations from Plan

None — executed as planned.

## Issues Encountered

None.

## Next Phase Readiness

**Ready:**
- 09-02 (grouped toolbar + centered editor column + status bar) — last remaining Phase 9 plan

**Concerns:**
- Restore runs many sequential INSERTs (no transaction wrapper via plugin API) — fine at personal-notes scale; revisit if backups grow huge

**Blockers:** None

---
*Phase: 09-ui-refresh, Plan: 03*
*Completed: 2026-07-09*
