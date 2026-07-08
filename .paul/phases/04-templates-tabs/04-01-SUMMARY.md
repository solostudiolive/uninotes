---
phase: 04-templates-tabs
plan: 01
subsystem: database
tags: [sqlite, migration, templates, variables, notes]

requires:
  - phase: 03-organization
    provides: getDb, sidebar section pattern, note-create flow
provides:
  - DB migration v4 (templates table)
  - templates.ts (CRUD + {{date}}/{{time}}/{{datetime}} substitution)
  - Save-as-template action; sidebar Templates section (use/delete)
affects: [04-templates-tabs (04-02 multi-tab), 06-interop-polish]

tech-stack:
  added: []
  patterns:
    - "Template variables resolved at note-creation time, not save time"
    - "Regex replace over known var keys, unknown {{...}} untouched"

key-files:
  created:
    - src/lib/templates.ts
  modified:
    - src-tauri/src/lib.rs
    - src/components/Sidebar.tsx
    - src/components/EditorPane.tsx
    - src/App.tsx
    - src/App.css

key-decisions:
  - "Vars resolved on create (stored note has literal dates)"
  - "Var set limited to date/time/datetime"
  - "Create-from-note + delete only; no template editor/rename this plan"

patterns-established:
  - "Sidebar section with per-row action + hover delete"

duration: ~35min
started: 2026-07-08T19:30:00Z
completed: 2026-07-08T20:05:00Z
---

# Phase 4 Plan 01: Templates Summary

**Reusable templates: save the current note as a template, create notes from templates with {{date}}/{{time}}/{{datetime}} substitution, and delete — over a non-destructive migration (v4).**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~35 min |
| Started | 2026-07-08T19:30:00Z |
| Completed | 2026-07-08T20:05:00Z |
| Tasks | 3 + 1 verify checkpoint |
| Files modified | 6 |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Save current note as template | Pass | Header button + name prompt |
| AC-2: Create note from template | Pass | Click template → new note pre-filled + selected |
| AC-3: Variable substitution | Pass | date/time/datetime replaced at creation |
| AC-4: Delete template | Pass | ✕ removes; notes unaffected |
| AC-5: Migration non-destructive + no regressions | Pass | Prior data intact — user verified |

## Accomplishments

- Shipped templates, a headline reference-app pro feature, free
- Variable substitution resolved at creation so stored notes hold literal values
- Reused sidebar section + note-create seams — small, clean diff

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src-tauri/src/lib.rs` | Modified | Appended migration v4 (templates) |
| `src/lib/templates.ts` | Created | Template CRUD + applyTemplateVars |
| `src/components/EditorPane.tsx` | Modified | Save-as-template button |
| `src/components/Sidebar.tsx` | Modified | Templates section (use/delete) |
| `src/App.tsx` | Modified | Template state + handlers |
| `src/App.css` | Modified | Template row + delete styles |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Resolve vars at creation | Notes should hold real dates | applyTemplateVars runs in createNote path |
| date/time/datetime only | Scope | Custom prompt vars deferred |
| No template editor/rename | Scope | Create-from-note + delete cover the core loop |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | - |
| Scope additions | 0 | - |
| Deferred | 0 | - |

**Total impact:** Executed as planned.

### Deferred Items

None.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Stale dev server on 1420 (recurring) | Kill + relaunch |

## Next Phase Readiness

**Ready:**
- Templates done; 04-02 (multi-tab) is the last Phase 4 plan

**Concerns:**
- Multi-tab will restructure App/EditorPane state (open-notes list) — larger diff

**Blockers:** None

---
*Phase: 04-templates-tabs, Plan: 01*
*Completed: 2026-07-08*
