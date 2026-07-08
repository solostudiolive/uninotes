---
phase: 02-editor-core
plan: 01
subsystem: ui
tags: [tiptap, prosemirror, markdown, react, editor, tiptap-markdown]

requires:
  - phase: 01-app-shell
    provides: note store (notes.ts), EditorPane seam, debounced autosave
provides:
  - TipTap v3 WYSIWYG editor storing content as markdown
  - Formatting toolbar (bold/italic/underline/strike, H1-H3, lists, task list, quote, code, code block, link)
  - Markdown round-trip via tiptap-markdown; autosave preserved
affects: [02-editor-core (02-02), 06-interop-polish]

tech-stack:
  added:
    - "@tiptap/react@3"
    - "@tiptap/starter-kit@3 (bundles underline + link + lists)"
    - "@tiptap/extension-task-list, extension-task-item"
    - "tiptap-markdown@0.9 (markdown serialization)"
  patterns:
    - "Editor keyed by note.id for clean remount per note"
    - "content column stores markdown string (no schema change)"
    - "getMarkdown() helper wraps untyped editor.storage.markdown"

key-files:
  created:
    - src/components/Editor.tsx
    - src/components/EditorToolbar.tsx
  modified:
    - src/components/EditorPane.tsx
    - src/App.css
    - package.json

key-decisions:
  - "TipTap v3 (latest) — StarterKit already includes Underline+Link, configure not re-add"
  - "Store markdown in existing content column; no backend/schema change"
  - "Key Editor by note id instead of manual content diffing for note switches"

patterns-established:
  - "Presentational components take the TipTap editor instance; commands via editor.chain()"
  - "Untyped plugin storage accessed through a small typed helper"

duration: ~40min
started: 2026-07-08T16:25:00Z
completed: 2026-07-08T17:05:00Z
---

# Phase 2 Plan 01: Editor Core (TipTap WYSIWYG) Summary

**TipTap v3 WYSIWYG editor with a formatting toolbar, storing note content as markdown and round-tripping through the Phase 1 SQLite store with autosave.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~40 min |
| Started | 2026-07-08T16:25:00Z |
| Completed | 2026-07-08T17:05:00Z |
| Tasks | 3 + 1 verify checkpoint |
| Files modified | 5 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Rich formatting works | Pass | Toolbar toggles render live (WYSIWYG) — user verified |
| AC-2: Content stored as markdown | Pass | tiptap-markdown getMarkdown() emits markdown to SQLite |
| AC-3: Markdown round-trips | Pass | Formatting survives note switch + app restart — user verified |
| AC-4: Toolbar reflects state | Pass | Active buttons highlight via editor.isActive() |
| AC-5: Autosave preserved | Pass | Phase 1 500ms debounce reused unchanged |

## Accomplishments

- Replaced plain textarea with TipTap v3 rich editor; content persists as portable markdown (sets up Phase 6 file export)
- Built a lean toolbar (unicode glyphs, no icon lib) with live active-state reflection
- Zero backend/schema change — markdown fits the existing TEXT content column
- User-verified end-to-end: formatting, toolbar state, note-switch and restart round-trip

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/components/Editor.tsx` | Created | TipTap editor: StarterKit + TaskList + Markdown; getMarkdown helper |
| `src/components/EditorToolbar.tsx` | Created | Formatting buttons wired to editor.chain(), active state |
| `src/components/EditorPane.tsx` | Modified | Swapped textarea → Editor, keyed by note id |
| `src/App.css` | Modified | Toolbar + ProseMirror prose styling |
| `package.json` | Modified | TipTap v3 + tiptap-markdown deps |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Use TipTap v3 (installed latest) | Newest, actively maintained | StarterKit bundles Underline/Link — configure, don't re-add |
| Markdown in existing content column | Portable, no migration | src-tauri untouched this plan |
| Key Editor by note.id | Simplest correct note-switch load | Avoids manual setContent diffing on every switch |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 3 | Essential, no scope creep |
| Scope additions | 0 | - |
| Deferred | 0 | - |

**Total impact:** Version/tooling adjustments only; plan intent unchanged.

### Auto-fixed Issues

**1. [deps] TipTap v3 instead of planned v2**
- **Found during:** Task 1 (install)
- **Issue:** npm resolved TipTap to v3.27; StarterKit v3 bundles Underline + Link → duplicate-extension error if added separately
- **Fix:** Removed standalone Underline/Link imports; configured `link` inside StarterKit; Underline enabled by default
- **Verification:** `npm run build` clean; underline + link work in-app
- **Commit:** n/a (repo not git-initialized)

**2. [types] tiptap-markdown ships no v3 storage types**
- **Found during:** Task 1 (typecheck)
- **Issue:** TS2339 — `editor.storage.markdown` not typed
- **Fix:** Added typed `getMarkdown(editor)` helper reading storage safely
- **Verification:** tsc passes; markdown emitted correctly

**3. [env] Port 1420 held by stale Phase-1 dev servers**
- **Found during:** app launch
- **Issue:** old `npm run tauri dev` + uninotes.exe still running blocked vite
- **Fix:** Killed listener PID + stray uninotes.exe, relaunched
- **Verification:** app started clean

### Deferred Items

None.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Bundle >500kB warning (TipTap) | Acceptable for desktop app; no action |

## Next Phase Readiness

**Ready:**
- Rich editing + markdown storage solid; toolbar pattern reusable
- Clear seam for 02-02: add markdown-mode toggle, tables, images, word/char count

**Concerns:**
- tiptap-markdown table/image fidelity to verify in 02-02
- Bundle size — consider code-splitting later (not urgent)

**Blockers:** None

---
*Phase: 02-editor-core, Plan: 01*
*Completed: 2026-07-08*
