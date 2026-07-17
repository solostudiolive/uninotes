import { useEffect, useRef, useState } from "react";
import type { ReactNode, MouseEvent } from "react";
import Modal, { type DialogState } from "./Modal";
import type { Notebook, NotebookNode } from "../lib/notebooks";
import { buildNotebookTree } from "../lib/notebooks";
import type { Tag } from "../lib/tags";
import type { Template } from "../lib/templates";
import type { ViewCounts } from "../lib/notes";
import {
  IconNotes,
  IconStar,
  IconFolderFill,
  IconFolderOpenFill,
  IconChevron,
  IconTagFill,
  IconTemplate,
  IconClock,
  IconArchive,
  IconTrash,
  IconClose,
  IconPlusFill,
  IconPencilFill,
  IconTrashFill,
  IconDots,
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
  onRenameNotebook: (id: number, name: string) => void;
  onDeleteNotebook: (id: number) => void;
  onRenameTag: (id: number, name: string) => void;
  onDeleteTag: (id: number) => void;
  onUseTemplate: (id: number) => void;
  onDeleteTemplate: (id: number) => void;
  autoCollapse: boolean;
  autoCollapseSec: number;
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
  onRenameNotebook,
  onDeleteNotebook,
  onRenameTag,
  onDeleteTag,
  onUseTemplate,
  onDeleteTemplate,
  autoCollapse,
  autoCollapseSec,
}: Props) {
  const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
  // Session-only collapsed state per sidebar section.
  const [closedSections, setClosedSections] = useState<Set<SectionKey>>(
    new Set()
  );
  const [dialog, setDialog] = useState<DialogState | null>(null);
  // Row action menu (⋮): which row, and where to anchor the popup.
  const [rowMenu, setRowMenu] = useState<{
    kind: "notebook" | "tag";
    id: number;
    name: string;
    x: number;
    y: number;
  } | null>(null);

  const openRowMenu = (
    e: MouseEvent,
    kind: "notebook" | "tag",
    id: number,
    name: string
  ) => {
    e.stopPropagation();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setRowMenu({ kind, id, name, x: r.right, y: r.bottom + 4 });
  };

  const sectionOpen = (key: SectionKey) => !closedSections.has(key);
  const toggleSection = (key: SectionKey) => {
    setClosedSections((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  };

  const navRef = useRef<HTMLElement>(null);

  // Auto-collapse Notebooks + Tags after a period of inactivity in the sidebar.
  // Any pointer activity over the sidebar rearms the timer.
  useEffect(() => {
    if (!autoCollapse || autoCollapseSec <= 0) return;
    const nav = navRef.current;
    if (!nav) return;
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setClosedSections((prev) => new Set(prev).add("notebooks").add("tags"));
      }, autoCollapseSec * 1000);
    };
    arm();
    nav.addEventListener("pointermove", arm);
    nav.addEventListener("pointerdown", arm);
    return () => {
      clearTimeout(timer);
      nav.removeEventListener("pointermove", arm);
      nav.removeEventListener("pointerdown", arm);
    };
  }, [autoCollapse, autoCollapseSec]);

  // Wrap a section body so open/close animates height smoothly.
  const collapsible = (key: SectionKey, body: ReactNode): ReactNode => (
    <div className={"sidebar-collapse" + (sectionOpen(key) ? "" : " closed")}>
      <div className="sidebar-collapse-inner">{body}</div>
    </div>
  );

  const createNotebook = (parentId: number | null = null) => {
    setDialog({
      kind: "prompt",
      title: parentId ? "New sub-notebook" : "New notebook",
      label: "Name",
      placeholder: "Notebook name",
      confirmLabel: "Create",
      onSubmit: (name) => onCreateNotebook(name, parentId),
    });
  };

  const renameNotebook = (id: number, current: string) => {
    setDialog({
      kind: "prompt",
      title: "Rename notebook",
      label: "Name",
      initial: current,
      confirmLabel: "Rename",
      onSubmit: (name) => {
        if (name !== current) onRenameNotebook(id, name);
      },
    });
  };

  const deleteNotebook = (id: number, name: string) => {
    setDialog({
      kind: "confirm",
      title: "Delete notebook",
      message: `Delete "${name}"? Its notes are kept (unfiled) and any sub-notebooks move to the top level.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => onDeleteNotebook(id),
    });
  };

  const renameTag = (id: number, current: string) => {
    setDialog({
      kind: "prompt",
      title: "Rename tag",
      label: "Name",
      initial: current,
      confirmLabel: "Rename",
      onSubmit: (name) => {
        if (name !== current) onRenameTag(id, name);
      },
    });
  };

  const deleteTemplate = (id: number, name: string) => {
    setDialog({
      kind: "confirm",
      title: "Delete template",
      message: `Delete "${name}"? This can't be undone.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => onDeleteTemplate(id),
    });
  };

  const deleteTag = (id: number, name: string) => {
    setDialog({
      kind: "confirm",
      title: "Delete tag",
      message: `Delete "${name}"? It is removed from all notes.`,
      confirmLabel: "Delete",
      danger: true,
      onConfirm: () => onDeleteTag(id),
    });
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
          <span
            className={"nb-icon" + (hasKids ? " has-kids" : "")}
            title={hasKids ? (open ? "Collapse" : "Expand") : undefined}
            onClick={
              hasKids
                ? (e) => {
                    e.stopPropagation();
                    toggleCollapse(nb.id);
                  }
                : undefined
            }
          >
            <span className="nb-folder">
              {open ? (
                <IconFolderOpenFill size={16} />
              ) : (
                <IconFolderFill size={16} />
              )}
            </span>
            {hasKids && (
              <span className={"nb-caret" + (open ? " open" : "")}>
                <IconChevron size={12} />
              </span>
            )}
          </span>
          <span className="notebook-name">{nb.name}</span>
          <Badge n={subtreeCount(nb)} />
          <button
            className={
              "notebook-action row-menu-btn" +
              (rowMenu?.kind === "notebook" && rowMenu.id === nb.id
                ? " active"
                : "")
            }
            title="More actions"
            onClick={(e) => openRowMenu(e, "notebook", nb.id, nb.name)}
          >
            <IconDots size={16} />
          </button>
        </div>
        {hasKids && (
          <div className={"sidebar-collapse" + (open ? "" : " closed")}>
            <div className="sidebar-collapse-inner">
              <ul className="sidebar-nav notebook-children">
                {nb.children.map((child) => renderNotebook(child, depth + 1))}
              </ul>
            </div>
          </div>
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
    <>
    <nav className="sidebar" ref={navRef}>
      <div className="sidebar-brand">UniNotes</div>

      {sectionHeader("workspace", "Workspace")}
      {collapsible(
        "workspace",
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
                      onClick={() => deleteTemplate(t.id, t.name)}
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
          <IconPlusFill size={16} />
        </button>
      )}
      {collapsible(
        "notebooks",
        <ul className="sidebar-nav">
          {notebookTree.length === 0 ? (
            <li className="sidebar-empty">No notebooks</li>
          ) : (
            notebookTree.map((nb) => renderNotebook(nb, 0))
          )}
        </ul>
      )}

      {sectionHeader("tags", "Tags")}
      {collapsible(
        "tags",
        <ul className="sidebar-nav">
          {tags.length === 0 ? (
            <li className="sidebar-empty">No tags</li>
          ) : (
            tags.map((t) => (
              <li
                key={t.id}
                className={
                  "sidebar-item tag-item" +
                  (view.type === "tag" && view.id === t.id ? " active" : "")
                }
                onClick={() => onSelectView({ type: "tag", id: t.id })}
              >
                <span className="sidebar-icon">
                  <IconTagFill size={16} />
                </span>
                <span className="sidebar-label">{t.name}</span>
                <Badge n={tagCounts.get(t.id) ?? 0} />
                <button
                  className={
                    "notebook-action row-menu-btn" +
                    (rowMenu?.kind === "tag" && rowMenu.id === t.id
                      ? " active"
                      : "")
                  }
                  title="More actions"
                  onClick={(e) => openRowMenu(e, "tag", t.id, t.name)}
                >
                  <IconDots size={16} />
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </nav>
    {rowMenu && (
      <>
        <div className="row-menu-backdrop" onClick={() => setRowMenu(null)} />
        <div
          className="row-menu"
          style={{
            top: rowMenu.y,
            left: rowMenu.x,
            transform: "translateX(-100%)",
          }}
        >
          {rowMenu.kind === "notebook" && (
            <button
              onClick={() => {
                createNotebook(rowMenu.id);
                setRowMenu(null);
              }}
            >
              <IconPlusFill size={15} />
              Add sub-notebook
            </button>
          )}
          <button
            onClick={() => {
              rowMenu.kind === "notebook"
                ? renameNotebook(rowMenu.id, rowMenu.name)
                : renameTag(rowMenu.id, rowMenu.name);
              setRowMenu(null);
            }}
          >
            <IconPencilFill size={15} />
            Rename
          </button>
          <button
            className="row-menu-danger"
            onClick={() => {
              rowMenu.kind === "notebook"
                ? deleteNotebook(rowMenu.id, rowMenu.name)
                : deleteTag(rowMenu.id, rowMenu.name);
              setRowMenu(null);
            }}
          >
            <IconTrashFill size={15} />
            Delete
          </button>
        </div>
      </>
    )}
    {dialog && <Modal state={dialog} onClose={() => setDialog(null)} />}
    </>
  );
}
