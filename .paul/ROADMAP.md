# Roadmap: UniNotes

## Overview

Build a local-first Tauri + React desktop notes app matching the pro feature set of Notesnook and Nuvopad — all free. v0.1 delivered the full baseline. v0.2 hardened it. v0.3 added autobackup. v0.4 delivered the full UI reskin to notepad.html mock. v0.5 adds cloud sync, document outline, and per-tag typography controls.

## Current Milestone

**v0.5 Sync + Polish** (v0.5.0)
Status: ✅ Complete — 2026-09-12 (all work pre-implemented, plans retroactive)
Phases: 3 of 3 complete
Theme: Folder-based two-way cloud sync (Dropbox/Drive/OneDrive), heading outline panel, per-element typography customization.

| Phase | Name | Plans | Status | Completed |
|-------|------|-------|--------|-----------|
| 14 | Outline Panel | 1/1 | ✅ Complete | 2026-09-12 |
| 15 | Tag Typography | 1/1 | ✅ Complete | 2026-09-12 |
| 16 | Cloud Sync | 1/1 | ✅ Complete | 2026-09-12 |

### Phase 14: Outline Panel

Focus: Heading outline / table-of-contents panel in the editor area — parses H1-H6 from markdown, clean labels (strips inline markdown), hierarchy styling, click-to-scroll by heading text (not DOM index).
Plans: `.paul/phases/14-outline-panel/14-01-PLAN.md`

### Phase 15: Tag Typography

Focus: Per-element typography customization for all editor HTML tags (h1-h6, p, blockquote, code, lists, tables) — configurable line-height, margins, font-size via CSS custom properties. SettingsModal "Tag Typography" panel in Editor tab.
Plans: `.paul/phases/15-tag-typography/15-01-PLAN.md`

### Phase 16: Cloud Sync

Focus: Folder-based two-way sync — GUID migration (v8), GUID-based entity reconciliation, auto-sync on interval/focus/close, Sync & Backup settings panel, status bar sync indicator. Uses shared folders (Dropbox, Google Drive, OneDrive).
Plans: `.paul/phases/16-cloud-sync/16-01-PLAN.md`

## Future Milestone Candidates

(from PROJECT.md Planned):
- macOS / Linux packaging
- Cloud sync accounts (multi-device with authentication)
- Auto-updater + real OV/EV code-signing cert

## Completed Milestones

<details>
<summary>✅ v0.4 UI Refresh (v0.4.0) — 2026-07-16 (3 phases, 3 plans)</summary>

Full snapshot: `.paul/milestones/v0.4.0-ROADMAP.md`

| Phase | Name | Plans | Completed |
|-------|------|-------|-----------|
| 11 | Visual Reskin | 1/1 | 2026-07-15 |
| 12 | Custom Titlebar | 1/1 | 2026-07-16 |
| 13 | Chrome Polish | 1/1 | 2026-07-16 |

</details>

<details>
<summary>✅ v0.3 Autobackup (v0.3.0) — 2026-07-15 (1 phase, 2 plans)</summary>

Full snapshot: `.paul/milestones/v0.3.0-ROADMAP.md`

| Phase | Name | Plans | Completed |
|-------|------|-------|-----------|
| 10 | Autobackup | 2/2 | 2026-07-15 |

</details>

<details>
<summary>✅ v0.2 Hardening (v0.2.0) — 2026-07-09 (3 phases, 5 plans)</summary>

Full snapshot: `.paul/milestones/v0.2.0-ROADMAP.md`

| Phase | Name | Plans | Completed |
|-------|------|-------|-----------|
| 7 | Editor Fidelity | 1/1 | 2026-07-09 |
| 8 | Build Hardening | 1/1 | 2026-07-09 |
| 9 | UI Refresh | 3/3 | 2026-07-09 |

</details>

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
*Last updated: 2026-09-12 (v0.5 Sync + Polish milestone complete — 3/3)*
