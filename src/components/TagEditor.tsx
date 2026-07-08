import { useState } from "react";
import type { Tag } from "../lib/tags";

interface Props {
  tags: Tag[];
  onAdd: (name: string) => void;
  onRemove: (tagId: number) => void;
}

export default function TagEditor({ tags, onAdd, onRemove }: Props) {
  const [input, setInput] = useState("");

  const commit = () => {
    const name = input.trim();
    if (!name) return;
    // Ignore if already on this note (case-insensitive).
    if (!tags.some((t) => t.name.toLowerCase() === name.toLowerCase())) {
      onAdd(name);
    }
    setInput("");
  };

  return (
    <div className="tag-editor">
      {tags.map((t) => (
        <span key={t.id} className="tag-chip">
          {t.name}
          <button
            className="tag-remove"
            title="Remove tag"
            onClick={() => onRemove(t.id)}
          >
            ✕
          </button>
        </span>
      ))}
      <input
        className="tag-input"
        value={input}
        placeholder="Add tag…"
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        onBlur={commit}
      />
    </div>
  );
}
