# Roadmap: UniNotes

## Overview

Build a local-first Tauri + React desktop notes app matching the pro feature set of Notesnook and Nuvopad — all free. Journey: scaffold the app shell and local storage, then the editor, then organization (notebooks/tags/templates), then productivity features (reminders/favorites/archive/search), then markdown interop and polish.

## Current Milestone

**v0.1 Initial Release** (v0.1.0)
Status: ✅ Complete (2026-07-08)
Phases: 6 of 6 complete

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with [INSERTED])

| Phase | Name | Plans | Status | Completed |
|-------|------|-------|--------|-----------|
| 1 | App Shell + Storage | 1 | Complete | 2026-07-08 |
| 2 | Editor Core | 2 | Complete | 2026-07-08 |
| 3 | Organization | 2 | Complete | 2026-07-08 |
| 4 | Templates + Multi-tab | 2 | Complete | 2026-07-08 |
| 5 | Productivity | 3 | Complete | 2026-07-08 |
| 6 | Interop + Polish | 3 | ✅ Complete | 2026-07-08 |

## Phase Details

### Phase 1: App Shell + Storage

**Goal:** Runnable Tauri + React desktop app with a 3-pane layout and a working local SQLite note store (create/list/get/update).
**Depends on:** Nothing (first phase)
**Research:** Unlikely (established Tauri/React/SQLite patterns)

**Scope:**
- Tauri + React + Vite scaffold, dev build runs
- 3-pane layout shell: sidebar / note list / editor pane (placeholders)
- SQLite via tauri-plugin-sql, `notes` schema, Rust commands for note CRUD
- Notes persist across restarts

**Plans:**
- [x] 01-01: Scaffold app, layout shell, SQLite note store — Complete 2026-07-08

### Phase 2: Editor Core

**Goal:** TipTap WYSIWYG editor (markdown-stored) wired to the note store, with a raw-markdown mode toggle.
**Depends on:** Phase 1 (note store + layout)
**Research:** Resolved — TipTap + tiptap-markdown, content stored as markdown in SQLite.

**Decision (2026-07-08):** TipTap WYSIWYG default + markdown-source toggle; store content as markdown.

**Scope:**
- Rich text editor with formatting toolbar (bold/italic/underline/strike, headings, lists, checklists, quotes, code blocks, links)
- Markdown serialization to/from SQLite; autosave
- Raw-markdown edit mode toggle
- Tables, images
- Word/char count

**Plans:**
- [x] 02-01: TipTap WYSIWYG editor + core toolbar + markdown storage + autosave — Complete 2026-07-08
- [x] 02-02: Markdown-mode toggle, tables/images, word/char count — Complete 2026-07-08

### Phase 3: Organization

**Goal:** Notebooks, tags, favorites — organize and navigate notes.
**Depends on:** Phase 2

**Scope:**
- Notebooks
- Tags
- Favorites / pinning
- Sidebar navigation + filtering

**Plans:**
- [x] 03-01: Notebooks + favorites + interactive sidebar filtering (DB migration v2) — Complete 2026-07-08
- [x] 03-02: Tags (many-to-many) + tag assignment + tag filter — Complete 2026-07-08

### Phase 4: Templates + Multi-tab

**Goal:** Reusable templates and Nuvopad-style tabbed editing.
**Depends on:** Phase 2, Phase 3

**Scope:**
- Templates with variable substitution ({{date}} etc.)
- Multi-tab editing

**Plans:**
- [x] 04-01: Templates (DB migration v4, save-as-template, new-from-template with {{date}} vars) — Complete 2026-07-08
- [x] 04-02: Multi-tab editing (tab bar, open/switch/close notes) — Complete 2026-07-08

### Phase 5: Productivity

**Goal:** Reminders, archive, trash, full-text search.
**Depends on:** Phase 3

**Scope:**
- Archive + Trash (soft delete, restore, permanent delete)
- Full-text search
- Reminders

**Plans:**
- [x] 05-01: Archive + Trash lifecycle (status column, restore, permanent delete, Archive/Trash views) — Complete 2026-07-08
- [x] 05-02: Full-text search (title + content) — Complete 2026-07-08
- [x] 05-03: Reminders (due date + indicator; migration v6) — Complete 2026-07-08

**Note:** 05-03 also carried a large off-plan UI overhaul (nested notebooks migration v7, unified toolbar, browser-style tabs, folder/heart icons, refreshed design tokens, sharp corners). See 05-03-SUMMARY.md.

### Phase 6: Interop + Polish

**Goal:** Markdown import/export and UI polish.
**Depends on:** Phase 2

**Scope:**
- Markdown import/export (files + folders), round-trip
- Theming (light/dark), status bar
- Packaging / installers

**Plans:**
- [x] 06-01: Markdown import/export (dialog plugin + custom fs commands, export note/folder, import files) — Complete
- [x] 06-02: Theming (light/dark toggle) + design cleanup (ISSUE-002 zen, ISSUE-003 accent tokens) — Complete
- [x] 06-03: Packaging / installers (Tauri bundle, Windows .msi/.exe) — Complete 2026-07-08

---
*Roadmap created: 2026-07-08*
*Last updated: 2026-07-08 (Phase 6 complete — v0.1 milestone done)*
