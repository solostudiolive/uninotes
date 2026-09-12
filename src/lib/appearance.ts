// Appearance settings: font families, editor sizing, layout. Applied as CSS
// custom properties / data-attributes on <html> (mirrors the theme pattern),
// and persisted to localStorage. All fonts are self-hosted (offline).

export type UiFontKey = "system" | "play" | "oxanium" | "inter";
export type EditorFontKey =
  | "mono-system"
  | "jetbrains"
  | "fira"
  | "inter"
  | "play";

export interface TagStyle {
  lineHeight?: number;
  marginTop?: number; // in em
  marginBottom?: number; // in em
  fontSize?: number; // in em (for headings)
}

export type TagKey =
  // Headings
  | "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
  // Text & inline
  | "p" | "a" | "strong" | "em" | "del"
  // Block elements
  | "blockquote" | "pre" | "code"
  // Lists
  | "ul" | "ol" | "li"
  // Tables
  | "table" | "th" | "td"
  // Other
  | "hr" | "img";

export type TagStyles = Partial<Record<TagKey, TagStyle>>;

export interface Appearance {
  uiFont: UiFontKey;
  uiScale: number; // whole-UI zoom, 0.85–1.3
  editorFont: EditorFontKey;
  editorFontSize: number; // px
  editorLineHeight: number;
  editorPadX: number; // px, horizontal editor padding
  editorParaSpacing: number; // em, gap between blocks
  editorFullWidth: boolean; // false = centered reading column
  editorColumnWidth: number; // px, centered column width (when not full width)
  editorWordWrap: boolean; // markdown source mode line wrapping
  autoTitleDate: boolean; // title blank new notes with today's date
  sidebarWidth: number; // px
  listWidth: number; // px, note-list column
  outlineWidth: number; // px, heading-outline panel
  sidebarAutoCollapse: boolean; // collapse notebooks/tags after idle
  sidebarAutoCollapseSec: number; // idle seconds before auto-collapse
  tagStyles?: TagStyles;
}

const SANS = `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`;
const MONO = `ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace`;

export const UI_FONTS: Record<UiFontKey, { label: string; stack: string }> = {
  system: { label: "System", stack: SANS },
  play: { label: "Play", stack: `"Play", ${SANS}` },
  oxanium: { label: "Oxanium", stack: `"Oxanium", ${SANS}` },
  inter: { label: "Inter", stack: `"Inter", ${SANS}` },
};

export const EDITOR_FONTS: Record<
  EditorFontKey,
  { label: string; stack: string }
> = {
  "mono-system": { label: "System Mono", stack: MONO },
  jetbrains: { label: "JetBrains Mono", stack: `"JetBrains Mono", ${MONO}` },
  fira: { label: "Fira Code", stack: `"Fira Code", ${MONO}` },
  inter: { label: "Inter (sans)", stack: `"Inter", ${SANS}` },
  play: { label: "Play (sans)", stack: `"Play", ${SANS}` },
};

export const DEFAULT_TAG_STYLES: Record<TagKey, Required<TagStyle>> = {
  // Headings
  h1: { lineHeight: 1.25, marginTop: 0.6,  marginBottom: 0.3,  fontSize: 1.85 },
  h2: { lineHeight: 1.3,  marginTop: 1.0,  marginBottom: 0.25, fontSize: 1.45 },
  h3: { lineHeight: 1.35, marginTop: 0.8,  marginBottom: 0.2,  fontSize: 1.2  },
  h4: { lineHeight: 1.4,  marginTop: 0.7,  marginBottom: 0.2,  fontSize: 1.05 },
  h5: { lineHeight: 1.4,  marginTop: 0.6,  marginBottom: 0.15, fontSize: 1.0  },
  h6: { lineHeight: 1.4,  marginTop: 0.5,  marginBottom: 0.15, fontSize: 0.95 },
  // Text & inline
  p:      { lineHeight: 1.7,  marginTop: 0,    marginBottom: 0,    fontSize: 1.0  },
  a:      { lineHeight: 1.7,  marginTop: 0,    marginBottom: 0,    fontSize: 1.0  },
  strong: { lineHeight: 1.7,  marginTop: 0,    marginBottom: 0,    fontSize: 1.0  },
  em:     { lineHeight: 1.7,  marginTop: 0,    marginBottom: 0,    fontSize: 1.0  },
  del:    { lineHeight: 1.7,  marginTop: 0,    marginBottom: 0,    fontSize: 1.0  },
  // Block elements
  blockquote: { lineHeight: 1.6, marginTop: 0.6, marginBottom: 0.6, fontSize: 1.0  },
  pre:        { lineHeight: 1.5, marginTop: 0.8, marginBottom: 0.8, fontSize: 0.9  },
  code:       { lineHeight: 1.5, marginTop: 0.6, marginBottom: 0.6, fontSize: 0.9  },
  // Lists
  ul: { lineHeight: 1.7, marginTop: 0.5, marginBottom: 0.5, fontSize: 1.0 },
  ol: { lineHeight: 1.7, marginTop: 0.5, marginBottom: 0.5, fontSize: 1.0 },
  li: { lineHeight: 1.6, marginTop: 0.1, marginBottom: 0.1, fontSize: 1.0 },
  // Tables
  table: { lineHeight: 1.5, marginTop: 0.8,  marginBottom: 0.8,  fontSize: 0.95 },
  th:    { lineHeight: 1.4, marginTop: 0,     marginBottom: 0,    fontSize: 0.9  },
  td:    { lineHeight: 1.5, marginTop: 0,     marginBottom: 0,    fontSize: 0.9  },
  // Other
  hr:  { lineHeight: 1.0, marginTop: 1.5, marginBottom: 1.5, fontSize: 1.0 },
  img: { lineHeight: 1.0, marginTop: 0.8, marginBottom: 0.8, fontSize: 1.0 },
};

