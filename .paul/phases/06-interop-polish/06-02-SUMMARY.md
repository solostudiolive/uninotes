---
phase: 06-interop-polish
plan: 02
subsystem: ui
tags: [theming, dark-mode, css-variables, design-tokens, zen, react]

requires:
  - phase: 05-productivity
    provides: design tokens, unified toolbar, rail, editor bar (05-03 overhaul)
provides:
  - Light/dark theme toggle (persisted to localStorage, applied pre-render, no flash)
  - Dark token layer (:root[data-theme="dark"]) recoloring bg/text/border/accent
  - Single-sourced accent via --accent-rgb (killed 6 stale rgba(85,102,246))
  - Re-exposed fullscreen (zen) mode via editor-bar toggle
affects: [06-03-packaging]

tech-stack:
  added: []
  patterns: ["Theme = data-theme attr on <html> set in main.tsx before React mount", "Accent alpha surfaces via rgba(var(--accent-rgb), a)"]

key-files:
  created: [src/lib/theme.ts]
  modified: [src/main.tsx, src/App.tsx, src/App.css, src/components/icons.tsx, src/components/EditorPane.tsx]

key-decisions:
  - "data-theme on <html> set pre-render (main.tsx) — no light flash"
  - "localStorage canonical; system pref seeds default only on first run (no live-follow)"
  - "ISSUE-002 resolved by re-exposing zen (feature), not stripping"
  - "ISSUE-003 resolved by tokenizing to --accent-rgb (also makes surfaces theme-aware)"

patterns-established:
  - "Two-theme token override: dark block overrides color tokens only, not radius/shadow/font"
  - "Accent alpha via rgba(var(--accent-rgb), X) — single source of truth"

duration: ~20min
started: 2026-07-08
completed: 2026-07-08
---

# Phase 6 Plan 02: Theming + Design Cleanup Summary

**Persisted light/dark theme toggle (no-flash, data-theme on <html>) plus closed ISSUE-002 (dead zen → re-exposed fullscreen) and ISSUE-003 (stale hardcoded accent → --accent-rgb token).**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~20 min |
| Started | 2026-07-08 |
| Completed | 2026-07-08 |
| Tasks | 3 of 3 (2 auto + 1 human-verify) |
| Files modified | 6 (1 created, 5 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Light/dark toggle | Pass | Rail moon/sun button flips data-theme; whole UI recolors |
| AC-2: Theme persists | Pass | localStorage; applied in main.tsx before render → no flash |
| AC-3: Accent tokenized | Pass | `grep "85, 102, 246"` → 0; 7 uses of var(--accent-rgb) |
| AC-4: Zen re-exposed | Pass | Editor-bar expand/collapse button toggles zen; Escape still exits |
| AC-5: No regressions + build green | Pass | `npm run build` green; human-verify confirmed both themes + all prior features |

## Accomplishments

- Light/dark theming shipped — a Phase 6 polish requirement and table-stakes vs reference apps
- Accent single-sourced through `--accent-rgb`; stale `#5566f6` surfaces now track the real accent in both themes
- Dead `zen` state turned into a working fullscreen mode (editor-bar toggle + existing Escape handler)
- No new dependencies; migrations untouched

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/lib/theme.ts` | Created | getStoredTheme/applyTheme/setTheme/initTheme; localStorage + system-pref seed |
| `src/main.tsx` | Modified | initTheme() before render (no-flash) |
| `src/App.tsx` | Modified | theme state, handleToggleTheme, rail toggle button, zen props to EditorPane |
| `src/App.css` | Modified | --accent-rgb token, dark override block, tokenized 6 accents + selection |
| `src/components/icons.tsx` | Modified | IconSun, IconMoon |
| `src/components/EditorPane.tsx` | Modified | zen/onToggleZen props + editor-bar fullscreen button |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| data-theme on `<html>`, set in main.tsx | Attribute present before React mounts → no light flash | Theme is DOM-attribute driven, not a React-only class |
| localStorage canonical; system pref = first-run default only | Predictable, no surprise switches mid-use | No live prefers-color-scheme listener |
| Re-expose zen (ISSUE-002) vs strip | Full .app--zen CSS + Escape handler already existed; low effort, real feature | Fullscreen editor now usable |
| Tokenize accent to --accent-rgb (ISSUE-003) | Single source; stale rgba was #5566f6 ≠ real --accent | Accent surfaces theme-aware, consistent |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | — |
| Scope additions | 1 | Trivial — added bg/color to body under dark |
| Deferred | 0 | — |

**Total impact:** Followed plan closely. Minor addition: set `background`/`color` on `body` so the dark bg fills the viewport edges. No scope creep.

### Deferred Items

None — plan executed as written.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Port 1420 held by prior dev server on relaunch | Killed lingering vite PID + stray uninotes.exe, relaunched clean |

## Deferred Issues Closed

- **ISSUE-002** (dead `zen` state) — CLOSED: re-exposed as fullscreen toggle
- **ISSUE-003** (hardcoded accent rgba) — CLOSED: tokenized to `--accent-rgb`

## Next Phase Readiness

**Ready:**
- 06-03 (packaging / installers) is the last plan in Phase 6
- UI feature-complete for v0.1 (interop + theming + polish done bar packaging)

**Concerns:**
- Bundle ~829kB (known) — consider code-split before v0.1 ship
- @tauri-apps/plugin-fs still listed unused (from 06-01) — prune during packaging

**Blockers:** None

---
*Phase: 06-interop-polish, Plan: 02*
*Completed: 2026-07-08*
