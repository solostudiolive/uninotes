import { useState } from "react";
import type { ReactNode } from "react";
import type { Notebook, NotebookNode } from "../lib/notebooks";
import { buildNotebookTree } from "../lib/notebooks";
import type { Tag } from "../lib/tags";
import type { Template } from "../lib/templates";
import type { ViewCounts } from "../lib/notes";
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
  counts: ViewCounts;
  notebookCounts: Map<number, number>;
  tagCounts: Map<number, number>;
  onSelectView: (view: View) => void;
  onCreateNotebook: (name: string, parentId?: number | null) => void;
  onUseTemplate: (id: number) => void;
  onDeleteTemplate: (id: number) => void;
}

type SectionKey = "workspace" | "notebooks" | "tags";

// Small right-aligned count badge; hidden when zero to reduce noise.
function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="sidebar-badge">{n}</span>;
}

export default function Sidebar({
  view,
  notebooks,
  tags,
  templates,
  counts,
  notebookCounts,
  tagCounts,
  onSelectView,
  onCreateNotebook,
  onUseTemplate,
  onDeleteTemplate,
}: Props) {
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  // Session-only collapsed state per sidebar section.
  const [closedSections, setClosedSections] = useState<Set<SectionKey>>(
    new Set()
  );

  const sectionOpen = (key: SectionKey) => !closedSections.has(key);
  const toggleSection = (key: SectionKey) => {
    setClosedSections((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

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

  // Notebook badge counts include every descendant's notes.
  const subtreeCount = (nb: NotebookNode): number => {
    let n = notebookCounts.get(nb.id) ?? 0;
    for (const child of nb.children) n += subtreeCount(child);
    return n;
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
          <Badge n={subtreeCount(nb)} />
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
    label: string,
    count?: number
  ) => (
    <li
      className={"sidebar-item" + (active ? " active" : "")}
      onClick={onClick}
    >
      <span className="sidebar-icon">{icon}</span>
      <span className="sidebar-label">{label}</span>
      {count !== undefined && <Badge n={count} />}
    </li>
  );

  // Uppercase collapsible section header (reference structure, flat styling).
  const sectionHeader = (
    key: SectionKey,
    title: string,
    action?: ReactNode
  ) => (
    <div className="sidebar-section" onClick={() => toggleSection(key)}>
      <span
        className={"section-caret" + (sectionOpen(key) ? " open" : "")}
      >
        <IconChevron size={11} />
      </span>
      <span className="sidebar-section-title">{title}</span>
      {action}
    </div>
  );

  return (
    <nav className="sidebar">
      <div className="sidebar-brand">UniNotes</div>

      {sectionHeader("workspace", "Workspace")}
      {sectionOpen("workspace") && (
        <ul className="sidebar-nav">
          {item(
            view.type === "all",
            () => onSelectView({ type: "all" }),
            <IconNotes size={16} />,
            "All Notes",
            counts.all
          )}
          {item(
            view.type === "favorites",
            () => onSelectView({ type: "favorites" }),
            <IconStar size={16} filled={view.type === "favorites"} />,
            "Favorites",
            counts.favorites
          )}
          {templates.length > 0 && (
            <li className="sidebar-subgroup">
              <span className="sidebar-subgroup-title">
                <span className="sidebar-icon">
                  <IconTemplate size={16} />
                </span>
                <span className="sidebar-label">Templates</span>
                <Badge n={templates.length} />
              </span>
              <ul className="sidebar-nav sidebar-subitems">
                {templates.map((t) => (
                  <li key={t.id} className="sidebar-item template-item">
                    <span
                      className="template-name"
                      title="New note from template"
                      onClick={() => onUseTemplate(t.id)}
                    >
                      <span className="sidebar-label">{t.name}</span>
                    </span>
                    <button
                      className="template-delete"
                      title="Delete template"
                      onClick={() => onDeleteTemplate(t.id)}
                    >
                      <IconClose size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          )}
          {item(
            view.type === "reminders",
            () => onSelectView({ type: "reminders" }),
            <IconClock size={16} />,
            "Reminders",
            counts.reminders
          )}
          {item(
            view.type === "archive",
            () => onSelectView({ type: "archive" }),
            <IconArchive size={16} />,
            "Archive",
            counts.archive
          )}
          {item(
            view.type === "trash",
            () => onSelectView({ type: "trash" }),
            <IconTrash size={16} />,
            "Trash",
            counts.trash
          )}
        </ul>
      )}

      {sectionHeader(
        "notebooks",
        "Notebooks",
        <button
          className="sidebar-add"
          title="New notebook"
          onClick={(e) => {
            e.stopPropagation();
            createNotebook(null);
          }}
        >
          <IconPlus size={15} />
        </button>
      )}
      {sectionOpen("notebooks") && (
        <ul className="sidebar-nav">
          {notebookTree.length === 0 ? (
            <li className="sidebar-empty">No notebooks</li>
          ) : (
            notebookTree.map((nb) => renderNotebook(nb, 0))
          )}
        </ul>
      )}

      {sectionHeader("tags", "Tags")}
      {sectionOpen("tags") && (
        <ul className="sidebar-nav">
          {tags.length === 0 ? (
            <li className="sidebar-empty">No tags</li>
          ) : (
            tags.map((t) =>
              item(
                view.type === "tag" && view.id === t.id,
                () => onSelectView({ type: "tag", id: t.id }),
                <IconTag size={16} />,
                t.name,
                tagCounts.get(t.id) ?? 0
              )
            )
          )}
        </ul>
      )}
    </nav>
  );
}
