import { Suspense, lazy, useState } from "react";
import type { Editor as TiptapEditor } from "@tiptap/react";
import type { Note, NoteStatus } from "../lib/notes";
import type { Notebook } from "../lib/notebooks";
import type { Tag } from "../lib/tags";
// Lazy so the heavy TipTap/prosemirror bundle loads on demand, not in the entry chunk.
const Editor = lazy(() => import("./Editor"));
import EditorToolbar from "./EditorToolbar";
import TagEditor from "./TagEditor";
import {
  IconClock,
  IconClose,
  IconTemplate,
  IconDoc,
  IconArchive,
  IconTrash,
  IconDownload,
  IconExpand,
  IconCollapse,
} from "./icons";

interface Props {
  note: Note | null;
  notebooks: Notebook[];
  tags: Tag[];
  onChange: (title: string, content: string) => void;
  onAssignNotebook: (id: number, notebookId: number | null) => void;
  onAddTag: (noteId: number, name: string) => void;
  onRemoveTag: (noteId: number, tagId: number) => void;
  onSaveAsTemplate: (content: string) => void;
  onSetStatus: (id: number, status: NoteStatus) => void;
  onDeletePermanent: (id: number) => void;
  onSetReminder: (id: number, iso: string | null) => void;
  onExport: (note: Note) => void;
  zen: boolean;
  onToggleZen: () => void;
}

type Mode = "rich" | "markdown";

// Stored reminder is ISO/UTC; the datetime-local input works in local time.
function isoToLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  // Shift by the local offset so toISOString's slice yields local wall-clock.
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
}

function localInputToIso(value: string): string | null {
  if (!value) return null;
  const d = new Date(value); // interpreted as local time
  return isNaN(d.getTime()) ? null : d.toISOString();
}

export default function EditorPane({
  note,
  notebooks,
  tags,
  onChange,
  onAssignNotebook,
  onAddTag,
  onRemoveTag,
  onSaveAsTemplate,
  onSetStatus,
  onDeletePermanent,
  onSetReminder,
  onExport,
  zen,
  onToggleZen,
}: Props) {
  const [mode, setMode] = useState<Mode>("rich");
  const [editor, setEditor] = useState<TiptapEditor | null>(null);

  if (!note) {
    return (
      <div className="editor editor-empty">
        Select a note, or create one with +
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-header">
        <input
          className="editor-title"
          value={note.title}
          placeholder="Untitled"
          onChange={(e) => onChange(e.target.value, note.content)}
        />
      </div>

      <TagEditor
        tags={tags}
        onAdd={(name) => onAddTag(note.id, name)}
        onRemove={(tagId) => onRemoveTag(note.id, tagId)}
      />

      <div className="editor-bar">
        <select
          className="notebook-select"
          title="Notebook"
          value={note.notebook_id ?? ""}
          onChange={(e) =>
            onAssignNotebook(
              note.id,
              e.target.value === "" ? null : Number(e.target.value)
            )
          }
        >
          <option value="">Unfiled</option>
          {notebooks.map((nb) => (
            <option key={nb.id} value={nb.id}>
              {nb.name}
            </option>
          ))}
        </select>

        <span className="ab-sep" />

        <button
          type="button"
          className="hbtn"
          title="Save this note as a reusable template"
          onClick={() => onSaveAsTemplate(note.content)}
        >
          <IconTemplate size={15} />
        </button>
        <button
          type="button"
          className={"hbtn" + (mode === "markdown" ? " on" : "")}
          title="Toggle markdown source"
          onClick={() => setMode(mode === "rich" ? "markdown" : "rich")}
        >
          <IconDoc size={15} />
        </button>
        <button
          type="button"
          className="hbtn"
          title="Export note to markdown (.md)"
          onClick={() => onExport(note)}
        >
          <IconDownload size={15} />
        </button>
        <button
          type="button"
          className={"hbtn" + (zen ? " on" : "")}
          title={zen ? "Exit fullscreen (Esc)" : "Fullscreen editor"}
          onClick={onToggleZen}
        >
          {zen ? <IconCollapse size={15} /> : <IconExpand size={15} />}
        </button>

        <span className="ab-sep" />

        {note.status === "active" && (
          <>
            <button
              type="button"
              className="hbtn"
              title="Move to Archive"
              onClick={() => onSetStatus(note.id, "archived")}
            >
              <IconArchive size={15} />
            </button>
            <button
              type="button"
              className="hbtn"
              title="Move to Trash"
              onClick={() => onSetStatus(note.id, "trashed")}
            >
              <IconTrash size={15} />
            </button>
          </>
        )}
        {note.status === "archived" && (
          <>
            <button
              type="button"
              className="hbtn"
              title="Move back to active notes"
              onClick={() => onSetStatus(note.id, "active")}
            >
              <IconArchive size={15} />
            </button>
            <button
              type="button"
              className="hbtn"
              title="Move to Trash"
              onClick={() => onSetStatus(note.id, "trashed")}
            >
              <IconTrash size={15} />
            </button>
          </>
        )}
        {note.status === "trashed" && (
          <>
            <button
              type="button"
              className="hbtn"
              title="Restore to active notes"
              onClick={() => onSetStatus(note.id, "active")}
            >
              <IconArchive size={15} />
            </button>
            <button
              type="button"
              className="hbtn hbtn-danger"
              title="Permanently delete this note"
              onClick={() => onDeletePermanent(note.id)}
            >
              <IconTrash size={15} />
            </button>
          </>
        )}

        {mode === "rich" && editor && (
          <>
            <span className="ab-sep" />
            <EditorToolbar editor={editor} />
          </>
        )}

        <span className="ab-spacer" />

        <span
          className={
            "reminder-control" +
            (note.reminder_at && new Date(note.reminder_at) < new Date()
              ? " overdue"
              : "")
          }
          title="Reminder"
        >
          <span className="reminder-icon">
            <IconClock size={13} />
          </span>
          <input
            type="datetime-local"
            className="reminder-input"
            value={isoToLocalInput(note.reminder_at)}
            onChange={(e) =>
              onSetReminder(note.id, localInputToIso(e.target.value))
            }
          />
          {note.reminder_at && (
            <button
              type="button"
              className="reminder-clear"
              title="Clear reminder"
              onClick={() => onSetReminder(note.id, null)}
            >
              <IconClose size={12} />
            </button>
          )}
        </span>
      </div>

      {mode === "rich" ? (
        // key by id+mode: remount with latest markdown when returning from source view
        <Suspense fallback={<div className="editor-loading">Loading editor…</div>}>
          <Editor
            key={`${note.id}-rich`}
            value={note.content}
            onChange={(markdown) => onChange(note.title, markdown)}
            onEditor={setEditor}
          />
        </Suspense>
      ) : (
        <textarea
          className="editor-markdown"
          value={note.content}
          placeholder="# Markdown source…"
          onChange={(e) => onChange(note.title, e.target.value)}
        />
      )}
    </div>
  );
}
