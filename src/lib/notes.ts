import Database from "@tauri-apps/plugin-sql";

export type NoteStatus = "active" | "archived" | "trashed";

export interface Note {
  id: number;
  guid?: string;
  title: string;
  content: string;
  notebook_id: number | null;
  favorite: number; // 0 | 1
  status: NoteStatus;
  reminder_at: string | null; // ISO 8601 UTC, or null
  created_at: string;
  updated_at: string;
}

export interface NoteFilter {
  favorite?: boolean;
  notebookId?: number | null;
  notebookIds?: number[];
  tagId?: number;
  status?: NoteStatus;
  search?: string;
  hasReminder?: boolean;
}

export type NoteSort = "updated" | "created" | "title";

// Per-view note totals for sidebar count badges.
export interface ViewCounts {
  all: number;
  favorites: number;
  reminders: number;
  archive: number;
  trash: number;
}

// Escape LIKE metacharacters so user input matches literally (used with ESCAPE '\').
function escapeLike(term: string): string {
  return term.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

let dbPromise: Promise<Database> | null = null;

// Single shared connection to the local SQLite file (migrations run on load).
// Exported so other data modules (notebooks) reuse the same connection.
export function getDb(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await Database.load("sqlite:uninotes.db");
      try {
        await db.execute("ALTER TABLE notes ADD COLUMN guid TEXT");
      } catch {
        // column already exists
      }
      try {
        await db.execute("ALTER TABLE notebooks ADD COLUMN guid TEXT");
      } catch {
        // column already exists
      }
      try {
        const unguidedNotes = await db.select<{ id: number }[]>(
          "SELECT id FROM notes WHERE guid IS NULL OR guid = ''"
        );
        for (const n of unguidedNotes) {
          await db.execute("UPDATE notes SET guid = $1 WHERE id = $2", [
            crypto.randomUUID(),
            n.id,
          ]);
        }
        const unguidedNotebooks = await db.select<{ id: number }[]>(
          "SELECT id FROM notebooks WHERE guid IS NULL OR guid = ''"
        );
        for (const nb of unguidedNotebooks) {
          await db.execute("UPDATE notebooks SET guid = $1 WHERE id = $2", [
            crypto.randomUUID(),
            nb.id,
          ]);
        }
      } catch (e) {
        console.warn("GUID initialization warning:", e);
      }
      return db;
    })();
  }
  return dbPromise;
}

export const NOTE_COLS =
  "id, COALESCE(guid, '') AS guid, title, content, notebook_id, favorite, status, reminder_at, created_at, updated_at";

export async function listNotes(
  filter: NoteFilter = {},
  sort: NoteSort = "updated"
): Promise<Note[]> {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  if (filter.favorite) {
    where.push("favorite = 1");
  }
  if (filter.notebookId !== undefined) {
    if (filter.notebookId === null) {
      where.push("notebook_id IS NULL");
    } else {
      params.push(filter.notebookId);
      where.push(`notebook_id = $${params.length}`);
    }
  }
  if (filter.notebookIds && filter.notebookIds.length > 0) {
    const placeholders = filter.notebookIds
      .map((id) => {
        params.push(id);
        return `$${params.length}`;
      })
      .join(", ");
    where.push(`notebook_id IN (${placeholders})`);
  }
  if (filter.tagId !== undefined) {
    params.push(filter.tagId);
    where.push(
      `id IN (SELECT note_id FROM note_tags WHERE tag_id = $${params.length})`
    );
  }
  if (filter.status !== undefined) {
    params.push(filter.status);
    where.push(`status = $${params.length}`);
  }
  if (filter.search !== undefined && filter.search.trim() !== "") {
    params.push(`%${escapeLike(filter.search.trim())}%`);
    const n = params.length;
    where.push(
      `(title LIKE $${n} ESCAPE '\\' OR content LIKE $${n} ESCAPE '\\')`
    );
  }
  if (filter.hasReminder) {
    where.push("reminder_at IS NOT NULL");
  }
  const clause = where.length ? ` WHERE ${where.join(" AND ")}` : "";
  // Reminders view always sorts by soonest due; others honor the requested sort.
  const order = filter.hasReminder
    ? "ORDER BY reminder_at ASC"
    : sort === "created"
      ? "ORDER BY created_at DESC"
      : sort === "title"
        ? "ORDER BY title COLLATE NOCASE ASC"
        : "ORDER BY updated_at DESC";
  return db.select<Note[]>(
    `SELECT ${NOTE_COLS} FROM notes${clause} ${order}`,
    params
  );
}

