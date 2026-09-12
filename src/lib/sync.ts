import { invoke } from "@tauri-apps/api/core";
import { getDb } from "./notes";
import { safeFilename } from "./markdownio";

export interface SyncSettings {
  enabled: boolean;
  folder: string | null;
  intervalMin: number;
  deviceName: string;
  deviceId: string;
  lastSyncAt: string | null;
  lastSyncDevice: string | null;
  lastSyncStatus: string | null;
}

export interface SyncMeta {
  version: 1;
  lastModified: string;
  deviceId: string;
  deviceName: string;
  noteCount: number;
}

export interface SyncNote {
  guid: string;
  title: string;
  content: string;
  notebook_guid: string | null;
  favorite: number;
  status: string;
  reminder_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SyncNotebook {
  guid: string;
  name: string;
  parent_guid: string | null;
  created_at: string;
}

export interface SyncPayload {
  version: 1;
  lastModified: string;
  deviceId: string;
  deviceName: string;
  notes: SyncNote[];
  notebooks: SyncNotebook[];
  tags: string[];
  note_tags: { note_guid: string; tag_name: string }[];
  templates: { name: string; content: string; created_at: string }[];
}

export interface SyncResult {
  ok: boolean;
  pulled: number;
  pushed: number;
  changes: boolean;
  message: string;
  error?: string;
  lastSyncAt?: string;
}

const SETTINGS_KEY = "uninotes.sync.settings";
const META_FILE = "uninotes-sync-meta.json";
const DATA_FILE = "uninotes-sync-data.json";

function getFallbackDeviceName(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `Device-${num}`;
}

export function loadSyncSettings(): SyncSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        enabled: Boolean(parsed.enabled),
        folder: parsed.folder ?? null,
        intervalMin: parsed.intervalMin ?? 5,
        deviceName: parsed.deviceName || getFallbackDeviceName(),
        deviceId: parsed.deviceId || crypto.randomUUID(),
        lastSyncAt: parsed.lastSyncAt ?? null,
        lastSyncDevice: parsed.lastSyncDevice ?? null,
        lastSyncStatus: parsed.lastSyncStatus ?? null,
      };
    }
  } catch (e) {
    console.warn("Failed to load sync settings:", e);
  }

  const fresh: SyncSettings = {
    enabled: false,
    folder: null,
    intervalMin: 5,
    deviceName: getFallbackDeviceName(),
    deviceId: crypto.randomUUID(),
    lastSyncAt: null,
    lastSyncDevice: null,
    lastSyncStatus: null,
  };
  saveSyncSettings(fresh);
  return fresh;
}

export function saveSyncSettings(s: SyncSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch (e) {
    console.warn("Failed to save sync settings:", e);
  }
}

function writeTextFile(path: string, contents: string): Promise<void> {
  return invoke("write_text_file", { path, contents });
}

function readTextFile(path: string): Promise<string> {
  return invoke("read_text_file", { path });
}

