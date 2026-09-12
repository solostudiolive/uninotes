import { invoke } from "@tauri-apps/api/core";
import { save, open } from "@tauri-apps/plugin-dialog";
import { getDb } from "./notes";

// Full-workspace backup: every table serialized to one versioned JSON archive.
// File IO mirrors markdownio.ts (dialog-picked paths + custom Rust fs commands).

interface BackupNote {
  id: number;
  guid?: string;
  title: string;
  content: string;
  notebook_id: number | null;
  favorite: number;
  status: string;
  reminder_at: string | null;
  created_at: string;
  updated_at: string;
}

interface BackupNotebook {
  id: number;
  guid?: string;
  name: string;
  parent_id: number | null;
  created_at: string;
}

interface BackupTag {
  id: number;
  name: string;
}

interface BackupNoteTag {
  note_id: number;
  tag_id: number;
}

interface BackupTemplate {
  id: number;
  name: string;
  content: string;
  created_at: string;
}

export interface BackupData {
  version: 1;
  created_at: string;
  notes: BackupNote[];
  notebooks: BackupNotebook[];
  tags: BackupTag[];
  note_tags: BackupNoteTag[];
  templates: BackupTemplate[];
}

export type RestoreMode = "merge" | "replace";

const JSON_FILTER = [{ name: "UniNotes backup", extensions: ["json"] }];

function writeTextFile(path: string, contents: string): Promise<void> {
  return invoke("write_text_file", { path, contents });
}

function readTextFile(path: string): Promise<string> {
  return invoke("read_text_file", { path });
}

export async function collectBackup(): Promise<BackupData> {
  const db = await getDb();
  const [notes, notebooks, tags, note_tags, templates] = await Promise.all([
    db.select<BackupNote[]>(
      "SELECT id, COALESCE(guid, '') AS guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at FROM notes"
    ),
    db.select<BackupNotebook[]>(
      "SELECT id, COALESCE(guid, '') AS guid, name, parent_id, created_at FROM notebooks"
    ),
    db.select<BackupTag[]>("SELECT id, name FROM tags"),
    db.select<BackupNoteTag[]>("SELECT note_id, tag_id FROM note_tags"),
    db.select<BackupTemplate[]>(
      "SELECT id, name, content, created_at FROM templates"
    ),
  ]);
  return {
    version: 1,
    created_at: new Date().toISOString(),
    notes,
    notebooks,
    tags,
    note_tags,
    templates,
  };
}

// Export everything to a user-chosen .json file. Returns false on dialog cancel.
export async function exportBackup(): Promise<boolean> {
  const data = await collectBackup();
  const stamp = new Date().toISOString().slice(0, 10);
  const path = await save({
    defaultPath: `uninotes-backup-${stamp}.json`,
    filters: JSON_FILTER,
  });
  if (!path) return false;
  await writeTextFile(path, JSON.stringify(data, null, 2));
  return true;
}

// Pick + parse + validate a backup file. Throws a descriptive Error on bad input.
// Returns null on dialog cancel.
export async function readBackupFile(): Promise<BackupData | null> {
  const picked = await open({ multiple: false, filters: JSON_FILTER });
  if (!picked || typeof picked !== "string") return null;
  const raw = await readTextFile(picked);
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error("Not a valid JSON file.");
  }
  const d = data as Partial<BackupData>;
  if (d?.version !== 1) {
    throw new Error("Unsupported or missing backup version (expected 1).");
  }
  for (const key of ["notes", "notebooks", "tags", "note_tags", "templates"] as const) {
    if (!Array.isArray(d[key])) {
      throw new Error(`Malformed backup: missing "${key}" array.`);
    }
  }
  return d as BackupData;
}

// Order notebooks parents-first so parent_id remapping always finds the new id.
function topoNotebooks(list: BackupNotebook[]): BackupNotebook[] {
  const ids = new Set(list.map((n) => n.id));
  const placed = new Set<number>();
  const out: BackupNotebook[] = [];
  let remaining = list.slice();
  while (remaining.length) {
    const next = remaining.filter(
      (n) =>
        n.parent_id == null ||
        !ids.has(n.parent_id) || // orphan parent → treat as root
        placed.has(n.parent_id)
    );
    if (next.length === 0) {
      // Cycle (shouldn't happen) — dump the rest as roots rather than loop forever.
      out.push(...remaining.map((n) => ({ ...n, parent_id: null })));
      break;
    }
    next.forEach((n) => placed.add(n.id));
    out.push(...next);
    remaining = remaining.filter((n) => !placed.has(n.id));
  }
  return out;
}

