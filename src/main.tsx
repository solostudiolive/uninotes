import React from "react";
import ReactDOM from "react-dom/client";
// Self-hosted Inter (offline) — weights used across the UI.
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import App from "./App";
import { initTheme } from "./lib/theme";

// Apply the persisted theme before first paint to avoid a light-theme flash.
initTheme();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
