---
phase: 12-custom-titlebar
plan: 01
subsystem: ui
tags: [tauri, frameless-window, titlebar, react, window-controls, css-grid]

requires:
  - phase: 11-visual-reskin
    provides: radius + surface tokens (--bg-hover/--bg-active/--accent-soft), design language
  - phase: 10-autobackup
    provides: onCloseRequested autobackup hook (close must run it, not destroy)
provides:
  - Frameless window (decorations:false)
  - Custom in-app titlebar (logo, File/Edit/Help menus, theme/focus/zen icons, min/max/close, drag region)
  - .shell root flex layout (titlebar over app grid)
affects: [13-chrome-polish]

tech-stack:
  added: []
  patterns:
    - "Window controls via getCurrentWindow(); close() not destroy() to preserve close hooks"
    - ".shell flex column = fixed titlebar over flex:1 app grid; app grid pinned to single minmax(0,1fr) row"

key-files:
  created:
    - src/components/Titlebar.tsx
  modified:
    - src-tauri/tauri.conf.json
    - src-tauri/capabilities/default.json
    - src/App.tsx
    - src/App.css
    - src/components/EditorToolbar.tsx

key-decisions:
  - "Titlebar ✕ + File→Exit call close() (never destroy) so autobackup onCloseRequested runs"
  - "Focus icon = existing zen pane-hide; Zen icon = OS fullscreen (setFullscreen)"
  - "Theme toggle moved rail→titlebar; rail logo removed; ⚙ settings anchors rail bottom"
  - "In-app DOM menus (fixed-position popovers), no Tauri Menu API; no new deps"
  - "Mock's Upgrade/Translate/Debug excluded (Upgrade violates all-free core value)"

patterns-established:
  - "Frameless window: data-tauri-drag-region on titlebar + spacer; buttons stay clickable"
  - "App grid needs explicit grid-template-rows: minmax(0,1fr) once a fixed bar shares the viewport"

duration: ~55min
started: 2026-07-16T00:30:00Z
completed: 2026-07-16T01:20:00Z
---

# Phase 12 Plan 01: Custom Titlebar Summary

**Native OS chrome replaced with a frameless window + in-app titlebar (logo, File/Edit/Help menus, theme/focus/zen quick icons, min/max/close controls, drag region) matching the notepad.html mock — signed MSI + NSIS installers produced.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~55 min |
| Started | 2026-07-16T00:30:00Z |
| Completed | 2026-07-16T01:20:00Z |
| Tasks | 3 auto + 1 human-verify checkpoint |
| Files modified | 5 modified, 1 created |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Frameless window + drag region | Pass | decorations:false; drag moves window, double-click maximizes; edge-resize + Snap retained |
| AC-2: Window controls | Pass | min/max(restore glyph flips)/close; close runs autobackup hook; red close hover |
| AC-3: Menus + quick icons | Pass | File(New/Import/Export/Exit), Edit(Undo/Redo), Help(About+version); theme in titlebar |
| AC-4: Focus + Zen | Pass | Focus hides side panes (Escape restores); Zen toggles OS fullscreen |
| AC-5: No regressions | Pass | Build green (tsc+vite); tokens only; tabs/editor/statusbar/settings intact both themes |

## Accomplishments

- Frameless window with a fully custom, token-driven titlebar; window controls wired through `getCurrentWindow()`
- Close path deliberately routed through `close()` so the Phase 10 autobackup `onCloseRequested` hook still fires before the window closes
- Full signed release build: `UniNotes_0.3.0_x64_en-US.msi` + `UniNotes_0.3.0_x64-setup.exe` (cert DC90A9…)

## Task Commits

Single squashed commit (project convention: work on master, one commit per plan).

