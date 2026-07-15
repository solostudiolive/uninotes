import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Editor } from "@tiptap/react";

interface Props {
  editor: Editor | null;
}

// Inline monochrome icons (currentColor) — consistent, no emoji color mismatch.
const icon = {
  undo: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 7 4 12l5 5" />
      <path d="M4 12h11a5 5 0 0 1 0 10h-1" />
    </svg>
  ),
  redo: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m15 7 5 5-5 5" />
      <path d="M20 12H9a5 5 0 0 0 0 10h1" />
    </svg>
  ),
  highlight: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 11 6-6 4 4-6 6Z" />
      <path d="m9 11-3 3v3h3l3-3" />
      <path d="M5 21h14" />
    </svg>
  ),
  chevron: (
    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  ),
  quote: (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
      <path d="M7 7h4v6H7c0 2 1 3 3 3v2c-3 0-5-2-5-5V7Zm8 0h4v6h-4c0 2 1 3 3 3v2c-3 0-5-2-5-5V7Z" />
    </svg>
  ),
  code: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
    </svg>
  ),
  codeBlock: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="m9 9-2 3 2 3M15 9l2 3-2 3" />
    </svg>
  ),
  link: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" />
      <path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" />
    </svg>
  ),
  table: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M3 15h18M9 4v16M15 4v16" />
    </svg>
  ),
  image: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="m5 18 5-5 3 3 3-3 3 3" />
    </svg>
  ),
  bullet: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 6h12M8 12h12M8 18h12" />
      <circle cx="4" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="4" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  ordered: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 6h10M10 12h10M10 18h10" />
      <text x="2.5" y="8" fontSize="7" fill="currentColor" stroke="none" fontFamily="inherit">1</text>
      <text x="2.5" y="14" fontSize="7" fill="currentColor" stroke="none" fontFamily="inherit">2</text>
      <text x="2.5" y="20" fontSize="7" fill="currentColor" stroke="none" fontFamily="inherit">3</text>
    </svg>
  ),
  tasks: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="7" height="7" rx="1.5" />
      <path d="m4.5 7.5 1.5 1.5 2.5-3M13 6h8M13 12h8M13 18h8" />
    </svg>
  ),
};

const HEADINGS = [
  { level: 0, label: "Paragraph", tag: "Aa" },
  { level: 1, label: "Heading 1", tag: "H1" },
  { level: 2, label: "Heading 2", tag: "H2" },
  { level: 3, label: "Heading 3", tag: "H3" },
] as const;

export default function EditorToolbar({ editor }: Props) {
  const [headMenu, setHeadMenu] = useState(false);
  const headRef = useRef<HTMLDivElement>(null);

  // Close the heading dropdown on any outside click.
  useEffect(() => {
    if (!headMenu) return;
    const onDown = (e: MouseEvent) => {
      if (headRef.current && !headRef.current.contains(e.target as Node)) {
        setHeadMenu(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [headMenu]);

  // isDestroyed: StrictMode double-mount hands the pane a destroyed instance
  // for one render window; commands/can() would throw on it.
  if (!editor || editor.isDestroyed) return null;

  const activeHeading =
    HEADINGS.find(
      (h) => h.level > 0 && editor.isActive("heading", { level: h.level })
    ) ?? HEADINGS[0];

  const setHeading = (level: number) => {
    if (level === 0) editor.chain().focus().setParagraph().run();
    else
      editor
        .chain()
        .focus()
        .toggleHeading({ level: level as 1 | 2 | 3 })
        .run();
    setHeadMenu(false);
  };

  const btn = (
    active: boolean,
    onClick: () => void,
    label: ReactNode,
    title: string,
    cls = ""
  ) => (
    <button
      type="button"
      className={"tb-btn" + (cls ? " " + cls : "") + (active ? " active" : "")}
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {label}
    </button>
  );

  const setLink = () => {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const insertImage = () => {
    const url = window.prompt("Image URL", "https://");
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
  };

  const insertTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
  };

  return (
    <>
      {btn(false, () => editor.chain().focus().undo().run(), icon.undo, "Undo", editor.can().undo() ? "" : "tb-disabled")}
      {btn(false, () => editor.chain().focus().redo().run(), icon.redo, "Redo", editor.can().redo() ? "" : "tb-disabled")}
      <span className="tb-sep" />

      <div className="tb-head" ref={headRef}>
        <button
          type="button"
          className={"tb-btn tb-head-btn" + (activeHeading.level > 0 ? " active" : "")}
          title="Text style"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setHeadMenu((v) => !v)}
        >
          <span className="tb-head-tag">{activeHeading.tag}</span>
          {icon.chevron}
        </button>
        {headMenu && (
          <div className="tb-menu">
            {HEADINGS.map((h) => (
              <button
                key={h.level}
                type="button"
                className={"tb-menu-item" + (h.level === activeHeading.level ? " active" : "")}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setHeading(h.level)}
              >
                <span className={"tb-menu-tag lvl-" + h.level}>{h.tag}</span>
                {h.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <span className="tb-sep" />

      {btn(editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), "B", "Bold", "tb-bold")}
      {btn(editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), "I", "Italic", "tb-italic")}
      {btn(editor.isActive("underline"), () => editor.chain().focus().toggleUnderline().run(), "U", "Underline", "tb-underline")}
      {btn(editor.isActive("strike"), () => editor.chain().focus().toggleStrike().run(), "S", "Strikethrough", "tb-strike")}
      {btn(editor.isActive("highlight"), () => editor.chain().focus().toggleHighlight().run(), icon.highlight, "Highlight")}
      {btn(editor.isActive("code"), () => editor.chain().focus().toggleCode().run(), icon.code, "Inline code")}
      <span className="tb-sep" />

      {btn(editor.isActive("bulletList"), () => editor.chain().focus().toggleBulletList().run(), icon.bullet, "Bullet list")}
      {btn(editor.isActive("orderedList"), () => editor.chain().focus().toggleOrderedList().run(), icon.ordered, "Ordered list")}
      {btn(editor.isActive("taskList"), () => editor.chain().focus().toggleTaskList().run(), icon.tasks, "Task list")}
      {btn(editor.isActive("blockquote"), () => editor.chain().focus().toggleBlockquote().run(), icon.quote, "Blockquote")}
      {btn(editor.isActive("codeBlock"), () => editor.chain().focus().toggleCodeBlock().run(), icon.codeBlock, "Code block")}
      <span className="tb-sep" />

      {btn(editor.isActive("link"), setLink, icon.link, "Link")}
      {btn(false, insertTable, icon.table, "Insert table")}
      {btn(false, insertImage, icon.image, "Insert image (URL)")}
    </>
  );
}
