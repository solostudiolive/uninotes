import { getDb } from "./notes";

export interface Tag {
  id: number;
  name: string;
}

export async function listTags(): Promise<Tag[]> {
  const db = await getDb();
  return db.select<Tag[]>(
    "SELECT id, name FROM tags ORDER BY name COLLATE NOCASE ASC"
  );
}

// Active-note count per tag id, for sidebar badges.
export async function tagNoteCounts(): Promise<Map<number, number>> {
  const db = await getDb();
  const rows = await db.select<{ tag_id: number; n: number }[]>(
    `SELECT nt.tag_id, COUNT(*) AS n FROM note_tags nt
       JOIN notes ON notes.id = nt.note_id
      WHERE notes.status = 'active'
      GROUP BY nt.tag_id`
  );
  return new Map(rows.map((r) => [r.tag_id, r.n]));
}

export async function tagsForNote(noteId: number): Promise<Tag[]> {
  const db = await getDb();
  return db.select<Tag[]>(
    `SELECT t.id, t.name FROM tags t
       JOIN note_tags nt ON nt.tag_id = t.id
      WHERE nt.note_id = $1
      ORDER BY t.name COLLATE NOCASE ASC`,
    [noteId]
  );
}

async function getOrCreateTag(name: string): Promise<number> {
  const db = await getDb();
  // UNIQUE COLLATE NOCASE dedupes case-insensitively.
  await db.execute("INSERT OR IGNORE INTO tags (name) VALUES ($1)", [name]);
  const rows = await db.select<{ id: number }[]>(
    "SELECT id FROM tags WHERE name = $1 COLLATE NOCASE",
    [name]
  );
  return rows[0].id;
}

export async function addTagToNote(
  noteId: number,
  name: string
): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) return;
  const db = await getDb();
  const tagId = await getOrCreateTag(trimmed);
  await db.execute(
    "INSERT OR IGNORE INTO note_tags (note_id, tag_id) VALUES ($1, $2)",
    [noteId, tagId]
  );
}

// Rename a tag. If another tag already uses the target name (case-insensitive),
// merge into it: repoint note_tags, dedup, then drop the old tag.
export async function renameTag(id: number, name: string): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) return;
  const db = await getDb();
  const existing = await db.select<{ id: number }[]>(
    "SELECT id FROM tags WHERE name = $1 COLLATE NOCASE AND id <> $2",
    [trimmed, id]
  );
  if (existing.length) {
    const targetId = existing[0].id;
    // Move links to the surviving tag, ignoring rows that would duplicate.
    await db.execute(
      "UPDATE OR IGNORE note_tags SET tag_id = $1 WHERE tag_id = $2",
      [targetId, id]
    );
    await db.execute("DELETE FROM note_tags WHERE tag_id = $1", [id]);
    await db.execute("DELETE FROM tags WHERE id = $1", [id]);
  } else {
    await db.execute("UPDATE tags SET name = $1 WHERE id = $2", [trimmed, id]);
  }
}

// Delete a tag outright and unlink it from every note.
export async function deleteTag(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM note_tags WHERE tag_id = $1", [id]);
  await db.execute("DELETE FROM tags WHERE id = $1", [id]);
}

export async function removeTagFromNote(
  noteId: number,
  tagId: number
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "DELETE FROM note_tags WHERE note_id = $1 AND tag_id = $2",
    [noteId, tagId]
  );
  // Clean up the tag if no note references it anymore, keeping the sidebar tidy.
  await db.execute(
    "DELETE FROM tags WHERE id = $1 AND NOT EXISTS (SELECT 1 FROM note_tags WHERE tag_id = $1)",
    [tagId]
  );
}
