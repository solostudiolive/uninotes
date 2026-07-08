import type { RefObject } from "react";
import type { Note } from "../lib/notes";
import {
  IconSearch,
  IconStar,
  IconPlus,
  IconClose,
  IconClock,
  IconUpload,
  IconDownload,
} from "./icons";

interface Props {
  notes: Note[];
  selectedId: number | null;
  search: string;
  searchRef?: RefObject<HTMLInputElement | null>;
  onSearch: (q: string) => void;
  onSelect: (id: number) => void;
  onNew: () => void;
  onToggleFavorite: (id: number) => void;
  onImport: () => void;
  onExportAll: () => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NoteList({
  notes,
  selectedId,
  search,
  searchRef,
  onSearch,
  onSelect,
  onNew,
  onToggleFavorite,
  onImport,
  onExportAll,
}: Props) {
  return (
    <div className="notelist">
      <div className="notelist-header">
        <span className="notelist-header-title">
          NOTES <span className="notelist-count">{notes.length}</span>
        </span>
        <div className="notelist-header-actions">
          <button
            className="notelist-hbtn"
            onClick={onImport}
            title="Import markdown files (.md)"
          >
            <IconUpload size={15} />
          </button>
          <button
            className="notelist-hbtn"
            onClick={onExportAll}
            title="Export all listed notes to a folder"
          >
            <IconDownload size={15} />
          </button>
          <button className="new-note-btn" onClick={onNew} title="New note">
            <IconPlus size={16} />
          </button>
        </div>
      </div>
      <div className="notelist-search">
        <span className="notelist-search-icon">
          <IconSearch size={14} />
        </span>
        <input
          ref={searchRef}
          className="notelist-search-input"
          type="text"
          value={search}
          placeholder="Search notes…"
          onChange={(e) => onSearch(e.target.value)}
        />
        {search !== "" && (
          <button
            className="notelist-search-clear"
            title="Clear search"
            onClick={() => onSearch("")}
          >
            <IconClose size={13} />
          </button>
        )}
      </div>
      {notes.length === 0 ? (
        <div className="notelist-empty">
          {search !== "" ? "No matching notes" : "No notes yet"}
        </div>
      ) : (
        <ul className="notelist-items">
          {notes.map((note) => (
            <li
              key={note.id}
              className={
                "notelist-item" + (note.id === selectedId ? " active" : "")
              }
              onClick={() => onSelect(note.id)}
            >
              <div className="notelist-row">
                <div className="notelist-title">{note.title || "Untitled"}</div>
                <button
                  className={
                    "star-btn" + (note.favorite ? " on" : "")
                  }
                  title={note.favorite ? "Unfavorite" : "Favorite"}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(note.id);
                  }}
                >
                  <IconStar size={15} filled={!!note.favorite} />
                </button>
              </div>
              <div className="notelist-meta">
                <span>{formatDate(note.updated_at)}</span>
              </div>
              {note.reminder_at && (
                <div
                  className={
                    "notelist-reminder" +
                    (new Date(note.reminder_at) < new Date() ? " overdue" : "")
                  }
                >
                  <IconClock size={12} /> {formatDate(note.reminder_at)}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