| Task | Commit | Type | Description |
|------|--------|------|-------------|
| 1: Frameless config + capabilities | `74a693d` | feat | decorations:false + 8 core:window permissions |
| 2: Titlebar component + styles | `74a693d` | feat | Titlebar.tsx + App.css titlebar block |
| 3: App integration | `74a693d` | feat | .shell wrapper, theme rail→titlebar, rail logo removed |

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/components/Titlebar.tsx` | Created | Logo, menus, quick icons, window controls, drag region |
| `src-tauri/tauri.conf.json` | Modified | `decorations: false` |
| `src-tauri/capabilities/default.json` | Modified | +8 core:window permissions (minimize/toggle-maximize/internal-toggle-maximize/is-maximized/close/start-dragging/set-fullscreen/is-fullscreen) |
| `src/App.tsx` | Modified | `.shell` wrapper, Titlebar props, theme button moved, rail logo removed |
| `src/App.css` | Modified | Titlebar styles, `.shell`, grid-row pin, zen rail/sidebar hide |
| `src/components/EditorToolbar.tsx` | Modified | `editor.isDestroyed` guard (boundary deviation) |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| ✕ / Exit → close() not destroy() | Autobackup close hook must run | Backup preserved on close |
| Focus = zen pane-hide, Zen = OS fullscreen | Two distinct mock icons mapped to distinct behaviors | Titlebar stays visible in focus (controls reachable) |
| In-app DOM menus, no Tauri Menu API | Simpler, no native menu, matches mock styling | No new deps |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 2 | Layout regressions from adding the titlebar; caught at checkpoint |
| Boundary deviation | 1 | Minimal guard in a protected file; crash-blocking |
| Scope additions | 0 | — |
| Deferred | 0 | — |

**Total impact:** Essential fixes only, no scope creep. Full release build succeeded.

### Boundary Deviation

**1. EditorToolbar.tsx `editor.isDestroyed` guard** (protected under "editor internals")
- **Found during:** first `tauri dev` — white screen on note open
- **Issue:** React StrictMode double-mounts the lazy TipTap editor; a destroyed instance persists in EditorPane state for one render window. The new titlebar's async `isMaximized`/`onResized` state updates trigger a re-render inside that window → `editor.can()` on a destroyed instance → `TypeError: Cannot read properties of null (reading 'can')` → whole tree unmounts (no error boundary) → white screen.
- **Fix:** `if (!editor || editor.isDestroyed) return null;` (was `if (!editor) return null;`)
- **Verification:** app renders; note opens; toolbar shows; build green
- **Justification:** crash-blocking; 1-line defensive guard, no behavior change for live editors

### Auto-fixed Issues

**1. layout: gear clipped past window bottom**
- **Found during:** checkpoint (user screenshot)
- **Issue:** `.editor-column` kept `height:100vh`; the app grid had no explicit row, so a column stretched to full viewport and pushed content 34px (titlebar height) past the bottom, clipping the rail ⚙.
- **Fix:** `.app { grid-template-rows: minmax(0,1fr) }`; `.editor-column` `100vh → 100%` + `min-height:0`
- **Files:** src/App.css

**2. layout: focus mode giant white gap**
- **Found during:** checkpoint (user screenshot)
- **Issue:** zen used `grid-template-columns:1fr` with rail/sidebar at `width:0`; the row-pin change caused the empty rail to absorb the `1fr` row (single-column auto-placement), dropping the editor to a content-sized row at the bottom.
- **Fix:** `.app--zen` hides rail/sidebar via `display:none` + explicit `grid-template-rows:minmax(0,1fr)` so the editor is the sole grid item filling the cell
- **Files:** src/App.css

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| White screen on note open | CDP + in-page error trap pinpointed `editor.can()` on destroyed instance; fixed with isDestroyed guard |
| Diagnostic trap left in index.html | Removed before build/commit; startup-error.log deleted |

## Next Phase Readiness

**Ready:**
- Titlebar structure in place for Phase 13 chrome polish (widths, statusbar relayout)
- `.shell` layout + grid-row pin give a stable frame for width tuning

**Concerns:**
- No React error boundary app-wide — a render throw still whitescreens (broader hardening, out of scope here)
- Installer filenames still `0.3.0` (tauri.conf version bumps at v0.4 milestone close, not mid-milestone)

**Blockers:** None

---
*Phase: 12-custom-titlebar, Plan: 01*
*Completed: 2026-07-16*
