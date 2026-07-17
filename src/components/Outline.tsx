import { useMemo } from "react";
import { IconClose } from "./icons";

interface Props {
  content: string; // active note markdown
  onClose: () => void;
}

interface Heading {
  level: number; // 1–6
  text: string;
  order: number; // position among all parsed headings
  occ: number; // 0-based occurrence among headings sharing the same label
}

// Whitespace/case-normalized key for matching against rendered DOM text.
function normalize(s: string): string {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

// Reduce inline markdown to plain text for a clean outline label:
// links/images → their text, code/emphasis markers dropped, common HTML
// entities decoded.
function cleanLabel(s: string): string {
  return s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1") // [text](url) / ![alt](url) → text
    .replace(/`([^`]+)`/g, "$1") // inline code
    .replace(/[*_~]/g, "") // bold/italic/strike markers
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

// Parse ATX headings (# .. ######) from markdown, skipping fenced code blocks
// so a commented `# foo` inside ``` doesn't masquerade as a heading.
function parseHeadings(md: string): Heading[] {
  const out: Heading[] = [];
  const counts = new Map<string, number>(); // label → times seen
  let fence: string | null = null; // active code-fence marker (``` or ~~~)
  let order = 0;
  for (const raw of md.split("\n")) {
    const line = raw.trimEnd();
    const f = line.match(/^\s*(`{3,}|~{3,})/);
    if (f) {
      if (fence === null) fence = f[1][0];
      else if (line.trimStart().startsWith(fence)) fence = null;
      continue;
    }
    if (fence !== null) continue;
    const h = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!h) continue;
    const text = cleanLabel(h[2]);
    if (text === "") continue;
    const key = normalize(text);
    const occ = counts.get(key) ?? 0;
    counts.set(key, occ + 1);
    out.push({ level: h[1].length, text, order: order++, occ });
  }
  return out;
}

// Scroll a heading into view. Match by rendered text (with duplicate-label
// disambiguation) rather than DOM index, since the editor only renders levels
// 1–3 while the outline may list deeper ATX headings — an index would desync.
// Rich mode only: the source textarea has no per-heading anchors.
function jumpTo(text: string, occ: number, order: number) {
  const root = document.querySelector(".editor-content");
  if (!root) return;
  const hs = Array.from(
    root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")
  );
  const target = normalize(text);
  const matches = hs.filter((el) => normalize(el.textContent ?? "") === target);
  const el = matches[occ] ?? hs[order];
  el?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Outline({ content, onClose }: Props) {
  const headings = useMemo(() => parseHeadings(content), [content]);
  // Left-pad deeper levels relative to the shallowest present (so a doc that
  // starts at H2 isn't needlessly indented).
  const minLevel = headings.reduce((m, h) => Math.min(m, h.level), 6);

  return (
    <aside className="outline">
      <div className="outline-head">
        <span className="outline-title">Outline</span>
        <button
          type="button"
          className="hbtn"
          title="Hide outline"
          onClick={onClose}
        >
          <IconClose size={14} />
        </button>
      </div>
      {headings.length === 0 ? (
        <div className="outline-empty">
          No headings yet. Add <code># Heading</code> lines to build an outline.
        </div>
      ) : (
        <nav className="outline-nav">
          {headings.map((h) => (
            <button
              key={h.order}
              type="button"
              className={`outline-item outline-l${h.level}`}
              style={{ paddingLeft: 12 + (h.level - minLevel) * 14 }}
              title={h.text}
              onClick={() => jumpTo(h.text, h.occ, h.order)}
            >
              {h.text}
            </button>
          ))}
        </nav>
      )}
    </aside>
  );
}
