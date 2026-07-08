import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import Highlight from "@tiptap/extension-highlight";
import { Markdown } from "tiptap-markdown";
import { useEffect } from "react";
import type { Editor as TiptapEditor } from "@tiptap/react";

interface Props {
  value: string; // markdown
  onChange: (markdown: string) => void;
  onEditor?: (editor: TiptapEditor | null) => void; // lift instance for shared toolbar
}

// tiptap-markdown adds editor.storage.markdown at runtime but ships no v3 types.
// Returns null if serialization is unavailable or throws (e.g. a node the
// prosemirror-markdown serializer can't handle) — callers must skip on null so
// a serialization failure never breaks autosave or the editor.
function getMarkdown(editor: { storage: Record<string, any> }): string | null {
  try {
    const md = editor.storage.markdown?.getMarkdown?.();
    return typeof md === "string" ? md : null;
  } catch (e) {
    console.error("Markdown serialization failed:", e);
    return null;
  }
}

export default function Editor({ value, onChange, onEditor }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: { openOnClick: false },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({ table: { resizable: true } }),
      Image.configure({ inline: false }),
      Highlight,
      // html:true lets tiptap-markdown fall back to HTML for tables prosemirror-markdown
      // can't express as GFM (headerless / merged / multi-block cells), so they round-trip
      // instead of being dropped. Simple header-row tables still emit clean GFM pipe tables.
      Markdown.configure({ html: true, transformPastedText: true }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      const md = getMarkdown(editor);
      if (md !== null) onChange(md);
    },
  });

  // Lift the editor instance so EditorPane can host a shared toolbar.
  useEffect(() => {
    onEditor?.(editor);
    return () => onEditor?.(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // Sync external value (e.g. switching notes) without clobbering active typing.
  useEffect(() => {
    if (!editor) return;
    const current = getMarkdown(editor);
    if (current !== null && value !== current) {
      editor.commands.setContent(value, { emitUpdate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, editor]);

  return (
    <div className="editor-rich">
      <EditorContent editor={editor} className="editor-content" />
    </div>
  );
}