// One-pass per-view totals for the sidebar badges.
export async function getViewCounts(): Promise<ViewCounts> {
  const db = await getDb();
  const rows = await db.select<
    { all_n: number; fav_n: number; rem_n: number; arc_n: number; tra_n: number }[]
  >(
    `SELECT
       SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS all_n,
       SUM(CASE WHEN status = 'active' AND favorite = 1 THEN 1 ELSE 0 END) AS fav_n,
       SUM(CASE WHEN status = 'active' AND reminder_at IS NOT NULL THEN 1 ELSE 0 END) AS rem_n,
       SUM(CASE WHEN status = 'archived' THEN 1 ELSE 0 END) AS arc_n,
       SUM(CASE WHEN status = 'trashed' THEN 1 ELSE 0 END) AS tra_n
     FROM notes`
  );
  const r = rows[0];
  return {
    all: r?.all_n ?? 0,
    favorites: r?.fav_n ?? 0,
    reminders: r?.rem_n ?? 0,
    archive: r?.arc_n ?? 0,
    trash: r?.tra_n ?? 0,
  };
}

export async function getNote(id: number): Promise<Note | null> {
  const db = await getDb();
  const rows = await db.select<Note[]>(
    `SELECT ${NOTE_COLS} FROM notes WHERE id = $1`,
    [id]
  );
  return rows.length > 0 ? rows[0] : null;
}

export async function createNote(
  title = "Untitled",
  content = "",
  guid?: string
): Promise<number> {
  const db = await getDb();
  // Timestamp comes from JS — reliable ISO string across platforms.
  const now = new Date().toISOString();
  const actualGuid = guid || crypto.randomUUID();
  const res = await db.execute(
    "INSERT INTO notes (guid, title, content, created_at, updated_at) VALUES ($1, $2, $3, $4, $5)",
    [actualGuid, title, content, now, now]
  );
  return res.lastInsertId ?? 0;
}

export async function updateNote(
  id: number,
  title: string,
  content: string
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    "UPDATE notes SET title = $1, content = $2, updated_at = $3 WHERE id = $4",
    [title, content, now, id]
  );
}

export async function setFavorite(id: number, fav: boolean): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    "UPDATE notes SET favorite = $1, updated_at = $2 WHERE id = $3",
    [fav ? 1 : 0, now, id]
  );
}

export async function setNoteNotebook(
  id: number,
  notebookId: number | null
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    "UPDATE notes SET notebook_id = $1, updated_at = $2 WHERE id = $3",
    [notebookId, now, id]
  );
}

// Move a note between lifecycle states (active/archived/trashed).
export async function setNoteStatus(
  id: number,
  status: NoteStatus
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    "UPDATE notes SET status = $1, updated_at = $2 WHERE id = $3",
    [status, now, id]
  );
}

// Set or clear a note's reminder due date (ISO 8601 UTC, or null to clear).
export async function setReminder(
  id: number,
  iso: string | null
): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.execute(
    "UPDATE notes SET reminder_at = $1, updated_at = $2 WHERE id = $3",
    [iso, now, id]
  );
}

// Permanently remove a note and its tag associations. Irreversible.
export async function deleteNotePermanently(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM note_tags WHERE note_id = $1", [id]);
  await db.execute("DELETE FROM notes WHERE id = $1", [id]);
}
