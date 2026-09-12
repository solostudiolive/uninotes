import { getDb } from "./notes";

export interface Notebook {
  id: number;
  guid?: string;
  name: string;
  parent_id: number | null;
  created_at: string;
}

// A notebook plus its nested children, for tree rendering.
export interface NotebookNode extends Notebook {
  children: NotebookNode[];
}

export async function listNotebooks(): Promise<Notebook[]> {
  const db = await getDb();
  return db.select<Notebook[]>(
    "SELECT id, COALESCE(guid, '') AS guid, name, parent_id, created_at FROM notebooks ORDER BY name COLLATE NOCASE ASC"
  );
}

// Build a parent→children tree from the flat notebook list.
export function buildNotebookTree(flat: Notebook[]): NotebookNode[] {
  const byId = new Map<number, NotebookNode>();
  flat.forEach((nb) => byId.set(nb.id, { ...nb, children: [] }));
  const roots: NotebookNode[] = [];
  byId.forEach((node) => {
    if (node.parent_id != null && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

// A notebook id plus every descendant id (for "show all notes under this notebook").
export function collectNotebookIds(rootId: number, flat: Notebook[]): number[] {
  const childrenOf = new Map<number, number[]>();
  flat.forEach((nb) => {
    if (nb.parent_id != null) {
      const arr = childrenOf.get(nb.parent_id) ?? [];
      arr.push(nb.id);
      childrenOf.set(nb.parent_id, arr);
    }
  });
  const ids: number[] = [];
  const stack = [rootId];
  while (stack.length) {
    const id = stack.pop()!;
    ids.push(id);
    for (const c of childrenOf.get(id) ?? []) stack.push(c);
  }
  return ids;
}

// Active-note count per notebook id (own notes only; descendant aggregation is UI-side).
export async function notebookNoteCounts(): Promise<Map<number, number>> {
  const db = await getDb();
  const rows = await db.select<{ notebook_id: number; n: number }[]>(
    `SELECT notebook_id, COUNT(*) AS n FROM notes
      WHERE status = 'active' AND notebook_id IS NOT NULL
      GROUP BY notebook_id`
  );
  return new Map(rows.map((r) => [r.notebook_id, r.n]));
}

export async function createNotebook(
  name: string,
  parentId: number | null = null,
  guid?: string
): Promise<number> {
  const db = await getDb();
  const now = new Date().toISOString();
  const actualGuid = guid || crypto.randomUUID();
  const res = await db.execute(
    "INSERT INTO notebooks (guid, name, parent_id, created_at) VALUES ($1, $2, $3, $4)",
    [actualGuid, name, parentId, now]
  );
  return res.lastInsertId ?? 0;
}

export async function renameNotebook(id: number, name: string): Promise<void> {
  const db = await getDb();
  await db.execute("UPDATE notebooks SET name = $1 WHERE id = $2", [name, id]);
}

export async function deleteNotebook(id: number): Promise<void> {
  const db = await getDb();
  // Unfile member notes rather than deleting them.
  await db.execute("UPDATE notes SET notebook_id = NULL WHERE notebook_id = $1", [
    id,
  ]);
  // Promote any child notebooks to top level so they aren't orphaned.
  await db.execute(
    "UPDATE notebooks SET parent_id = NULL WHERE parent_id = $1",
    [id]
  );
  await db.execute("DELETE FROM notebooks WHERE id = $1", [id]);
}
