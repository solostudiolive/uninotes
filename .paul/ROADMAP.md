# Roadmap: UniNotes

## Overview

Build a local-first Tauri + React desktop notes app matching the pro feature set of Notesnook and Nuvopad — all free. v0.1 delivered the full baseline: shell + storage, editor, organization, templates/tabs, productivity, and interop + polish + packaging.

## Current Milestone

**v0.2 Hardening** (v0.2.0)
Status: ✅ Complete (2026-07-09)
Phases: 2 of 2 complete
Focus: Harden v0.1 — editor fidelity, bundle size, signed distribution (no new features)

| Phase | Name | Plans | Status | Completed |
|-------|------|-------|--------|-----------|
| 7 | Editor Fidelity | 1/1 | ✅ Complete | 2026-07-09 |
| 8 | Build Hardening | 1/1 | ✅ Complete | 2026-07-09 |

### Phase 7: Editor Fidelity

**Goal:** Fix ISSUE-001 — table + image markdown round-trip fidelity.
**Depends on:** Phase 2 (editor / markdown serialization)
**Approach:** Investigate first (research/discover the exact loss cases), then implement the fix.
**Done:** A note with tables + images exports to .md and re-imports with content preserved. ✅
Plans:
- [x] 07-01: Enable Markdown html:true (HTML fallback for complex tables) + round-trip fixture — Complete 2026-07-09 (ISSUE-001 resolved; ISSUE-004 deferred)

### Phase 8: Build Hardening

**Goal:** Shrink the bundle and sign the installers.
**Depends on:** Phase 6 (packaging)
**Scope:**
- Bundle code-splitting (JS ~829kB → vendor/editor/app chunks via dynamic import / manualChunks)
- Self-signed code-signing pipeline for MSI + NSIS (proves flow; SmartScreen trust deferred)
**Done:** Smaller main chunk; signed MSI + NSIS artifacts with a documented, reproducible signing step. ✅
Plans:
- [x] 08-01: Code-split (entry 829kB→37.6kB, lazy editor) + self-signed MSI/NSIS signing — Complete 2026-07-09

**Deferred (later milestone):** auto-updater, real OV/EV cert, macOS/Linux packaging, cloud sync.

## Completed Milestones

<details>
<summary>✅ v0.1 Initial Release (v0.1.0) — 2026-07-08 (6 phases, 13 plans)</summary>

Full snapshot: `.paul/milestones/v0.1.0-ROADMAP.md`

| Phase | Name | Plans | Completed |
|-------|------|-------|-----------|
| 1 | App Shell + Storage | 1/1 | 2026-07-08 |
| 2 | Editor Core | 2/2 | 2026-07-08 |
| 3 | Organization | 2/2 | 2026-07-08 |
| 4 | Templates + Multi-tab | 2/2 | 2026-07-08 |
| 5 | Productivity | 3/3 | 2026-07-08 |
| 6 | Interop + Polish | 3/3 | 2026-07-08 |

</details>

---
*Roadmap created: 2026-07-08*
*Last updated: 2026-07-09 (v0.2 Hardening milestone created)*
