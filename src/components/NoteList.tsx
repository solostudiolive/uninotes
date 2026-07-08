import type { RefObject } from "react";
import type { Note, NoteSort } from "../lib/notes";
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
  sort: NoteSort;
  searchRef?: RefObject<HTMLInputElement | null>;
  onSearch: (q: string) => void;
  onSort: (s: NoteSort) => void;
  onSelect: (id: number) => void;
  onNew: () => void;
  onToggleFavorite: (id: number) => void;
  onImport: () => void;
  onExportAll: () => void;
}

// Absolute date for tooltips + reminder chips.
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

// Compact relative time for list rows: "just now", "5m ago", "3h ago", "2d ago", "Jul 5".
function relativeTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const s = Math.max(0, (Date.now() - d.getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Light markdown strip for the preview snippet — not a parser, just de-noising.
function previewText(content: string): string {
  return content
    .replace(/```[\s\S]*?```/g, " ") // fenced code blocks
    .replace(/<[^>]+>/g, " ") // html tags (complex tables)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ") // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // links → text
    .replace(/^[#>\-*+\s|]+/gm, "") // heading/quote/list/table markers
    .replace(/[*_`~]/g, "") // inline marks
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 160);
}

export default function NoteList({
  notes,
  selectedId,
  search,
  sort,
  searchRef,
  onSearch,
  onSort,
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
          <select
            className="notelist-sort"
            title="Sort notes"
            value={sort}
            onChange={(e) => onSort(e.target.value as NoteSort)}
          >
            <option value="updated">Updated</option>
            <option value="created">Created</option>
            <option value="title">Title</option>
          </select>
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
          {notes.map((note) => {
            const snippet = previewText(note.content);
            return (
              <li
                key={note.id}
                className={
                  "notelist-item" + (note.id === selectedId ? " active" : "")
                }
                onClick={() => onSelect(note.id)}
              >
                <div className="notelist-row">
                  <div className="notelist-title">
                    {note.title || "Untitled"}
                  </div>
                  <span
                    className="notelist-time"
                    title={formatDate(note.updated_at)}
                  >
                    {relativeTime(note.updated_at)}
                  </span>
                  <button
                    className={"star-btn" + (note.favorite ? " on" : "")}
                    title={note.favorite ? "Unfavorite" : "Favorite"}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(note.id);
                    }}
                  >
                    <IconStar size={15} filled={!!note.favorite} />
                  </button>
                </div>
                {snippet && <div className="notelist-snippet">{snippet}</div>}
                {note.reminder_at && (
                  <div
                    className={
                      "notelist-reminder" +
                      (new Date(note.reminder_at) < new Date()
                        ? " overdue"
                        : "")
                    }
                  >
                    <IconClock size={12} /> {formatDate(note.reminder_at)}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