export const DEFAULT_APPEARANCE: Appearance = {
  uiFont: "play",
  uiScale: 1,
  editorFont: "mono-system",
  editorFontSize: 15,
  editorLineHeight: 1.7,
  editorPadX: 24,
  editorParaSpacing: 0.7,
  editorFullWidth: true,
  editorColumnWidth: 760,
  editorWordWrap: true,
  autoTitleDate: false,
  sidebarWidth: 218,
  listWidth: 280,
  outlineWidth: 240,
  sidebarAutoCollapse: false,
  sidebarAutoCollapseSec: 60,
  tagStyles: {},
};

const STORAGE_KEY = "uninotes-appearance";

export function loadAppearance(): Appearance {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed = JSON.parse(raw) as Partial<Appearance>;
    return { ...DEFAULT_APPEARANCE, ...parsed };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

export function saveAppearance(a: Appearance): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(a));
}

// Push settings into the document. Inline props on <html> override the
// stylesheet's :root defaults.
export function applyAppearance(a: Appearance): void {
  const root = document.documentElement;
  root.style.setProperty("--font-ui", UI_FONTS[a.uiFont].stack);
  root.style.setProperty("--font-editor", EDITOR_FONTS[a.editorFont].stack);
  root.style.setProperty("--editor-font-size", `${a.editorFontSize}px`);
  root.style.setProperty("--editor-line-height", String(a.editorLineHeight));
  root.style.setProperty("--editor-pad-x", `${a.editorPadX}px`);
  root.style.setProperty("--editor-para-gap", `${a.editorParaSpacing}em`);
  root.style.setProperty("--editor-col-width", `${a.editorColumnWidth}px`);
  root.style.setProperty("--ui-scale", String(a.uiScale));
  root.setAttribute("data-editor-width", a.editorFullWidth ? "full" : "center");
  root.setAttribute("data-word-wrap", a.editorWordWrap ? "on" : "off");

  // Individual tag styles (h1, h2, h3, p, blockquote, code)
  const ts = a.tagStyles || {};
  (Object.keys(DEFAULT_TAG_STYLES) as TagKey[]).forEach((key) => {
    const def = DEFAULT_TAG_STYLES[key];
    const user = ts[key] || {};
    const lh = user.lineHeight !== undefined ? user.lineHeight : (key === "p" ? a.editorLineHeight : def.lineHeight);
    const mt = user.marginTop !== undefined ? user.marginTop : def.marginTop;
    const mb = user.marginBottom !== undefined ? user.marginBottom : def.marginBottom;
    const fs = user.fontSize !== undefined ? user.fontSize : def.fontSize;

    root.style.setProperty(`--${key}-line-height`, String(lh));
    root.style.setProperty(`--${key}-margin-top`, `${mt}em`);
    root.style.setProperty(`--${key}-margin-bottom`, `${mb}em`);
    root.style.setProperty(`--${key}-font-size`, `${fs}em`);
  });
}

// Apply before first render (call from main). Returns what was applied.
export function initAppearance(): Appearance {
  const a = loadAppearance();
  applyAppearance(a);
  return a;
}
