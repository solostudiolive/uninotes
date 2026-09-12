# SUMMARY: 16-01 Cloud Sync

## Phase
16 — Cloud Sync

## Plan
16-01 — Cloud Sync

## Date
2026-09-12

## Status
✅ COMPLETE — All tasks pre-implemented before PAUL planning

## What Was Built

### Task 1: GUID migration and backfill
- `src-tauri/src/lib.rs`: Migration v8 — `ALTER TABLE notes ADD COLUMN guid TEXT; ALTER TABLE notebooks ADD COLUMN guid TEXT`
- `src/lib/notes.ts`: `getDb()` runs ALTER TABLE (idempotent via try/catch) + backfills GUIDs for rows where guid is NULL or empty
- Added `guid?: string` to `Note` interface; `NOTE_COLS` updated to `COALESCE(guid, '') AS guid`
- `createNote()` accepts optional `guid` param, inserts with `crypto.randomUUID()` fallback
- `setFavorite`, `setNoteNotebook`, `setNoteStatus`, `setReminder` now update `updated_at` alongside their field
- `src/lib/notebooks.ts`: `createNotebook()` accepts optional `guid`; `listNotebooks()` includes guid via COALESCE
- `src/lib/backup.ts`: `BackupNote`/`BackupNotebook` interfaces include guid; `collectBackup` queries include guid; `restoreBackup` inserts guid

### Task 2: Sync engine
`src/lib/sync.ts` (603 lines, new file) — Complete two-way sync engine:
- `SyncSettings` interface: enabled, folder, intervalMin, deviceName, deviceId, lastSyncAt/Device/Status
- `SyncPayload` interface: version 1, notes + notebooks + tags + note_tags + templates (all keyed by GUID)
- `SyncMeta` interface: version, lastModified, deviceId, deviceName, noteCount
- `SyncResult` interface: ok, pulled, pushed, changes, message, error?, lastSyncAt?
- `loadSyncSettings()/saveSyncSettings()`: localStorage pattern matching autobackup
- `collectSyncPayload()`: reads all 5 DB tables, maps local IDs → GUIDs, builds payload
- `reconcileRemotePayload()`:
  - Inserts missing notebooks (with parent_id reconciliation)
  - Inserts all tags (INSERT OR IGNORE)
  - For notes: inserts missing, updates local when remote newer (updated_at timestamp comparison), marks pushed when local newer
  - Reconciles note_tags via guid→id and tag-name→id lookups
  - Inserts missing templates
- `executeSync()`: reads remote meta+data files, reconciles, writes canonical payload back, maintains history archive (last 5 snapshots in /history), updates markdown mirror (flat .md files in /mirror)
- Error handling: try/catch wraps everything, never throws, returns SyncResult
- Uses existing `write_text_file`, `read_text_file`, `list_dir`, `create_dir`, `remove_file` invoke commands (no new Tauri capabilities)

### Task 3: App integration
- `src/App.tsx`: `syncSettings` state + `syncSettingsRef` for interval/access; `triggerSync()` runs executeSync and refreshes data if pulled > 0
  - useEffect: startup sync (mount)
  - useEffect: interval sync (syncSettings.intervalMin × 60s)
  - useEffect: window focus sync (addEventListener("focus"))
  - onCloseRequested: runs final autobackup + sync before `window.destroy()` (chained, not parallel, errors swallowed)
- Status bar: `.statusbar-sync` indicator shows sync icon + last sync time; click → `triggerSync()`; states: syncing (spin), error (amber), idle (normal)
- SettingsModal: "sync" tab replaces "backup" tab — "Sync & Backup" label; folder picker (pickSyncDir via openDialog), auto-sync toggle, interval selector, device name, manual sync button, last sync status display
- `src/components/icons.tsx`: Added `IconCloud`, `IconSync`
- `src/App.css`: `.statusbar-sync` classes with syncing/error/idle variants

## Git State
Committed:
- d8743a4 feat(heading-outline-panel + settings-modal-reskin) — includes Titlebar.tsx, Outline.tsx, SettingsModal
- f6cf258 fix(outline): jump by heading text, not DOM index
- 79dff49 feat: clean outline labels + level hierarchy styling
- d45d6f2 chore: bump version 0.4.0 → 0.5.0

Working tree (uncommitted):
- sync.ts (new), appearance.ts, notes.ts, notebooks.ts, backup.ts, lib.rs, App.tsx, App.css, SettingsModal.tsx, icons.tsx

## Acceptance Criteria
| AC | Status |
|----|--------|
| AC-1: GUID columns added to notes and notebooks | ✅ PASS |
| AC-2: Two-way sync reconciles entities | ✅ PASS |
| AC-3: Auto-sync triggers (interval/focus/close) | ✅ PASS |
| AC-4: Sync settings in SettingsModal | ✅ PASS |
| AC-5: Status bar shows sync state | ✅ PASS |
| AC-6: Sync payload includes all entities | ✅ PASS |

## Verification
- [x] Migration v8 applies cleanly (lib.rs migration list)
- [x] GUIDs auto-assigned to all existing rows (notes.ts getDb backfill)
- [x] Sync payload written to chosen folder (executeSync → writeTextFile)
- [x] Remote payload reconciled into local DB (reconcileRemotePayload)
- [x] Auto-sync on interval (setInterval), focus (window focus), close (onCloseRequested)
- [x] Settings UI shows sync controls (Sync tab with folder picker, toggle, interval)
- [x] Status bar shows sync state (.statusbar-sync with idle/syncing/error)
- [x] No new Tauri capabilities (uses existing invoke commands — boundaries respected)
- [x] No regressions to backup/restore (collectBackup/restoreBackup independent, just adds guid)
