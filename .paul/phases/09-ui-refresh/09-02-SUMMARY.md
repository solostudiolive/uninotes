---
phase: 09-ui-refresh
plan: 02
subsystem: ui
tags: [editor, toolbar, statusbar, layout, react, css]

requires:
  - phase: 09-ui-refresh
    provides: 09-01 sidebar/notelist redesign, ReminderPicker, editor-bar groundwork
  - phase: 06-interop-polish
    provides: theming tokens, zen mode
provides:
  - Editor bar restructured — formatting left (after notebook select), note actions right-aligned
  - Centered ~760px reading column (title/tags/content) with title underline rule; zen full-width preserved
  - Full status bar — view label + unsaved/saved indicator (left); words · chars · Ln:Col (source mode) · Wrap · UTF-8 · Markdown (right)
affects: [v0.2-close, next-milestone]

tech-stack:
  added: []
  patterns: ["lifted editor-mode + caret state via onModeChange/onCursor callbacks", "dirty flag cleared when debounced updateNote resolves"]

key-files:
  created: []
  modified: [src/components/EditorPane.tsx, src/App.tsx, src/App.css]

key-decisions:
  - "Title underline rule placed on .editor-header bottom edge (spans column) rather than the input itself — same reference visual"
  - "Ln:Col computed from textarea selectionStart split on \\n; rich mode intentionally has no Ln (TipTap block math out of scope)"
  - "Unsaved dot uses --accent (not danger)"

patterns-established:
  - "Status bar consumes lifted editor state; EditorPane stays presentation-owner of mode"

duration: ~30min (split across two sessions — implementation in prior session, verification in this one)
started: 2026-07-09
completed: 2026-07-09
---

# Phase 9 Plan 02: Editor Bar + Centered Column + Status Bar Summary

**Nuvopad-reference editor half completed: single-row editor bar (formatting left, note actions right), centered 760px reading column with title underline rule, and a full status bar with view label, autosave Unsaved/Saved indicator, and source-mode Ln:Col — sharp-corner identity intact.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~30 min (across two sessions) |
| Started | 2026-07-09 |
| Completed | 2026-07-09 |
| Tasks | 3 of 3 (2 auto + 1 human-verify) |
| Files modified | 3 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Bar layout matches reference | Pass | select · sep · toolbar — spacer — template/md-toggle/export/zen · sep · lifecycle · sep · reminder; one row at normal widths |
| AC-2: Centered reading column | Pass | 760px max-width, margin auto on header/tags/rich/markdown; title rule via header border-bottom; zen overrides to full-width |
| AC-3: Status bar upgraded | Pass | viewLabel + ● Unsaved→Saved (debounce-resolved); words · chars · Ln:Col (source only) · Wrap · UTF-8 · Markdown |
| AC-4: No regressions | Pass | Human-verified sweep (formatting, export, reminder, lifecycle, tabs, both themes, zen); `npm run build` green |

## Accomplishments

- Editor-bar crowding complaint (chip wrap from 09-01) resolved — grouped left/right layout on one row
- Reference reading experience: constrained centered column, title on underline rule
- Status bar now genuinely informative: current view, autosave state, caret position in source mode

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/components/EditorPane.tsx` | Modified | Bar reorder (formatting left / actions right); onModeChange + onCursor props; caret reporting from textarea selectionStart |
| `src/App.tsx` | Modified | dirty state in handleChange/debounced save; viewLabel(); editorMode + cursor lifted state; statusbar left/right render |
| `src/App.css` | Modified | Centered-column rules, header underline, statusbar-save styles; zen full-width overrides kept winning |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Underline rule on .editor-header, not .editor-title | Rule should span the column like the reference; input alone would stop at flex width | Same visual, simpler CSS |
| No Ln tracking in rich mode | TipTap block math out of scope (plan guard) | Ln:Col appears only in source mode |
| Unsaved dot colored --accent | Matches accent language; not an error state | Consistent with design tokens |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Process deviation | 1 | Work found already implemented at APPLY start |
| Auto-fixed | 0 | — |
| Deferred | 0 | — |

**Total impact:** None on scope — implementation matched the plan exactly.

### Process deviation

**1. Implementation pre-existed in working tree**
- **Found during:** APPLY start (validate step)
- **Issue:** Prior session had already implemented Tasks 1–2 after creating the plan, but died before updating STATE.md (which still showed "plan created, awaiting APPLY") or running verification
- **Resolution:** Working tree diffed against HEAD and validated line-by-line against plan spec; both tasks confirmed complete and in-scope; `npm run build` green; human-verify checkpoint then approved
- **Files:** as listed above

## Issues Encountered

None.

## Next Phase Readiness

**Ready:**
- Phase 9 complete (3/3 plans) — last phase of v0.2 Hardening
- v0.2 milestone ready to close (phase transition + complete-milestone)

**Concerns:**
- Pre-existing (carried): editor chunk 598kB lazy-loaded; self-signed installers; ISSUE-004 cosmetic table break

**Blockers:** None

---
*Phase: 09-ui-refresh, Plan: 02*
*Completed: 2026-07-09*
