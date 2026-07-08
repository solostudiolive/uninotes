---
phase: 07-editor-fidelity
plan: 01
subsystem: editor
tags: [markdown, tiptap, tiptap-markdown, round-trip, tables, images, fidelity]

requires:
  - phase: 02-editor-core
    provides: TipTap editor + tiptap-markdown serialization
  - phase: 06-interop-polish
    provides: markdown import/export (06-01) used to exercise round-trip
provides:
  - Table + image markdown round-trip fidelity (ISSUE-001 resolved)
  - docs/roundtrip-test.md fixture for re-verifying fidelity
affects: [08-build-hardening]

tech-stack:
  added: []
  patterns: ["Markdown html:true — HTML fallback for tables prosemirror-markdown can't express as GFM"]

key-files:
  created: [docs/roundtrip-test.md]
  modified: [src/components/Editor.tsx]

key-decisions:
  - "Enable Markdown html:true — root-cause fix for dropped tables"
  - "Keep tiptap-markdown (no migration to official @tiptap/extension-markdown this pass)"
  - "Complex tables round-trip as embedded HTML (GFM can't express merged/multi-block cells)"
  - "AC-4 (in-cell hardBreak in simple GFM tables) deferred → ISSUE-004"

patterns-established:
  - "Fidelity regressions re-checked via docs/roundtrip-test.md fixture"

duration: ~15min
started: 2026-07-09
completed: 2026-07-09
---

# Phase 7 Plan 01: ISSUE-001 Round-Trip Fidelity Summary

**Enabled `Markdown.configure({ html: true })` so tables (and images) survive markdown round-trip instead of being silently dropped — ISSUE-001 resolved; one narrow cosmetic case (in-cell line break in simple GFM tables) deferred as ISSUE-004.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~15 min |
| Started | 2026-07-09 |
| Completed | 2026-07-09 |
| Tasks | 3 (1 auto done, 1 auto deferred, 1 human-verify) |
| Files modified | 2 (1 created, 1 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Simple table round-trips | Pass | Header-row tables → clean GFM pipe, unchanged |
| AC-2: Complex tables not dropped | Pass | Headerless + merged tables survive as embedded HTML (was: dropped) |
| AC-3: Images round-trip | Pass | `![alt](src)` preserved |
| AC-4: In-cell line breaks preserved | Deferred | Simple-GFM-table case collapses to space → ISSUE-004 (survives in HTML-fallback tables) |
| AC-5: No regressions + autosave guard | Pass | getMarkdown try/catch intact; build green; editor/toggle/tabs work |

## Accomplishments

- Root-caused and fixed ISSUE-001 (open since Phase 2): `html: false` was blocking tiptap-markdown's HTML fallback, so any table prosemirror-markdown couldn't express as GFM was dropped on export — silent data loss
- One-line-scope fix (`html: true`) restores all structural cases: simple tables stay GFM pipe, complex tables serialize/parse as HTML
- Added a reusable fidelity fixture (docs/roundtrip-test.md) covering all known loss cases

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/components/Editor.tsx` | Modified | `Markdown.configure({ html: true, transformPastedText: true })` + comment |
| `docs/roundtrip-test.md` | Created | Fixture: simple/headerless/merged tables, image, in-cell break |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Enable html:true | Root cause of dropped tables; HTML fallback needs it | Complex tables round-trip as HTML |
| Keep tiptap-markdown 0.9.0 | Official @tiptap/extension-markdown swap = churn/risk, same GFM limits (per DISCOVERY) | Deferred as possible future task |
| Accept embedded HTML in .md | GFM can't express merged/multi-block cells | .md gains HTML blocks for complex tables |
| Defer AC-4 → ISSUE-004 | Fix needs new dep + global hardBreak change; cosmetic vs data-loss already fixed | Simple-GFM-table in-cell breaks collapse to space |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | — |
| Scope reductions | 1 | Task 2 (AC-4) deferred per its built-in guard |
| Deferred | 1 | ISSUE-004 logged |

**Total impact:** Core fix (Task 1) fully delivered — the actual data loss is gone. Task 2 exercised its own "stop and defer if fiddly" guard: the proper in-cell-hardBreak fix requires adding `@tiptap/extension-hard-break`, disabling StarterKit's hardBreak, and a custom prosemirror-markdown serialize that would change `<br>` output globally — disproportionate for a hardening pass and marginal (breaks in complex/HTML tables already survive).

### Deferred Items

- ISSUE-004: in-cell hardBreak collapses to a space in *simple GFM pipe* tables (survives in HTML-fallback tables). Effort S. Needs custom HardBreak serialize spec.

## Issues Encountered

None — build green throughout.

## Next Phase Readiness

**Ready:**
- ISSUE-001 closed; interop fidelity solid for the rest of v0.2
- Phase 8 (Build Hardening — code-split + self-signed installers) unblocked

**Concerns:**
- ISSUE-004 open (cosmetic)
- Embedded HTML in exported .md for complex tables — documented, acceptable

**Blockers:** None

---
*Phase: 07-editor-fidelity, Plan: 01*
*Completed: 2026-07-09*
