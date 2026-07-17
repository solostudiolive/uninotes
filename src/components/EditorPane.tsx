import { Suspense, lazy, useState } from "react";
import type { Editor as TiptapEditor } from "@tiptap/react";
import type { Note, NoteStatus } from "../lib/notes";
import type { Notebook } from "../lib/notebooks";
import type { Tag } from "../lib/tags";
// Lazy so the heavy TipTap/prosemirror bundle loads on demand, not in the entry chunk.
const Editor = lazy(() => import("./Editor"));
import EditorToolbar from "./EditorToolbar";
import ReminderPicker from "./ReminderPicker";
import TagEditor from "./TagEditor";
import {
  IconTemplate,
  IconDoc,
  IconArchive,
  IconTrash,
  IconDownload,
  IconExpand,
  IconCollapse,
  IconOutline,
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
  outlineOpen: boolean;
  onToggleOutline: () => void;
  onModeChange?: (mode: "rich" | "markdown") => void;
  onCursor?: (line: number, col: number) => void;
}

type Mode = "rich" | "markdown";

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
  outlineOpen,
  onToggleOutline,
  onModeChange,
  onCursor,
}: Props) {
  const [mode, setMode] = useState<Mode>("rich");
  const [editor, setEditor] = useState<TiptapEditor | null>(null);

  const switchMode = (m: Mode) => {
    setMode(m);
    onModeChange?.(m);
  };

  // Ln/Col for the status bar, derived from the source textarea caret.
  const reportCursor = (el: HTMLTextAreaElement) => {
    const upto = el.value.slice(0, el.selectionStart);
    const lines = upto.split("\n");
    onCursor?.(lines.length, lines[lines.length - 1].length + 1);
  };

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

        {mode === "rich" && editor && (
          <>
            <span className="ab-sep" />
            <EditorToolbar editor={editor} />
          </>
        )}

        <span className="ab-spacer" />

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
          onClick={() => switchMode(mode === "rich" ? "markdown" : "rich")}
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
          className={"hbtn" + (outlineOpen ? " on" : "")}
          title={outlineOpen ? "Hide outline" : "Show heading outline"}
          onClick={onToggleOutline}
        >
          <IconOutline size={15} />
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

        <span className="ab-sep" />

        <ReminderPicker
          value={note.reminder_at}
          overdue={
            !!note.reminder_at && new Date(note.reminder_at) < new Date()
          }
          onChange={(iso) => onSetReminder(note.id, iso)}
        />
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
          onChange={(e) => {
            onChange(note.title, e.target.value);
            reportCursor(e.currentTarget);
          }}
          onSelect={(e) => reportCursor(e.currentTarget)}
        />
      )}
    </div>
  );
}