// Restore a validated archive. "replace" wipes everything first and preserves ids;
// "merge" inserts alongside existing data, remapping every id.
export async function restoreBackup(
  data: BackupData,
  mode: RestoreMode
): Promise<void> {
  const db = await getDb();

  if (mode === "replace") {
    await db.execute("DELETE FROM note_tags");
    await db.execute("DELETE FROM notes");
    await db.execute("DELETE FROM notebooks");
    await db.execute("DELETE FROM tags");
    await db.execute("DELETE FROM templates");
    for (const nb of data.notebooks) {
      await db.execute(
        "INSERT INTO notebooks (id, guid, name, parent_id, created_at) VALUES ($1, $2, $3, $4, $5)",
        [nb.id, nb.guid || crypto.randomUUID(), nb.name, nb.parent_id, nb.created_at]
      );
    }
    for (const t of data.tags) {
      await db.execute("INSERT INTO tags (id, name) VALUES ($1, $2)", [
        t.id,
        t.name,
      ]);
    }
    for (const n of data.notes) {
      await db.execute(
        `INSERT INTO notes (id, guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          n.id, n.guid || crypto.randomUUID(), n.title, n.content, n.notebook_id, n.favorite,
          n.status, n.reminder_at, n.created_at, n.updated_at,
        ]
      );
    }
    for (const nt of data.note_tags) {
      await db.execute(
        "INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1, $2)",
        [nt.note_id, nt.tag_id]
      );
    }
    for (const tp of data.templates) {
      await db.execute(
        "INSERT INTO templates (id, name, content, created_at) VALUES ($1, $2, $3, $4)",
        [tp.id, tp.name, tp.content, tp.created_at]
      );
    }
    return;
  }

  // merge: fresh ids everywhere, links remapped.
  const nbMap = new Map<number, number>(); // old notebook id → new
  for (const nb of topoNotebooks(data.notebooks)) {
    const parent =
      nb.parent_id != null ? nbMap.get(nb.parent_id) ?? null : null;
    const res = await db.execute(
      "INSERT INTO notebooks (name, parent_id, created_at) VALUES ($1, $2, $3)",
      [nb.name, parent, nb.created_at]
    );
    nbMap.set(nb.id, res.lastInsertId ?? 0);
  }

  const tagMap = new Map<number, number>(); // old tag id → existing-or-new
  for (const t of data.tags) {
    await db.execute("INSERT OR IGNORE INTO tags (name) VALUES ($1)", [t.name]);
    const rows = await db.select<{ id: number }[]>(
      "SELECT id FROM tags WHERE name = $1 COLLATE NOCASE",
      [t.name]
    );
    if (rows.length > 0) tagMap.set(t.id, rows[0].id);
  }

  const noteMap = new Map<number, number>(); // old note id → new
  for (const n of data.notes) {
    const nbId =
      n.notebook_id != null ? nbMap.get(n.notebook_id) ?? null : null;
    const res = await db.execute(
      `INSERT INTO notes (title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        n.title, n.content, nbId, n.favorite,
        n.status, n.reminder_at, n.created_at, n.updated_at,
      ]
    );
    noteMap.set(n.id, res.lastInsertId ?? 0);
  }

  for (const nt of data.note_tags) {
    const noteId = noteMap.get(nt.note_id);
    const tagId = tagMap.get(nt.tag_id);
    if (noteId && tagId) {
      await db.execute(
        "INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1, $2)",
        [noteId, tagId]
      );
    }
  }

  for (const tp of data.templates) {
    await db.execute(
      "INSERT INTO templates (name, content, created_at) VALUES ($1, $2, $3)",
      [tp.name, tp.content, tp.created_at]
    );
  }
}
