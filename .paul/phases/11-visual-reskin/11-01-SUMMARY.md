---
phase: 11-visual-reskin
plan: 01
subsystem: ui
tags: [css, design-tokens, theming, tauri, react]

requires:
  - phase: 09-ui-refresh
    provides: tokenized App.css (--radius/--accent-rgb single-sourcing), sectioned sidebar, browser tabs, status bar
provides:
  - notepad.html mock design language: rounded corners (5/6/8px + pill), mock palette light+dark
  - new surface tokens --bg-hover / --bg-active / --badge (both themes)
  - mock selection pattern (flat surfaces, no accent bars) on rail/sidebar/notelist
  - mock tab style (active = editor bg + inset 2px accent underline)
affects: [12-custom-titlebar, 13-chrome-polish]

tech-stack:
  added: none
  patterns: "flat selection surfaces via --bg-hover/--bg-active; radius scale --radius-sm/--radius/--radius-lg/--radius-pill"

key-files:
  created: []
  modified: [src/App.css]

key-decisions:
  - "Rounded corners restored via token scale; global border-radius:0 !important deleted"
  - "Accent left-bars + accent-tinted selections replaced with mock's flat gray surfaces"
  - "Inter font kept (mock's Segoe UI already in fallback stack)"
  - "hbtn.on = accent tint (accent-soft bg + accent text), not solid accent fill"

patterns-established:
  - "All hover/active surfaces via --bg-hover/--bg-active tokens — no hardcoded overlay rgba"
  - "Count badges = pill (--radius-pill, --badge bg, 18×16px)"

duration: ~15min
started: 2026-07-15
completed: 2026-07-15
---

# Phase 11 Plan 01: Visual Reskin Summary

**CSS-only reskin of src/App.css to the notepad.html mock: rounded-corner token scale, warm-gray palette with accent #4657ce, flat hover/active selection surfaces, pill badges, mock-style tabs — light + dark.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~15min |
| Tasks | 3 completed (2 auto + 1 checkpoint) |
| Files modified | 1 (src/App.css) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Rounded corners via tokens | Pass | Global `border-radius: 0 !important` deleted; radius scale applied across components |
| AC-2: Light palette matches mock | Pass | Accent #4657ce/#e8eafc; grays #f7f7f8/#ececef/#e4e6ee/#e5e5e8; text #2b2b33/#6b6b76/#9a9aa4 |
| AC-3: Dark theme harmonized | Pass | --bg-hover/--bg-active/--badge dark values; accent #7d88f0; leaked hexes tokenized |
| AC-4: Mock tabs + pill badges | Pass | Active tab = bg + inset 2px accent underline; badges pill 18×16 --badge bg |
| AC-5: Build green | Pass | npm run build clean (598kB editor-chunk warning pre-existing) |

## Accomplishments

- Deleted the sharp-corners global override and introduced a 4-step radius scale (--radius-sm 5 / --radius 6 / --radius-lg 8 / --radius-pill 9)
- Swapped both theme token blocks to the mock palette and added three new surface tokens consumed everywhere (no hardcoded overlay grays remain)
- Replaced accent-tinted selection styling (left bars, accent titles) with the mock's flat --bg-hover/--bg-active pattern on rail, sidebar, and note cards
- Tab strip now reads as the mock: sidebar-tone inactive tabs, active tab merges to editor bg with inset accent underline (top strip + margin-hack removed)

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/App.css` | Modified | Token layer (light+dark) + full component sweep |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Flat selection surfaces replace accent bars/tints | Mock shows plain gray active states, no indicators | Rail/sidebar/notelist active styling simplified; accent reserved for tabs underline, links, toggles |
| Inter font retained | Existing offline-font decision; Segoe UI already fallback | No dependency/layout churn |
| hbtn.on accent-tint not solid fill | Matches mock fmtbar "on" state | Softer toolbar look |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 3 | Dark-theme correctness improved; no scope creep |
| Scope additions | 0 | — |
| Deferred | 0 | — |

### Auto-fixed Issues

**1. [dark-leak] Hardcoded light-only text hexes**
- **Found during:** Task 2 sweep
- **Issue:** `.sidebar-item` color #40434c and `.statusbar-doc` #4a4d55 — near-invisible risk in dark theme
- **Fix:** → var(--text) / var(--text-soft)

**2. [stale-accent] Table cell selection tint used old accent**
- **Issue:** `.selectedCell:after` rgba(79,107,237,.12) hardcode
- **Fix:** → rgba(var(--accent-rgb), 0.12)

**3. [danger-tokens] Scattered danger hexes**
- **Issue:** #ef4444 / #c0392b in hbtn-danger, mode-toggle-danger, notelist-reminder.overdue
- **Fix:** → var(--danger)

## Issues Encountered

None.

## Next Phase Readiness

**Ready:**
- Token vocabulary (--bg-hover/--bg-active/--badge, radius scale) available for Phase 12 titlebar + Phase 13 chrome polish
- Phase 12 (Custom Titlebar) can style directly against mock titlebar block using these tokens

**Concerns:**
- Editor prose styles untouched by design (plan boundary) — mock's editor h1 underline rule etc. could land in Phase 13 if desired
- Zen-mode + col-resizer visuals unverified in checkpoint (not mentioned by user; low risk, surfaces token-driven)

**Blockers:** None

---
*Phase: 11-visual-reskin, Plan: 01*
*Completed: 2026-07-15*
