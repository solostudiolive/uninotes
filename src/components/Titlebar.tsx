import { useEffect, useRef, useState } from "react";
import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  IconLogo,
  IconSun,
  IconMoon,
  IconExpand,
  IconCollapse,
} from "./icons";
import type { Theme } from "../lib/theme";

interface Props {
  theme: Theme;
  onToggleTheme: () => void;
  focus: boolean; // hide side panes (existing zen state)
  onToggleFocus: () => void;
  onNewNote: () => void;
  onImport: () => void;
  onExportView: () => void;
}

const APP_VERSION = "0.4.0-dev";

type MenuId = "file" | "edit" | "help";

// Titlebar-only chrome glyphs (Windows convention, 1px strokes).
const glyph = (children: React.ReactNode) => (
  <svg
    viewBox="0 0 10 10"
    width={10}
    height={10}
    fill="none"
    stroke="currentColor"
    strokeWidth="1"
    aria-hidden="true"
  >
    {children}
  </svg>
);
const GlyphMin = () => glyph(<line x1="0.5" y1="5" x2="9.5" y2="5" />);
const GlyphMax = () => glyph(<rect x="0.5" y="0.5" width="9" height="9" />);
const GlyphRestore = () =>
  glyph(
    <>
      <rect x="0.5" y="2.5" width="7" height="7" />
      <path d="M2.5 2.5v-2h7v7h-2" />
    </>
  );
const GlyphClose = () => glyph(<path d="M0.5 0.5l9 9M9.5 0.5l-9 9" />);
const GlyphFocus = () =>
  glyph(
    <>
      <circle cx="5" cy="5" r="2" />
      <path d="M5 0v2M5 8v2M0 5h2M8 5h2" />
    </>
  );

export default function Titlebar({
  theme,
  onToggleTheme,
  focus,
  onToggleFocus,
  onNewNote,
  onImport,
  onExportView,
}: Props) {
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [menuPos, setMenuPos] = useState({ top: 0, left: 0 });
  const [maximized, setMaximized] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [about, setAbout] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Track maximized state so the middle control shows the right glyph.
  useEffect(() => {
    const win = getCurrentWindow();
    let unlisten: (() => void) | undefined;
    win.isMaximized().then(setMaximized).catch(() => {});
    win
      .onResized(() => {
        win.isMaximized().then(setMaximized).catch(() => {});
      })
      .then((fn) => {
        unlisten = fn;
      })
      .catch(() => {});
    return () => unlisten?.();
  }, []);

  // Outside click / Escape closes menus and the About card.
  useEffect(() => {
    if (openMenu === null && !about) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setAbout(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setAbout(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [openMenu, about]);

  const placeMenu = (e: React.MouseEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenuPos({ top: r.bottom + 2, left: r.left });
  };

  const toggleMenu = (id: MenuId) => (e: React.MouseEvent<HTMLSpanElement>) => {
    placeMenu(e);
    setAbout(false);
    setOpenMenu((cur) => (cur === id ? null : id));
  };

  // Hovering an adjacent menu name while one is open switches to it.
  const hoverMenu = (id: MenuId) => (e: React.MouseEvent<HTMLSpanElement>) => {
    if (openMenu !== null && openMenu !== id) {
      placeMenu(e);
      setOpenMenu(id);
    }
  };

  const runItem = (fn: () => void) => () => {
    setOpenMenu(null);
    fn();
  };

  // Deprecated but the only no-dep route to editor undo/redo from here;
  // degrade silently if the browser refuses.
  const exec = (cmd: "undo" | "redo") => () => {
    setOpenMenu(null);
    try {
      document.execCommand(cmd);
    } catch {
      /* no-op */
    }
  };

  const minimize = () => getCurrentWindow().minimize().catch(() => {});
  const toggleMaximize = () =>
    getCurrentWindow().toggleMaximize().catch(() => {});
  // close() (not destroy) so the onCloseRequested autobackup hook runs.
  const close = () => getCurrentWindow().close().catch(() => {});
  const toggleFullscreen = async () => {
    try {
      const win = getCurrentWindow();
      const fs = await win.isFullscreen();
      await win.setFullscreen(!fs);
      setFullscreen(!fs);
    } catch {
      /* no-op */
    }
  };

  return (
    <header className="titlebar" data-tauri-drag-region>
      <div className="titlebar-logo" title="UniNotes">
        <IconLogo size={18} />
      </div>
      <div ref={menuRef} className="titlebar-menu">
        <span
          className={openMenu === "file" ? "open" : ""}
          onClick={toggleMenu("file")}
          onMouseEnter={hoverMenu("file")}
        >
          File
        </span>
        <span
          className={openMenu === "edit" ? "open" : ""}
          onClick={toggleMenu("edit")}
          onMouseEnter={hoverMenu("edit")}
        >
          Edit
        </span>
        <span
          className={openMenu === "help" ? "open" : ""}
          onClick={toggleMenu("help")}
          onMouseEnter={hoverMenu("help")}
        >
          Help
        </span>
        {openMenu === "file" && (
          <div
            className="titlebar-pop"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            <button onClick={runItem(onNewNote)}>New Note</button>
            <button onClick={runItem(onImport)}>Import Markdown…</button>
            <button onClick={runItem(onExportView)}>Export View…</button>
            <div className="titlebar-pop-sep" />
            <button onClick={runItem(close)}>Exit</button>
          </div>
        )}
        {openMenu === "edit" && (
          <div
            className="titlebar-pop"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            <button onClick={exec("undo")}>Undo</button>
            <button onClick={exec("redo")}>Redo</button>
          </div>
        )}
        {openMenu === "help" && (
          <div
            className="titlebar-pop"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            <button
              onClick={() => {
                setOpenMenu(null);
                setAbout(true);
              }}
            >
              About UniNotes
            </button>
          </div>
        )}
        {about && (
          <div className="titlebar-about">
            <div className="titlebar-about-logo">
              <IconLogo size={28} />
            </div>
            <div className="titlebar-about-name">UniNotes</div>
            <div className="titlebar-about-version">Version {APP_VERSION}</div>
            <div className="titlebar-about-tag">
              Every premium note-taking feature, free.
            </div>
          </div>
        )}
      </div>
      <div className="titlebar-spacer" data-tauri-drag-region />
      <div className="titlebar-icons">
        <button
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          onClick={onToggleTheme}
        >
          {theme === "dark" ? <IconSun size={15} /> : <IconMoon size={15} />}
        </button>
        <button
          title={focus ? "Exit focus mode" : "Focus mode (hide panels)"}
          className={focus ? "on" : ""}
          onClick={onToggleFocus}
        >
          <GlyphFocus />
        </button>
        <button
          title={fullscreen ? "Exit zen (fullscreen)" : "Zen (fullscreen)"}
          className={fullscreen ? "on" : ""}
          onClick={toggleFullscreen}
        >
          {fullscreen ? <IconCollapse size={15} /> : <IconExpand size={15} />}
        </button>
      </div>
      <div className="titlebar-controls">
        <button title="Minimize" onClick={minimize}>
          <GlyphMin />
        </button>
        <button
          title={maximized ? "Restore" : "Maximize"}
          onClick={toggleMaximize}
        >
          {maximized ? <GlyphRestore /> : <GlyphMax />}
        </button>
        <button className="close" title="Close" onClick={close}>
          <GlyphClose />
        </button>
      </div>
    </header>
  );
}
