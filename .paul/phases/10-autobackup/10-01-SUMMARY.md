---
phase: 10-autobackup
plan: 01
subsystem: backup
tags: [autobackup, localStorage, tauri, window-lifecycle, json-archive]

requires:
  - phase: 09-ui-refresh
    provides: collectBackup() in backup.ts + ⚙ SettingsMenu popover
  - phase: 06-md-io
    provides: absolute-path IO via write_text_file invoke + open({directory:true}) folder pick
provides:
  - AutobackupSettings shape (enabled/dir/intervalMin/keepN) persisted in localStorage
  - performAutobackup(dir) — timestamped JSON archive writer
  - runAutobackup(settings) — guarded, never-throws runner + last-run timestamp
  - interval timer + onCloseRequested final-backup wiring in App.tsx
  - ⚙ Autobackup settings section (toggle · folder · interval · keep-N · last-run)
affects: [10-02-retention-mirror]

tech-stack:
  added: []
  patterns:
    - "localStorage-backed settings (theme pattern), no DB migration"
    - "ref-kept-current settings for stale-closure-free window close hook"
    - "reuse collectBackup (exported) — no serialization duplication"

key-files:
  created: [src/lib/autobackup.ts]
  modified: [src/lib/backup.ts, src/components/SettingsMenu.tsx, src/App.tsx, src/App.css, src-tauri/capabilities/default.json]

key-decisions:
  - "keepN stored + editable now, enforcement deferred to 10-02"
  - "core:window:allow-destroy capability added (needed for .destroy() on close hook)"
  - "runAutobackup never throws — window close always proceeds even if backup fails"

patterns-established:
  - "Guarded async runner returns {ok,file?,error?} for UI status instead of throwing"
  - "Local-time YYYYMMDD-HHmmss stamp: filesystem-safe, sortable filenames"

duration: ~1 session (prior)
started: 2026-07-09
completed: 2026-07-15
---

# Phase 10 Plan 01: Autobackup Engine Summary

**Hands-off JSON workspace backups: persisted ⚙ settings drive interval snapshots while running plus a final snapshot on window close, all reusing collectBackup and the existing Restore flow.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~1 session (applied prior session; unified 2026-07-15) |
| Started | 2026-07-09 |
| Completed | 2026-07-15 |
| Tasks | 2 auto + 1 checkpoint |
| Files modified | 6 (1 created, 5 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Settings persist | Pass (code-verified) | loadAutobackupSettings spreads over DEFAULTS; updateAutobackup saves to localStorage on every patch |
| AC-2: Interval backup | Pass (code-verified) | useEffect setInterval on [enabled,dir,intervalMin]; ticks runAutobackup(ref) → distinct timestamped files |
| AC-3: Backup on close | Pass (code-verified) | onCloseRequested runs runAutobackup then destroy(); never-throws guarantees close |
| AC-4: Restorable + build green | Pass | Archives are collectBackup output → identical to manual backup, restore unchanged; `npm run build` green (4.59s) |

Runtime ACs (1–3) verified by code inspection against spec; the plan's human-verify checkpoint (live tauri dev run) was not re-executed this session — code unchanged since the prior session that applied it.

## Accomplishments

- New `src/lib/autobackup.ts`: settings load/save, `performAutobackup`, guarded `runAutobackup`, `lastAutobackupAt`, sortable local-time stamp
- App.tsx wired both triggers: interval timer + one-time `onCloseRequested` final backup, using an `autobackupRef` to avoid stale-closure settings
- ⚙ Autobackup UI section: enable toggle, folder picker, interval select (5/10/30/60), keep-N input (1–100, clamped), last-run line; body dims when disabled
- `collectBackup` exported (reused, not duplicated); popover height clamp bumped for the taller section

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `src/lib/autobackup.ts` | Created | Settings + archive writer + guarded runner |
| `src/lib/backup.ts` | Modified | `export` collectBackup (only change) |
| `src/components/SettingsMenu.tsx` | Modified | Autobackup settings section + folder-pick handler + clamp |
| `src/App.tsx` | Modified | Settings state/ref, interval effect, close hook |
| `src/App.css` | Modified | Settings section divider/row styles, disabled-body dim |
| `src-tauri/capabilities/default.json` | Modified | Added `core:window:allow-destroy` |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| keepN stored/editable but not enforced | Retention prune is 10-02 scope | Settings shape ready; 10-02 wires enforcement |
| Add `core:window:allow-destroy` capability | `getCurrentWindow().destroy()` needs the permission | Necessary src-tauri touch (see Deviations) |
| runAutobackup swallows errors, returns result | Never trap user in app on close | Backup failure never blocks window close |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 1 | Necessary capability grant |
| Scope additions | 0 | — |
| Deferred | 0 | — |

**Total impact:** One necessary permission grant; no scope creep.

### Auto-fixed Issues

**1. [capability] `core:window:allow-destroy` missing**
- **Found during:** Task 2 (close hook)
- **Issue:** Plan boundaries said "no src-tauri/** change", but `getCurrentWindow().destroy()` is blocked without the capability permission
- **Fix:** Added `core:window:allow-destroy` to `src-tauri/capabilities/default.json` allowlist
- **Verification:** build green; close-hook destroy path can execute
- **Files:** src-tauri/capabilities/default.json

### Deferred Items

None — plan executed as written (aside from the necessary capability grant).

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| STATE.md lagged reality (said "awaiting APPLY" but 10-01 already applied) | Reconciled during resume; same STATE-lag pattern as 09-02 |

## Next Phase Readiness

**Ready:**
- AutobackupSettings incl. keepN persisted — 10-02 retention prune + markdown mirror build directly on this shape
- Archive filenames sortable (`uninotes-auto-YYYYMMDD-HHmmss.json`) — prune can sort + drop oldest

**Concerns:**
- Human-verify checkpoint (live interval/close file writes, restore of an auto file) not re-run this session — worth a quick `tauri dev` pass before shipping v0.3
- editor chunk still 598kB (pre-existing, non-blocking)

**Blockers:** None

---
*Phase: 10-autobackup, Plan: 01*
*Completed: 2026-07-15*
