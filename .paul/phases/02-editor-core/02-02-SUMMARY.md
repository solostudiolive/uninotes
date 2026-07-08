---
phase: 02-editor-core
plan: 02
subsystem: ui
tags: [tiptap, tables, images, markdown, character-count, inter, fonts]

requires:
  - phase: 02-editor-core
    provides: TipTap editor + toolbar + markdown storage (02-01)
provides:
  - Tables and URL images in the editor
  - Markdown-mode toggle (WYSIWYG ⇄ raw source)
  - Word/character count status bar
  - Inter UI font (offline) + monospace editor body
affects: [03-organization, 06-interop-polish]

tech-stack:
  added:
    - "@tiptap/extension-table (TableKit), @tiptap/extension-image"
    - "@fontsource/inter (self-hosted font)"
  patterns:
    - "Guarded markdown serialization (getMarkdown returns null on failure; callers skip)"
    - "EditorPane owns rich/markdown mode; single markdown source of truth"
    - "Counts derived from content string (no CharacterCount extension)"

key-files:
  created: []
  modified:
    - src/components/Editor.tsx
    - src/components/EditorToolbar.tsx
    - src/components/EditorPane.tsx
    - src/main.tsx
    - src/App.css
    - package.json

key-decisions:
  - "TableKit (v3 bundles table nodes) instead of separate table-row/cell/header packages"
  - "Images URL-based only; file upload deferred to Phase 6"
  - "Word/char count derived from markdown content, not a TipTap extension"
  - "Inter bundled via @fontsource (offline), editor body monospace"

patterns-established:
  - "Serialization failures must degrade gracefully, never break autosave"

duration: ~45min
started: 2026-07-08T17:10:00Z
completed: 2026-07-08T17:55:00Z
---

# Phase 2 Plan 02: Editor Core Completion Summary

**Tables, URL images, a WYSIWYG⇄markdown toggle, and a live word/char count on the TipTap editor — plus Inter UI font and a monospace editor body. Phase 2 (Editor Core) complete.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~45 min |
| Started | 2026-07-08T17:10:00Z |
| Completed | 2026-07-08T17:55:00Z |
| Tasks | 3 + 1 verify checkpoint (+ 1 user-requested addition) |
| Files modified | 6 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Tables | Pass | Insert/edit live; markdown round-trip best-effort (see deviations) |
| AC-2: Images | Pass | URL images render inline |
| AC-3: Markdown-mode toggle | Pass | Rich⇄raw shares one content source; user verified |
| AC-4: Word/char count | Pass | Live in both modes, derived from content |
| AC-5: No regressions | Pass | 02-01 formatting + autosave intact |

## Accomplishments

- Editor now covers the pro feature set: formatting, tables, images, task lists, code blocks, links
- Dual-mode editing (WYSIWYG + raw markdown) matching Nuvopad, on one markdown source
- Hardened markdown serialization so unsupported-node serialization can never break autosave/editor
- Inter UI font bundled for offline use; monospace editor body per user request

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/components/Editor.tsx` | Modified | Added TableKit + Image; guarded getMarkdown() (null on failure) |
| `src/components/EditorToolbar.tsx` | Modified | Table + image insert buttons |
| `src/components/EditorPane.tsx` | Modified | Mode toggle (rich/markdown), status bar, counts |
| `src/main.tsx` | Modified | Import @fontsource/inter weights |
| `src/App.css` | Modified | Table/image styles, header/toggle/status/markdown-textarea, Inter var, mono editor |
| `package.json` | Modified | table/image extensions + @fontsource/inter |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| TableKit from @tiptap/extension-table | v3 bundles all table nodes in one package | Separate table-row/cell/header packages unused |
| Counts from content string | One source, works both modes | Slightly counts markdown syntax chars |
| Guard serialization, return null | Table/image may not serialize via prosemirror-markdown | Autosave never breaks; skip update on failure |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 1 | Defensive hardening |
| Scope additions | 1 | User-requested fonts |
| Deferred | 1 | Logged below |

**Total impact:** Intent met; one user-requested addition, one deferred fidelity item.

### Auto-fixed Issues

**1. [robustness] Markdown serialization could throw on unsupported nodes**
- **Found during:** Task 1 (tables/images)
- **Issue:** prosemirror-markdown serializer may not handle table/image nodes; a throw in onUpdate would break autosave/editor
- **Fix:** getMarkdown() wrapped in try/catch, returns null; onUpdate + sync effect skip on null
- **Verification:** build clean; table insert doesn't break editing (user verified)

### Scope Additions

**1. Fonts (user request mid-apply)**
- Inter UI font via @fontsource/inter (offline), weights 400/600/700
- Editor body set to monospace (--font-mono)
- Verified in-app by user

### Deferred Items

- **ISSUE-001:** Table/image markdown round-trip fidelity — tables/images may not persist through markdown storage (prosemirror-markdown limitation). Feature works in-session; may drop on restart. Revisit in Phase 6 (interop) or with a custom markdown serializer. (discovered Task 1)

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Stale dev servers holding port 1420 (recurring) | Kill listener PID + uninotes.exe before relaunch |
| Bundle >500kB (TipTap + fonts) | Acceptable for desktop; code-split later |

## Next Phase Readiness

**Ready:**
- Editor Core complete; Phase 3 (Organization: notebooks/tags/favorites) can build on finished editor + note store

**Concerns:**
- ISSUE-001 table/image round-trip — verify impact when file export lands (Phase 6)
- Bundle size growing — consider manualChunks/code-split before v0.1 ship

**Blockers:** None

---
*Phase: 02-editor-core, Plan: 02*
*Completed: 2026-07-08*
