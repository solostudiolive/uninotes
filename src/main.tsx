import React from "react";
import ReactDOM from "react-dom/client";
// Self-hosted font options (offline). @font-face is declared for all; the
// browser only fetches a woff2 when a family is actually selected/used.
import "@fontsource/play/400.css";
import "@fontsource/play/700.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/oxanium/400.css";
import "@fontsource/oxanium/600.css";
import "@fontsource/oxanium/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/fira-code/400.css";
import "@fontsource/fira-code/700.css";
import App from "./App";
import { initTheme } from "./lib/theme";
import { initAppearance } from "./lib/appearance";

// Apply persisted theme + appearance before first paint (no flash).
initTheme();
initAppearance();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