// Format: YYYYMMDD-HHmmss for sortable filenames
function formatStamp(d = new Date()): string {
  const p = (n: number, w = 2) => String(n).padStart(w, "0");
  return (
    `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}` +
    `-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
  );
}

// Collect all local data as a SyncPayload with GUIDs
async function collectSyncPayload(
  deviceId: string,
  deviceName: string
): Promise<SyncPayload> {
  const db = await getDb();

  const [dbNotes, dbNotebooks, dbTags, dbNoteTags, dbTemplates] =
    await Promise.all([
      db.select<
        {
          id: number;
          guid: string;
          title: string;
          content: string;
          notebook_id: number | null;
          favorite: number;
          status: string;
          reminder_at: string | null;
          created_at: string;
          updated_at: string;
        }[]
      >(
        "SELECT id, COALESCE(guid, '') AS guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at FROM notes"
      ),
      db.select<
        {
          id: number;
          guid: string;
          name: string;
          parent_id: number | null;
          created_at: string;
        }[]
      >(
        "SELECT id, COALESCE(guid, '') AS guid, name, parent_id, created_at FROM notebooks"
      ),
      db.select<{ id: number; name: string }[]>("SELECT id, name FROM tags"),
      db.select<{ note_id: number; tag_id: number }[]>(
        "SELECT note_id, tag_id FROM note_tags"
      ),
      db.select<{ id: number; name: string; content: string; created_at: string }[]>(
        "SELECT id, name, content, created_at FROM templates"
      ),
    ]);

  // Build notebook id -> guid lookup
  const nbIdToGuid = new Map<number, string>();
  for (const nb of dbNotebooks) {
    if (nb.guid) nbIdToGuid.set(nb.id, nb.guid);
  }

  // Build note id -> guid lookup
  const noteIdToGuid = new Map<number, string>();
  for (const n of dbNotes) {
    if (n.guid) noteIdToGuid.set(n.id, n.guid);
  }

  // Build tag id -> name lookup
  const tagIdToName = new Map<number, string>();
  for (const t of dbTags) {
    tagIdToName.set(t.id, t.name);
  }

  const syncNotes: SyncNote[] = dbNotes.map((n) => ({
    guid: n.guid || crypto.randomUUID(),
    title: n.title,
    content: n.content,
    notebook_guid: n.notebook_id ? nbIdToGuid.get(n.notebook_id) ?? null : null,
    favorite: n.favorite,
    status: n.status,
    reminder_at: n.reminder_at,
    created_at: n.created_at,
    updated_at: n.updated_at,
  }));

  const syncNotebooks: SyncNotebook[] = dbNotebooks.map((nb) => ({
    guid: nb.guid || crypto.randomUUID(),
    name: nb.name,
    parent_guid: nb.parent_id ? nbIdToGuid.get(nb.parent_id) ?? null : null,
    created_at: nb.created_at,
  }));

  const syncNoteTags: { note_guid: string; tag_name: string }[] = [];
  for (const nt of dbNoteTags) {
    const nGuid = noteIdToGuid.get(nt.note_id);
    const tName = tagIdToName.get(nt.tag_id);
    if (nGuid && tName) {
      syncNoteTags.push({ note_guid: nGuid, tag_name: tName });
    }
  }

  return {
    version: 1,
    lastModified: new Date().toISOString(),
    deviceId,
    deviceName,
    notes: syncNotes,
    notebooks: syncNotebooks,
    tags: dbTags.map((t) => t.name),
    note_tags: syncNoteTags,
    templates: dbTemplates.map((tp) => ({
      name: tp.name,
      content: tp.content,
      created_at: tp.created_at,
    })),
  };
}

// Reconcile remote sync payload into local SQLite database
async function reconcileRemotePayload(
  remote: SyncPayload,
  _localDeviceId: string
): Promise<{ pulled: number; pushed: number }> {
  const db = await getDb();
  let pulled = 0;
  let pushed = 0;

  // 1. Reconcile notebooks first (so notes can attach to them)
  const localNotebooks = await db.select<
    { id: number; guid: string; name: string; parent_id: number | null }[]
  >("SELECT id, COALESCE(guid, '') AS guid, name, parent_id FROM notebooks");

  const nbGuidToLocalId = new Map<string, number>();
  for (const nb of localNotebooks) {
    if (nb.guid) nbGuidToLocalId.set(nb.guid, nb.id);
  }

  for (const rNb of remote.notebooks) {
    if (!nbGuidToLocalId.has(rNb.guid)) {
      // Missing notebook: insert it
      const res = await db.execute(
        "INSERT INTO notebooks (guid, name, parent_id, created_at) VALUES ($1, $2, NULL, $3)",
        [rNb.guid, rNb.name, rNb.created_at]
      );
      if (res.lastInsertId) {
        nbGuidToLocalId.set(rNb.guid, res.lastInsertId);
        pulled++;
      }
    }
  }

  // Update notebook parent references now that all local IDs exist
  for (const rNb of remote.notebooks) {
    const localId = nbGuidToLocalId.get(rNb.guid);
    if (localId && rNb.parent_guid) {
      const localParentId = nbGuidToLocalId.get(rNb.parent_guid) ?? null;
      await db.execute(
        "UPDATE notebooks SET parent_id = $1 WHERE id = $2 AND parent_id IS NOT $1",
        [localParentId, localId]
      );
    }
  }

  // 2. Reconcile Tags
  for (const tagName of remote.tags) {
    await db.execute("INSERT OR IGNORE INTO tags (name) VALUES ($1)", [tagName]);
  }
  const allTags = await db.select<{ id: number; name: string }[]>(
    "SELECT id, name FROM tags"
  );
  const tagNameToId = new Map<string, number>();
  for (const t of allTags) {
    tagNameToId.set(t.name.toLowerCase(), t.id);
  }

  // 3. Reconcile Notes
  const localNotes = await db.select<
    {
      id: number;
      guid: string;
      title: string;
      content: string;
      notebook_id: number | null;
      favorite: number;
      status: string;
      reminder_at: string | null;
      created_at: string;
      updated_at: string;
    }[]
  >(
    "SELECT id, COALESCE(guid, '') AS guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at FROM notes"
  );

  const localNoteByGuid = new Map<string, (typeof localNotes)[0]>();
  for (const n of localNotes) {
    if (n.guid) localNoteByGuid.set(n.guid, n);
  }

  const noteGuidToLocalId = new Map<string, number>();
  for (const n of localNotes) {
    if (n.guid) noteGuidToLocalId.set(n.guid, n.id);
  }

  for (const rNote of remote.notes) {
    const local = localNoteByGuid.get(rNote.guid);
    const targetNbId = rNote.notebook_guid
      ? nbGuidToLocalId.get(rNote.notebook_guid) ?? null
      : null;

    if (!local) {
      // Note exists in remote but not locally -> Insert it!
      const res = await db.execute(
        `INSERT INTO notes (guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          rNote.guid,
          rNote.title,
          rNote.content,
          targetNbId,
          rNote.favorite,
          rNote.status,
          rNote.reminder_at,
          rNote.created_at,
          rNote.updated_at,
        ]
      );
      if (res.lastInsertId) {
        noteGuidToLocalId.set(rNote.guid, res.lastInsertId);
      }
      pulled++;
    } else {
      // Note exists in both. Compare updated_at
      const remoteTime = new Date(rNote.updated_at).getTime();
      const localTime = new Date(local.updated_at).getTime();

      if (remoteTime > localTime) {
        // Remote is newer -> Update local note
        await db.execute(
          `UPDATE notes SET title = $1, content = $2, notebook_id = $3, favorite = $4,
           status = $5, reminder_at = $6, updated_at = $7 WHERE id = $8`,
          [
            rNote.title,
            rNote.content,
            targetNbId,
            rNote.favorite,
            rNote.status,
            rNote.reminder_at,
            rNote.updated_at,
            local.id,
          ]
        );
        pulled++;
      } else if (localTime > remoteTime) {
        // Local is newer -> Mark to push to remote
        pushed++;
      }
    }
  }

  // 4. Reconcile Note Tags
  if (remote.note_tags && Array.isArray(remote.note_tags)) {
    for (const nt of remote.note_tags) {
      const localNoteId = noteGuidToLocalId.get(nt.note_guid);
      const localTagId = tagNameToId.get(nt.tag_name.toLowerCase());
      if (localNoteId && localTagId) {
        await db.execute(
          "INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1, $2)",
          [localNoteId, localTagId]
        );
      }
    }
  }

  // 5. Reconcile Templates
  if (remote.templates && Array.isArray(remote.templates)) {
    const localTemplates = await db.select<{ name: string }[]>(
      "SELECT name FROM templates"
    );
    const templateNames = new Set(localTemplates.map((t) => t.name.toLowerCase()));
    for (const tp of remote.templates) {
      if (!templateNames.has(tp.name.toLowerCase())) {
        await db.execute(
          "INSERT INTO templates (name, content, created_at) VALUES ($1, $2, $3)",
          [tp.name, tp.content, tp.created_at]
        );
        pulled++;
      }
    }
  }

  return { pulled, pushed };
}

