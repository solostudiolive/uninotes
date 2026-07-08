import { getDb } from "./notes";

export interface Template {
  id: number;
  name: string;
  content: string;
  created_at: string;
}

export async function listTemplates(): Promise<Template[]> {
  const db = await getDb();
  return db.select<Template[]>(
    "SELECT id, name, content, created_at FROM templates ORDER BY name COLLATE NOCASE ASC"
  );
}

export async function createTemplate(
  name: string,
  content: string
): Promise<number> {
  const db = await getDb();
  const now = new Date().toISOString();
  const res = await db.execute(
    "INSERT INTO templates (name, content, created_at) VALUES ($1, $2, $3)",
    [name, content, now]
  );
  return res.lastInsertId ?? 0;
}

export async function deleteTemplate(id: number): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM templates WHERE id = $1", [id]);
}

// Resolve template variables at note-creation time. Unknown {{...}} left as-is.
export function applyTemplateVars(content: string): string {
  const now = new Date();
  const map: Record<string, string> = {
    date: now.toLocaleDateString(),
    time: now.toLocaleTimeString(),
    datetime: now.toLocaleString(),
  };
  return content.replace(/\{\{\s*(date|time|datetime)\s*\}\}/g, (_, key) =>
    map[key as keyof typeof map]
  );
}
