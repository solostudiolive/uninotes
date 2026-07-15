---
phase: 13-chrome-polish
plan: 01
subsystem: ui
tags: [layout, statusbar, css-tokens, react, chrome-polish]

requires:
  - phase: 12-custom-titlebar
    provides: .shell layout + grid-row pin (stable frame for width tuning)
  - phase: 11-visual-reskin
    provides: token scale + surface tokens
provides:
  - Tighter mock-aligned column widths (rail 44, sidebar 218, list 280)
  - Mock-aligned status bar (right cluster order, amber unsaved dot, left-cluster backup indicator)
  - --warn token (light+dark)
affects: []

tech-stack:
  added: []
  patterns:
    - "--warn token for the amber unsaved dot (parallels --danger)"

key-files:
  created: []
  modified:
    - src/App.tsx
    - src/App.css

key-decisions:
  - "Rail buttons 38→32px so they fit the 44px column"
  - "Statusbar dot carries the unsaved color (--warn); label text stays muted"
  - "Backup indicator lives in left cluster (visible with no note open)"

patterns-established:
  - "Status metrics separated by gap (16px), not inline · separators"

duration: ~25min
started: 2026-07-16T01:40:00Z
completed: 2026-07-16T02:05:00Z
---

# Phase 13 Plan 01: Chrome Polish Summary

**Final v0.4 chrome pass — column widths tightened to the notepad.html mock (rail 44 / sidebar 218 / notes list 280) and the status bar relaid out (right cluster words·Ln·chars·Wrap·UTF-8·Markdown, amber unsaved dot via new --warn token, last-backup indicator moved to the always-visible left cluster).**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~25 min |
| Started | 2026-07-16T01:40:00Z |
| Completed | 2026-07-16T02:05:00Z |
| Tasks | 2 auto + 1 human-verify checkpoint |
| Files modified | 2 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Tighter column widths | Pass | rail 44 / sidebar 218 / list 280; resizers within existing bounds; no clip |
| AC-2: Status bar matches mock | Pass | right cluster words·Ln·chars·Wrap·UTF-8·Markdown (Ln markdown-mode only); amber dot + Unsaved/Saved |
| AC-3: Backup indicator always visible | Pass | moved to left cluster; renders with no note open; no right-cluster duplicate |
| AC-4: No regressions | Pass | tokens only (+ documented amber/red literals); build green; titlebar/editor/tabs/resizers intact both themes |

## Accomplishments

- App now visually matches notepad.html mock end to end (titlebar → rail → sidebar → list → editor → statusbar)
- Resolved the long-standing deferred concern: last-backup indicator no longer hidden when no note is open
- Introduced `--warn` token, keeping the palette single-sourced

## Task Commits

| Task | Commit | Type | Description |
|------|--------|------|-------------|
| 1: Tighten column widths | `e6b4fe5` | feat | rail 52→44, sidebar 240→218, list 320→280, rail-btn 38→32 |
| 2: Statusbar relayout + backup move | `e6b4fe5` | feat | right cluster reorder, --warn + amber dot, backup→left |

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/App.tsx` | Modified | Grid width literals, sidebarW/listW defaults, statusbar JSX |
| `src/App.css` | Modified | Rail sizing, --warn token, .statusbar-dot, statusbar layout |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Rail buttons 32px | Fit the 44px column cleanly | Consistent with mock |
| Dot carries unsaved color, text muted | Matches mock (amber dot + neutral label) | --warn token added |
| Backup indicator in left cluster | Stays visible with no note open | Deferred concern resolved |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 1 | Rail button resize (anticipated in plan) |
| Scope additions | 0 | — |
| Deferred | 0 | — |

**Total impact:** None beyond the planned rail-button adjustment. No boundary violations.

### Auto-fixed Issues

**1. layout: rail buttons crowded 44px column**
- **Found during:** Task 1 (plan flagged this as a conditional follow-up)
- **Issue:** existing 38px rail buttons left only 3px each side in the new 44px column
- **Fix:** `.rail-btn` 38→32px, `.rail` padding 14→8px, radius → --radius-lg
- **Files:** src/App.css

## Issues Encountered

None.

## Next Phase Readiness

**Ready:**
- Phase 13 is the last phase of v0.4 — milestone complete
- UI matches mock end to end

**Concerns:**
- No app-wide React error boundary (tracked, out of v0.4 scope)

**Blockers:** None. Milestone transition: bump tauri.conf 0.3.0→0.4.0, tag v0.4.0.

---
*Phase: 13-chrome-polish, Plan: 01*
*Completed: 2026-07-16*
