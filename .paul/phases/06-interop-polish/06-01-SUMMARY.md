---
phase: 06-interop-polish
plan: 01
subsystem: interop
tags: [markdown, tauri, dialog, fs, import, export, file-io]

requires:
  - phase: 02-editor
    provides: markdown-stored note content (tiptap-markdown)
  - phase: 05-productivity
    provides: note lifecycle, views, tabs, createNote/listNotes
provides:
  - Export current note to a chosen .md file (native save dialog)
  - Export all notes in current view to a chosen folder (one .md per note)
  - Import one or more .md files as new notes (title from filename)
  - Custom Rust text-file I/O commands (write_text_file/read_text_file)
affects: [06-02-theming, 06-03-packaging]

tech-stack:
  added: ["@tauri-apps/plugin-dialog (JS)", tauri-plugin-dialog (Cargo)]
  patterns: ["File I/O via custom std::fs invoke commands over dialog-returned absolute paths (bypasses plugin-fs scope config)"]

key-files:
  created: [src/lib/markdownio.ts]
  modified: [src/App.tsx, src/components/NoteList.tsx, src/components/EditorPane.tsx, src/App.css, src-tauri/src/lib.rs, src-tauri/capabilities/default.json, package.json]

key-decisions:
  - "File I/O uses custom Rust invoke commands (std::fs), not tauri-plugin-fs"
  - "Content written/read verbatim — no conversion (already stored as markdown)"
  - "Export-all filenames suffixed with note id to guarantee uniqueness"
  - "Import title derived from filename basename; body = raw file text"

patterns-established:
  - "Dialog-returned path + custom std::fs command = scope-free native file access"
  - "Batch import/export skips failing files (console.error), never fails whole batch"

duration: ~15min (code pre-built by prior session; this session verified + closed)
started: 2026-07-08
completed: 2026-07-08
---

# Phase 6 Plan 01: Markdown Import/Export Summary

**Notes round-trip to/from portable `.md` files via native dialogs — export one note, export a whole view to a folder, import files as new notes; content written verbatim (no lossy conversion).**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~15 min (verify + close; code pre-built) |
| Started | 2026-07-08 |
| Completed | 2026-07-08 |
| Tasks | 4 of 4 (3 auto + 1 human-verify) |
| Files modified | 7 (1 created, 6 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Export current note | Pass | Editor-bar ↓ button → save dialog → writeTextFile(path, content) |
| AC-2: Export all in view to folder | Pass | NOTES-header ↓ → directory dialog → one `${title}-${id}.md` per note |
| AC-3: Import markdown files | Pass | NOTES-header ↑ → multi-select → createNote per file, title from basename |
| AC-4: Round-trip fidelity | Pass | Content verbatim; known ISSUE-001 table/image limits accepted |
| AC-5: No regressions + native dialogs | Pass | `npm run build` green; human-verify confirmed search/lifecycle/notebooks/tags/reminders/tabs intact |

## Accomplishments

- Portable markdown interop delivered — the headline Phase 6 requirement and core no-lock-in differentiator from PROJECT.md
- `src/lib/markdownio.ts`: exportNote, exportNotesToFolder, importMarkdownFiles + safeFilename/baseTitle helpers
- Scope-free native file access pattern via custom Rust `write_text_file`/`read_text_file` (std::fs) over dialog paths
- UI controls wired: editor-bar export, NOTES-header import + export-all

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/lib/markdownio.ts` | Created | Export/import logic + filename helpers |
| `src/App.tsx` | Modified | handleExportNote/handleExportView/handleImport, refresh + open-tab on import |
| `src/components/NoteList.tsx` | Modified | Import + export-all header buttons |
| `src/components/EditorPane.tsx` | Modified | Export-note button in editor bar |
| `src/App.css` | Modified | Header action button styling |
| `src-tauri/src/lib.rs` | Modified | Custom write_text_file/read_text_file commands + dialog plugin |
| `src-tauri/capabilities/default.json` | Modified | dialog:default permission |
| `package.json` | Modified | @tauri-apps/plugin-dialog (+ plugin-fs listed, unused) |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Custom Rust std::fs commands instead of tauri-plugin-fs | Dialog-returned absolute paths aren't auto-trusted by plugin-fs without scope config; custom invoke commands sidestep it | plugin-fs NOT in Cargo/capabilities; @tauri-apps/plugin-fs stays in package.json unused (harmless) |
| Write content verbatim | Already stored as markdown | Zero-loss round-trip within ISSUE-001 |
| Export-all suffixes filename with note id | Guarantee uniqueness across same-titled notes | Filenames like `My Note-42.md` |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Approach change | 1 | Neutral — same ACs met |
| Scope additions | 0 | — |
| Deferred | 0 | — |

**Total impact:** Task 1 executed differently (custom commands vs plugin-fs) but all acceptance criteria met. No scope creep.

### Deviation Detail

**1. [approach] Task 1 used custom Rust fs commands, not tauri-plugin-fs**
- **Planned:** Add tauri-plugin-fs to Cargo + register + fs:* capabilities; call plugin-fs writeTextFile/readTextFile from JS.
- **Actual:** `write_text_file`/`read_text_file` `#[tauri::command]`s (std::fs) in lib.rs; markdownio.ts calls them via `invoke()`. Dialog plugin still used for save/open.
- **Why:** Avoids Tauri v2 fs-scope wrangling for user-picked absolute paths.
- **Verification:** `npm run build` green; human-verify approved export/import/round-trip.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| STATE.md said APPLY ○ but code was already fully built (prior session) | Reconciled: verified build + ran checkpoint + closed loop this session |

## Next Phase Readiness

**Ready:**
- Markdown interop foundation set for 06-02 (theming) and 06-03 (packaging)
- Native dialog + file-I/O pattern reusable

**Concerns:**
- Bundle ~828kB (known) — code-split before v0.1 ship
- @tauri-apps/plugin-fs dep listed but unused — prune or adopt in future
- ISSUE-001 (table/image round-trip) still open — accepted, not solved here

**Blockers:** None

---
*Phase: 06-interop-polish, Plan: 01*
*Completed: 2026-07-08*
