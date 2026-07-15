# Roadmap: UniNotes

## Overview

Build a local-first Tauri + React desktop notes app matching the pro feature set of Notesnook and Nuvopad — all free. v0.1 delivered the full baseline (shell + storage, editor, organization, templates/tabs, productivity, interop + packaging). v0.2 hardened it: round-trip fidelity, code-split bundle, signed installers, Nuvopad-style UI refresh, workspace backup/restore. v0.3 added hands-off autobackup: interval + on-close JSON archives, keep-N retention, human-readable markdown mirror.

## Current Milestone

**v0.4 UI Refresh** (v0.4.0)
Status: ✅ Complete — 2026-07-16
Phases: 3 of 3 complete
Theme: Restyle app to match `notepad.html` reference mock — rounded corners return, custom titlebar, softer palette, tighter layout. ("Upgrade" button in mock excluded — violates all-features-free core value.)
Reference: `notepad.html` (repo root)

| Phase | Name | Plans | Status | Completed |
|-------|------|-------|--------|-----------|
| 11 | Visual Reskin | 1/1 | ✅ Complete | 2026-07-15 |
| 12 | Custom Titlebar | 1/1 | ✅ Complete | 2026-07-16 |
| 13 | Chrome Polish | 1/1 | ✅ Complete | 2026-07-16 |

### Phase 11: Visual Reskin

Focus: Adopt mock's design tokens — rounded corners (5–9px radii, reverses sharp-corners decision), softer palette (accent #4657ce, warm grays, --bg-active selection tone), pill count badges, rounded note cards/buttons, tab style (active = bg + inset 2px accent underline + hover-reveal ✕). Dark theme recolored to match.
Plans: TBD (defined during /paul:plan)

### Phase 12: Custom Titlebar

Focus: Frameless window (decorations: false) with custom titlebar — logo, File/Edit/Help menu, theme/focus/zen quick icons, minimize/maximize/close controls, drag region. Biggest structural piece (Tauri window config + capabilities).
Plans: TBD (defined during /paul:plan)

### Phase 13: Chrome Polish

Focus: Tighter layout widths (rail 44px, sidebar 218px, notes list 280px), statusbar layout (left: notebook + unsaved dot; right: words/Ln/chars/Wrap/UTF-8/Markdown), residual chrome alignment vs mock.
Plans: TBD (defined during /paul:plan)

## Future Milestone Candidates

(from PROJECT.md Planned):
- macOS / Linux packaging
- Cloud sync / accounts
- Auto-updater + real OV/EV code-signing cert

## Completed Milestones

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
*Last updated: 2026-07-16 (v0.4 UI Refresh milestone complete — 3/3)*
