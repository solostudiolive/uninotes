import { invoke } from "@tauri-apps/api/core";
import { save, open } from "@tauri-apps/plugin-dialog";
import type { Note } from "./notes";

// Text I/O goes through small Rust commands (std::fs) so we can read/write the
// absolute path the user picks in a native dialog, without fs-scope wrangling.
function writeTextFile(path: string, contents: string): Promise<void> {
  return invoke("write_text_file", { path, contents });
}

function readTextFile(path: string): Promise<string> {
  return invoke("read_text_file", { path });
}

const MD_FILTER = [
  { name: "Markdown", extensions: ["md", "markdown", "txt"] },
];

// Filesystem-safe base name derived from a note title.
export function safeFilename(title: string): string {
  const base = (title || "")
    .replace(/[\\/:*?"<>|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return base || "untitled";
}

// Strip directory + extension from an absolute path → note title.
function baseTitle(path: string): string {
  const name = path.split(/[\\/]/).pop() ?? path;
  return name.replace(/\.(md|markdown|txt)$/i, "") || "Untitled";
}

// Export one note to a user-chosen .md file. No-op if the dialog is cancelled.
export async function exportNote(note: Note): Promise<boolean> {
  const path = await save({
    defaultPath: `${safeFilename(note.title)}.md`,
    filters: MD_FILTER,
  });
  if (!path) return false;
  await writeTextFile(path, note.content);
  return true;
}

// Export every given note into a user-chosen folder, one .md per note.
// Filenames suffixed with the note id to guarantee uniqueness.
export async function exportNotesToFolder(notes: Note[]): Promise<number> {
  if (notes.length === 0) return 0;
  const dir = await open({ directory: true, multiple: false });
  if (!dir || typeof dir !== "string") return 0;
  let count = 0;
  for (const note of notes) {
    const file = `${dir}/${safeFilename(note.title)}-${note.id}.md`;
    try {
      await writeTextFile(file, note.content);
      count++;
    } catch (e) {
      console.error("Export failed for note", note.id, e);
    }
  }
  return count;
}

export interface ImportedNote {
  title: string;
  content: string;
}

// Let the user pick one or more markdown files; return their title + content.
// Files that fail to read are skipped (logged), not fatal to the batch.
export async function importMarkdownFiles(): Promise<ImportedNote[]> {
  const picked = await open({ multiple: true, filters: MD_FILTER });
  if (!picked) return [];
  const paths = Array.isArray(picked) ? picked : [picked];
  const out: ImportedNote[] = [];
  for (const path of paths) {
    try {
      const content = await readTextFile(path);
      out.push({ title: baseTitle(path), content });
    } catch (e) {
      console.error("Import failed for", path, e);
    }
  }
  return out;
}
