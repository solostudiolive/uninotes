# Roadmap: UniNotes

## Overview

Build a local-first Tauri + React desktop notes app matching the pro feature set of Notesnook and Nuvopad — all free. v0.1 delivered the full baseline (shell + storage, editor, organization, templates/tabs, productivity, interop + packaging). v0.2 hardened it: round-trip fidelity, code-split bundle, signed installers, Nuvopad-style UI refresh, workspace backup/restore.

## Current Milestone

**v0.3 Autobackup** (v0.3.0)
Status: ✅ Feature-complete — awaiting /paul:complete-milestone + v0.3.0 tag
Phases: 1 of 1 complete
Focus: Notes survive anything without the user thinking about it — automatic, retained, restorable, human-readable backups.

| Phase | Name | Plans | Status | Completed |
|-------|------|-------|--------|-----------|
| 10 | Autobackup | 2/2 | ✅ Complete | 2026-07-15 |

### Phase 10: Autobackup

**Goal:** Automatic whole-workspace backups to a user-chosen folder — interval + on-close triggers, keep-last-N retention, plus a human-readable markdown mirror.
**Depends on:** Phase 9 (backup.ts engine, ⚙ settings popover), Phase 6 (folder export, custom Rust fs commands)
**Scope:**
- JSON autobackup engine: interval timer (default ~10 min) + Tauri onCloseRequested; timestamped files; reuses 09-03 collector; restorable by existing Restore as-is
- Retention: prune oldest beyond N (default 10) — new Rust list/delete fs commands (plugin-fs removed 06-03)
- Markdown mirror: single `mirror/` subfolder of current .md notes (06-01 export logic), overwritten each run — JSON carries history
- Settings UI in rail ⚙ popover: enable toggle, folder picker, interval, keep-N; persisted via localStorage (theme pattern, no DB migration)
- Nice-to-have: status bar "last backup" indicator; skip when unchanged
**Constraints:** must never block/corrupt autosave; failures surfaced in ⚙ status line; local-only
**Done:** With autobackup enabled, edits produce timestamped JSON backups on interval and on close; folder holds ≤N archives + current md mirror; a restore from any archive works unchanged.
Plans:
- [x] 10-01: Engine — settings (localStorage) + ⚙ UI + interval timer + onCloseRequested JSON backups — Complete 2026-07-15
- [x] 10-02: Retention prune (Rust list/delete) + markdown mirror + last-backup indicator — Complete 2026-07-15

## Next Milestone (after v0.3)

Candidates (from PROJECT.md Planned):
- macOS / Linux packaging
- Cloud sync / accounts
- Auto-updater + real OV/EV code-signing cert

## Completed Milestones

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
*Last updated: 2026-07-09 (v0.3 Autobackup milestone created — Phase 10)*
