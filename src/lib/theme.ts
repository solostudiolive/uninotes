// Light/dark theming. The choice is applied as a `data-theme` attribute on the
// document root (<html>) so it can be set before React mounts (no light flash),
// and persisted to localStorage. System preference only seeds the first-run default.

export type Theme = "light" | "dark";

const STORAGE_KEY = "uninotes-theme";

// Resolve the theme to use: stored choice wins; otherwise fall back to the OS pref.
export function getStoredTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark") return stored;
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
}

// Apply a theme to the document root without persisting it.
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
}

// Persist and apply a theme choice.
export function setTheme(theme: Theme): void {
  localStorage.setItem(STORAGE_KEY, theme);
  applyTheme(theme);
}

// Apply the resolved theme early (call before first render). Returns what was applied.
export function initTheme(): Theme {
  const theme = getStoredTheme();
  applyTheme(theme);
  return theme;
}
