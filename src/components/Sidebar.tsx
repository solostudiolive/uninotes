import { useState } from "react";
import type { ReactNode } from "react";
import type { Notebook, NotebookNode } from "../lib/notebooks";
import { buildNotebookTree } from "../lib/notebooks";
import type { Tag } from "../lib/tags";
import type { Template } from "../lib/templates";
import {
  IconNotes,
  IconStar,
  IconFolder,
  IconFolderOpen,
  IconChevron,
  IconTag,
  IconTemplate,
  IconClock,
  IconArchive,
  IconTrash,
  IconPlus,
  IconClose,
} from "./icons";

export type View =
  | { type: "all" }
  | { type: "favorites" }
  | { type: "notebook"; id: number }
  | { type: "tag"; id: number }
  | { type: "reminders" }
  | { type: "archive" }
  | { type: "trash" };

interface Props {
  view: View;
  notebooks: Notebook[];
  tags: Tag[];
  templates: Template[];
  onSelectView: (view: View) => void;
  onCreateNotebook: (name: string, parentId?: number | null) => void;
  onUseTemplate: (id: number) => void;
  onDeleteTemplate: (id: number) => void;
}

export default function Sidebar({
  view,
  notebooks,
  tags,
  templates,
  onSelectView,
  onCreateNotebook,
  onUseTemplate,
  onDeleteTemplate,
}: Props) {
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());

  const createNotebook = (parentId: number | null = null) => {
    const name = window.prompt(
      parentId ? "Sub-notebook name" : "Notebook name"
    );
    if (name && name.trim()) onCreateNotebook(name.trim(), parentId);
  };

  const toggleCollapse = (id: number) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Render a notebook and its nested children, indented by depth.
  const renderNotebook = (nb: NotebookNode, depth: number): ReactNode => {
    const hasKids = nb.children.length > 0;
    const open = hasKids && !collapsed.has(nb.id);
    return (
      <li key={nb.id}>
        <div
          className={
            "sidebar-item notebook-item" +
            (view.type === "notebook" && view.id === nb.id ? " active" : "")
          }
          style={{ paddingLeft: 8 + depth * 14 }}
          onClick={() => onSelectView({ type: "notebook", id: nb.id })}
        >
          <button
            className={"notebook-caret" + (open ? " open" : "")}
            style={{ visibility: hasKids ? "visible" : "hidden" }}
            title={open ? "Collapse" : "Expand"}
            onClick={(e) => {
              e.stopPropagation();
              toggleCollapse(nb.id);
            }}
          >
            <IconChevron size={12} />
          </button>
          <span className="sidebar-icon">
            {open ? <IconFolderOpen size={16} /> : <IconFolder size={16} />}
          </span>
          <span className="notebook-name">{nb.name}</span>
          <button
            className="notebook-add"
            title="Add sub-notebook"
            onClick={(e) => {
              e.stopPropagation();
              createNotebook(nb.id);
            }}
          >
            <IconPlus size={13} />
          </button>
        </div>
        {open && (
          <ul className="sidebar-nav notebook-children">
            {nb.children.map((child) => renderNotebook(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  const notebookTree = buildNotebookTree(notebooks);

  const item = (
    active: boolean,
    onClick: () => void,
    icon: ReactNode,
    label: string
  ) => (
    <li
      className={"sidebar-item" + (active ? " active" : "")}
      onClick={onClick}
    >
      <span className="sidebar-icon">{icon}</span>
      {label}
    </li>
  );

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">UniNotes</div>
      <ul className="sidebar-nav">
        {item(
          view.type === "all",
          () => onSelectView({ type: "all" }),
          <IconNotes size={16} />,
          "Notes"
        )}
        {item(
          view.type === "favorites",
          () => onSelectView({ type: "favorites" }),
          <IconStar size={16} filled={view.type === "favorites"} />,
          "Favorites"
        )}
      </ul>

      <div className="sidebar-section">
        <span className="sidebar-section-title">Notebooks</span>
        <button
          className="sidebar-add"
          title="New notebook"
          onClick={() => createNotebook(null)}
        >
          <IconPlus size={15} />
        </button>
      </div>
      <ul className="sidebar-nav">
        {notebookTree.length === 0 ? (
          <li className="sidebar-empty">No notebooks</li>
        ) : (
          notebookTree.map((nb) => renderNotebook(nb, 0))
        )}
      </ul>

      <div className="sidebar-section">
        <span className="sidebar-section-title">Tags</span>
      </div>
      <ul className="sidebar-nav">
        {tags.length === 0 ? (
          <li className="sidebar-empty">No tags</li>
        ) : (
          tags.map((t) =>
            item(
              view.type === "tag" && view.id === t.id,
              () => onSelectView({ type: "tag", id: t.id }),
              <IconTag size={16} />,
              t.name
            )
          )
        )}
      </ul>

      <div className="sidebar-section">
        <span className="sidebar-section-title">Templates</span>
      </div>
      <ul className="sidebar-nav">
        {templates.length === 0 ? (
          <li className="sidebar-empty">No templates</li>
        ) : (
          templates.map((t) => (
            <li key={t.id} className="sidebar-item template-item">
              <span
                className="template-name"
                title="New note from template"
                onClick={() => onUseTemplate(t.id)}
              >
                <span className="sidebar-icon">
                  <IconTemplate size={16} />
                </span>
                {t.name}
              </span>
              <button
                className="template-delete"
                title="Delete template"
                onClick={() => onDeleteTemplate(t.id)}
              >
                <IconClose size={13} />
              </button>
            </li>
          ))
        )}
      </ul>

      <ul className="sidebar-nav sidebar-nav-bottom">
        {item(
          view.type === "reminders",
          () => onSelectView({ type: "reminders" }),
          <IconClock size={16} />,
          "Reminders"
        )}
        {item(
          view.type === "archive",
          () => onSelectView({ type: "archive" }),
          <IconArchive size={16} />,
          "Archive"
        )}
        {item(
          view.type === "trash",
          () => onSelectView({ type: "trash" }),
          <IconTrash size={16} />,
          "Trash"
        )}
      </ul>
    </nav>
  );
}
