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
}

// Apply before first render (call from main). Returns what was applied.
export function initAppearance(): Appearance {
  const a = loadAppearance();
  applyAppearance(a);
  return a;
}