// Maintain rolling sync archive history (keeps last 5)
async function maintainHistoryArchive(
  folder: string,
  payload: SyncPayload
): Promise<void> {
  const historyDir = `${folder}/history`;
  try {
    await invoke("create_dir", { path: historyDir });
    const name = `sync-snapshot-${formatStamp()}.json`;
    await writeTextFile(
      `${historyDir}/${name}`,
      JSON.stringify(payload, null, 2)
    );

    const existing = await invoke<string[]>("list_dir", { path: historyDir });
    const snapshots = existing
      .filter((n) => n.startsWith("sync-snapshot-") && n.endsWith(".json"))
      .sort();
    const stale = snapshots.slice(0, Math.max(0, snapshots.length - 5));
    for (const s of stale) {
      try {
        await invoke("remove_file", { path: `${historyDir}/${s}` });
      } catch {
        // ignore prune error
      }
    }
  } catch (e) {
    console.warn("History archive skipped:", e);
  }
}

// Maintain Markdown mirror folder for mobile / third-party viewers
async function updateMarkdownMirror(
  folder: string,
  payload: SyncPayload
): Promise<void> {
  const mirrorDir = `${folder}/mirror`;
  try {
    await invoke("create_dir", { path: mirrorDir });
    const existing = await invoke<string[]>("list_dir", { path: mirrorDir });
    for (const name of existing) {
      if (name.toLowerCase().endsWith(".md")) {
        try {
          await invoke("remove_file", { path: `${mirrorDir}/${name}` });
        } catch {
          // ignore
        }
      }
    }
    for (const note of payload.notes) {
      if (note.status !== "active") continue;
      const file = `${mirrorDir}/${safeFilename(note.title)}-${note.guid.slice(0, 8)}.md`;
      try {
        await writeTextFile(file, note.content);
      } catch {
        // ignore individual note write errors
      }
    }
  } catch (e) {
    console.warn("Mirror skipped:", e);
  }
}

// Master two-way sync runner
export async function executeSync(settings: SyncSettings): Promise<SyncResult> {
  if (!settings.enabled || !settings.folder) {
    return {
      ok: false,
      pulled: 0,
      pushed: 0,
      changes: false,
      message: "Sync disabled or folder not chosen.",
    };
  }

  const folder = settings.folder;
  const metaPath = `${folder}/${META_FILE}`;
  const dataPath = `${folder}/${DATA_FILE}`;

  try {
    // Check if folder is accessible
    await invoke<string[]>("list_dir", { path: folder });

    let remotePayload: SyncPayload | null = null;
    let remoteMeta: SyncMeta | null = null;

    // Try reading remote metadata
    try {
      const metaRaw = await readTextFile(metaPath);
      remoteMeta = JSON.parse(metaRaw);
    } catch {
      // No remote meta yet (first sync or new folder)
    }

    // Try reading remote data payload
    if (remoteMeta) {
      try {
        const dataRaw = await readTextFile(dataPath);
        remotePayload = JSON.parse(dataRaw);
      } catch (e) {
        console.warn("Could not read remote sync payload:", e);
      }
    }

    let pulled = 0;
    let pushed = 0;

    // Reconcile if remote payload exists
    if (remotePayload && remotePayload.notes) {
      const stats = await reconcileRemotePayload(
        remotePayload,
        settings.deviceId
      );
      pulled = stats.pulled;
      pushed = stats.pushed;
    }

    // Collect consolidated dataset to push back to cloud folder
    const updatedPayload = await collectSyncPayload(
      settings.deviceId,
      settings.deviceName
    );

    // Save canonical sync data
    await writeTextFile(dataPath, JSON.stringify(updatedPayload, null, 2));

    // Save sync metadata
    const nowIso = new Date().toISOString();
    const newMeta: SyncMeta = {
      version: 1,
      lastModified: nowIso,
      deviceId: settings.deviceId,
      deviceName: settings.deviceName,
      noteCount: updatedPayload.notes.filter((n) => n.status === "active").length,
    };
    await writeTextFile(metaPath, JSON.stringify(newMeta, null, 2));

    // Background safety features (never block or fail sync)
    maintainHistoryArchive(folder, updatedPayload).catch((e) =>
      console.warn("Archive error:", e)
    );
    updateMarkdownMirror(folder, updatedPayload).catch((e) =>
      console.warn("Mirror error:", e)
    );

    // Update settings in storage
    const updatedSettings: SyncSettings = {
      ...settings,
      lastSyncAt: nowIso,
      lastSyncDevice: remoteMeta?.deviceName ?? settings.deviceName,
      lastSyncStatus: "ok",
    };
    saveSyncSettings(updatedSettings);

    const changes = pulled > 0 || pushed > 0;
    const msg =
      pulled > 0
        ? `Synced: ${pulled} updated from cloud`
        : pushed > 0
          ? `Synced: ${pushed} uploaded to cloud`
          : "All notes up to date";

    return {
      ok: true,
      pulled,
      pushed,
      changes,
      message: msg,
      lastSyncAt: nowIso,
    };
  } catch (e) {
    const errMsg = (e as Error).message ?? String(e);
    console.error("Sync error:", errMsg);
    const updatedSettings: SyncSettings = {
      ...settings,
      lastSyncStatus: `Error: ${errMsg}`,
    };
    saveSyncSettings(updatedSettings);
    return {
      ok: false,
      pulled: 0,
      pushed: 0,
      changes: false,
      message: "Sync failed",
      error: errMsg,
    };
  }
}
