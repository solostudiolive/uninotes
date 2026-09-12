import { useEffect, useRef, useState } from "react";
import Sidebar, { type View } from "./components/Sidebar";
import SettingsModal from "./components/SettingsModal";
import NoteList from "./components/NoteList";
import TabBar from "./components/TabBar";
import EditorPane from "./components/EditorPane";
import Outline from "./components/Outline";
import {
  listNotes,
  getNote,
  createNote,
  updateNote,
  setFavorite,
  setNoteNotebook,
  setNoteStatus,
  deleteNotePermanently,
  setReminder,
  getViewCounts,
  type Note,
  type NoteStatus,
  type NoteFilter,
  type NoteSort,
  type ViewCounts,
} from "./lib/notes";
import {
  listNotebooks,
  createNotebook,
  renameNotebook,
  deleteNotebook,
  collectNotebookIds,
  notebookNoteCounts,
  type Notebook,
} from "./lib/notebooks";
import {
  listTags,
  tagsForNote,
  addTagToNote,
  removeTagFromNote,
  renameTag,
  deleteTag,
  tagNoteCounts,
  type Tag,
} from "./lib/tags";
import {
  listTemplates,
  createTemplate,
  deleteTemplate,
  applyTemplateVars,
  type Template,
} from "./lib/templates";
import {
  exportNote,
  exportNotesToFolder,
  importMarkdownFiles,
} from "./lib/markdownio";
import Titlebar from "./components/Titlebar";
import {
  IconNotes,
  IconSearch,
  IconClock,
  IconSettings,
  IconCloud,
  IconSync,
} from "./components/icons";
import { getStoredTheme, setTheme, type Theme } from "./lib/theme";
import {
  loadAppearance,
  saveAppearance,
  applyAppearance,
  type Appearance,
} from "./lib/appearance";
import {
  loadAutobackupSettings,
  saveAutobackupSettings,
  runAutobackup,
  lastAutobackupAt,
  type AutobackupSettings,
} from "./lib/autobackup";
import {
  loadSyncSettings,
  saveSyncSettings,
  executeSync,
  type SyncSettings,
  type SyncResult,
} from "./lib/sync";
import { getCurrentWindow } from "@tauri-apps/api/window";
import "./App.css";

// Thin draggable divider that resizes the column to its left.
function Resizer({
  width,
  setWidth,
  min,
  max,
  invert = false,
}: {
  width: number;
  setWidth: (w: number) => void;
  min: number;
  max: number;
  // invert: divider sits to the LEFT of its column (right-side panel), so
  // dragging left should widen it.
  invert?: boolean;
}) {
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startW = width;
    const onMove = (ev: PointerEvent) => {
      const delta = (ev.clientX - startX) * (invert ? -1 : 1);
      const next = Math.min(max, Math.max(min, startW + delta));
      setWidth(next);
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.body.classList.remove("resizing");
    };
    document.body.classList.add("resizing");
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };
  return <div className="col-resizer" onPointerDown={onPointerDown} />;
}

function filterForView(view: View, search = ""): NoteFilter {
  const base: NoteFilter = (() => {
    switch (view.type) {
      case "favorites":
        return { favorite: true, status: "active" };
      case "notebook":
        // notebookIds (this notebook + descendants) is injected in refreshNotes.
        return { status: "active" };
      case "tag":
        return { tagId: view.id, status: "active" };
      case "reminders":
        return { status: "active", hasReminder: true };
      case "archive":
        return { status: "archived" };
      case "trash":
        return { status: "trashed" };
      default:
        return { status: "active" };
    }
  })();
  if (search.trim() !== "") base.search = search;
  return base;
}

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [notebooks, setNotebooks] = useState<Notebook[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [noteTags, setNoteTags] = useState<Tag[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [view, setView] = useState<View>({ type: "all" });
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<NoteSort>("updated");
  const [zen, setZen] = useState(false);
  const [counts, setCounts] = useState<ViewCounts>({
    all: 0,
    favorites: 0,
    reminders: 0,
    archive: 0,
    trash: 0,
  });
  const [notebookCounts, setNotebookCounts] = useState<Map<number, number>>(
    new Map()
  );
  const [tagCounts, setTagCounts] = useState<Map<number, number>>(new Map());
  // Status bar: pending-autosave flag + editor mode + source-mode caret position.
  const [dirty, setDirty] = useState(false);
  const [editorMode, setEditorMode] = useState<"rich" | "markdown">("rich");
  const [cursor, setCursor] = useState<{ line: number; col: number } | null>(
    null
  );
  // Theme was already applied to <html> in main.tsx; mirror it in state for the toggle.
  const [theme, setThemeState] = useState<Theme>(() => getStoredTheme());
  // Autobackup settings (localStorage-backed); ref keeps the close hook current.
  const [autobackup, setAutobackup] = useState<AutobackupSettings>(() =>
    loadAutobackupSettings()
  );
  const autobackupRef = useRef(autobackup);
  // ISO timestamp of the last successful auto-backup (status-bar indicator).
  const [lastBackup, setLastBackup] = useState<string | null>(() =>
    lastAutobackupAt()
  );

  // Cloud Sync state & settings
  const [syncSettings, setSyncSettings] = useState<SyncSettings>(() =>
    loadSyncSettings()
  );
  const syncSettingsRef = useRef(syncSettings);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncResultMsg, setSyncResultMsg] = useState<string | null>(null);

  function updateSyncSettings(patch: Partial<SyncSettings>) {
    setSyncSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSyncSettings(next);
      syncSettingsRef.current = next;
      return next;
    });
  }

  async function triggerSync(): Promise<SyncResult> {
    if (isSyncing) {
      return {
        ok: false,
        pulled: 0,
        pushed: 0,
        changes: false,
        message: "Sync already in progress",
      };
    }
    setIsSyncing(true);
    setSyncResultMsg(null);
    try {
      const res = await executeSync(syncSettingsRef.current);
      setSyncSettings((prev) => ({
        ...prev,
        lastSyncAt: res.lastSyncAt ?? prev.lastSyncAt,
        lastSyncStatus: res.ok ? "ok" : res.error ?? "error",
      }));
      setSyncResultMsg(
        res.ok ? res.message : `Sync failed: ${res.error ?? res.message}`
      );
      if (res.pulled > 0) {
        await Promise.all([
          refreshNotes(),
          refreshNotebooks(),
          refreshTags(),
          refreshTemplates(),
        ]);
      }
      return res;
    } catch (e) {
      const err = (e as Error).message ?? String(e);
      setSyncResultMsg(`Sync error: ${err}`);
      return {
        ok: false,
        pulled: 0,
        pushed: 0,
        changes: false,
        message: "Sync error",
        error: err,
      };
    } finally {
      setIsSyncing(false);
    }
  }

  // Appearance (fonts, editor sizing, layout widths). Applied to <html> in
  // main.tsx before render; persisted on every change.
  const [appearance, setAppearanceState] = useState<Appearance>(() =>
    loadAppearance()
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [outlineOpen, setOutlineOpen] = useState(false);
  // Tab session: full Note objects for open tabs (in order) + active tab id.
  const [openNotes, setOpenNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const activeNote = openNotes.find((n) => n.id === activeId) ?? null;

  // Refresh sidebar count badges (cheap aggregate queries).
  async function refreshCounts() {
    const [vc, nbc, tc] = await Promise.all([
      getViewCounts(),
      notebookNoteCounts(),
      tagNoteCounts(),
    ]);
    setCounts(vc);
    setNotebookCounts(nbc);
    setTagCounts(tc);
  }

  async function refreshNotes(
    v: View = view,
    q: string = search,
    s: NoteSort = sort
  ) {
    const filter = filterForView(v, q);
    if (v.type === "notebook") {
      filter.notebookIds = collectNotebookIds(v.id, notebooks);
    }
    const rows = await listNotes(filter, s);
    setNotes(rows);
    // Counts change with most note mutations; piggyback on every list refresh.
    refreshCounts().catch((e) => console.error("Refresh counts:", e));
    // Reconcile open tabs with fresh data, but preserve the active tab's
    // in-memory title/content (may hold unsaved edits mid-debounce).
    setOpenNotes((prev) =>
      prev.map((o) => {
        const fresh = rows.find((r) => r.id === o.id);
        if (!fresh) return o;
        return o.id === activeId
          ? { ...fresh, title: o.title, content: o.content }
          : fresh;
      })
    );
  }

  async function refreshNotebooks() {
    setNotebooks(await listNotebooks());
  }

  async function refreshTags() {
    setTags(await listTags());
  }

  async function refreshTemplates() {
    setTemplates(await listTemplates());
  }

  useEffect(() => {
    refreshNotebooks().catch((e) => console.error("Load notebooks:", e));
    refreshTags().catch((e) => console.error("Load tags:", e));
    refreshTemplates().catch((e) => console.error("Load templates:", e));
    refreshNotes().catch((e) => console.error("Load notes:", e));
    if (syncSettingsRef.current.enabled && syncSettingsRef.current.folder) {
      triggerSync().catch((e) => console.warn("Startup sync:", e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Merge + persist autobackup settings; keep the ref current for the close hook.
  function updateAutobackup(patch: Partial<AutobackupSettings>) {
    setAutobackup((prev) => {
      const next = { ...prev, ...patch };
      saveAutobackupSettings(next);
      autobackupRef.current = next;
      return next;
    });
  }

  // Interval autobackup while the app runs.
  useEffect(() => {
    if (!autobackup.enabled || !autobackup.dir) return;
    const id = setInterval(() => {
      runAutobackup(autobackupRef.current)
        .then((r) => {
          if (r.ok) setLastBackup(lastAutobackupAt());
        })
        .catch((e) => console.error("Autobackup tick:", e));
    }, autobackup.intervalMin * 60_000);
    return () => clearInterval(id);
  }, [autobackup.enabled, autobackup.dir, autobackup.intervalMin]);

  // Interval Cloud Sync while the app runs.
  useEffect(() => {
    if (!syncSettings.enabled || !syncSettings.folder) return;
    const id = setInterval(() => {
      triggerSync().catch((e) => console.warn("Interval sync:", e));
    }, syncSettings.intervalMin * 60_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [syncSettings.enabled, syncSettings.folder, syncSettings.intervalMin]);

  // Window Focus Cloud Sync: check for updates when returning to UniNotes.
  useEffect(() => {
    const onFocus = () => {
      if (syncSettingsRef.current.enabled && syncSettingsRef.current.folder) {
        triggerSync().catch((e) => console.warn("Focus sync:", e));
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Final autobackup & sync on window close: intercept once, back up & sync, then destroy.
  useEffect(() => {
    const closing = { current: false };
    let unlisten: (() => void) | undefined;
    getCurrentWindow()
      .onCloseRequested(async (e) => {
        const auto = autobackupRef.current;
        const sync = syncSettingsRef.current;
        if (
          closing.current ||
          ((!auto.enabled || !auto.dir) && (!sync.enabled || !sync.folder))
        ) {
          return;
        }
        closing.current = true;
        e.preventDefault();
        try {
          if (auto.enabled && auto.dir) {
            const r = await runAutobackup(auto);
            if (r.ok) setLastBackup(lastAutobackupAt());
          }
          if (sync.enabled && sync.folder) {
            await executeSync(sync);
          }
        } catch (err) {
          console.warn("Close backup/sync skipped:", err);
        }
        await getCurrentWindow().destroy();
      })
      .then((fn) => {
        unlisten = fn;
      })
      .catch((e) => console.error("Close hook:", e));
    return () => unlisten?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Exit full-screen editor on Escape.
  useEffect(() => {
    if (!zen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setZen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zen]);

  // Load the active note's tags when the active tab changes.
  useEffect(() => {
    if (activeId === null) {
      setNoteTags([]);
      return;
    }
    tagsForNote(activeId)
      .then(setNoteTags)
      .catch((e) => console.error("Load note tags:", e));
  }, [activeId]);

  async function openTab(id: number) {
    if (!openNotes.some((n) => n.id === id)) {
      const note = await getNote(id);
      if (note) setOpenNotes((prev) => [...prev, note]);
    }
    setActiveId(id);
  }

  function closeTab(id: number) {
    setOpenNotes((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      const next = prev.filter((n) => n.id !== id);
      if (id === activeId) {
        // Activate the left neighbor, else the right, else none.
        const neighbor = next[idx - 1] ?? next[idx] ?? null;
        setActiveId(neighbor ? neighbor.id : null);
      }
      return next;
    });
  }

  function handleSelectView(v: View) {
    setView(v);
    refreshNotes(v).catch((e) => console.error("Filter notes:", e));
  }

  function handleSearch(q: string) {
    setSearch(q);
    refreshNotes(view, q).catch((e) => console.error("Search notes:", e));
  }

  function handleSort(s: NoteSort) {
    setSort(s);
    refreshNotes(view, search, s).catch((e) => console.error("Sort notes:", e));
  }

  async function handleNew() {
    const title = appearance.autoTitleDate
      ? new Date().toLocaleDateString(undefined, {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : undefined;
    const id = await createNote(title);
    if (view.type === "notebook") await setNoteNotebook(id, view.id);
    await refreshNotes(view);
    await openTab(id);
  }

  async function handleCreateNotebook(
    name: string,
    parentId: number | null = null
  ) {
    const id = await createNotebook(name, parentId);
    await refreshNotebooks();
    handleSelectView({ type: "notebook", id });
  }

  async function handleRenameNotebook(id: number, name: string) {
    await renameNotebook(id, name);
    await refreshNotebooks();
  }

  async function handleDeleteNotebook(id: number) {
    await deleteNotebook(id);
    await refreshNotebooks();
    // Leaving a deleted notebook's view stranded; fall back to All Notes.
    if (view.type === "notebook" && view.id === id)
      handleSelectView({ type: "all" });
    else await refreshNotes();
  }

  async function handleRenameTag(id: number, name: string) {
    await renameTag(id, name);
    await refreshTags();
    await refreshNotes();
  }

  async function handleDeleteTag(id: number) {
    await deleteTag(id);
    await refreshTags();
    if (view.type === "tag" && view.id === id)
      handleSelectView({ type: "all" });
    else await refreshNotes();
  }

  async function handleToggleFavorite(id: number) {
    const note = notes.find((n) => n.id === id) ?? openNotes.find((n) => n.id === id);
    await setFavorite(id, !(note && note.favorite));
    await refreshNotes();
  }

  async function handleAssignNotebook(id: number, notebookId: number | null) {
    await setNoteNotebook(id, notebookId);
    await refreshNotes();
  }

  async function handleAddTag(noteId: number, name: string) {
    await addTagToNote(noteId, name);
    setNoteTags(await tagsForNote(noteId));
    await refreshTags();
    await refreshCounts();
    if (view.type === "tag") await refreshNotes();
  }

  async function handleRemoveTag(noteId: number, tagId: number) {
    await removeTagFromNote(noteId, tagId);
    setNoteTags(await tagsForNote(noteId));
    await refreshTags();
    await refreshCounts();
    if (view.type === "tag") {
      if (view.id === tagId) handleSelectView({ type: "all" });
      else await refreshNotes();
    }
  }

  async function handleSaveAsTemplate(content: string) {
    const name = window.prompt("Template name");
    if (!name || !name.trim()) return;
    await createTemplate(name.trim(), content);
    await refreshTemplates();
  }

  async function handleUseTemplate(id: number) {
    const tpl = templates.find((t) => t.id === id);
    if (!tpl) return;
    const noteId = await createNote(
      tpl.name || "Untitled",
      applyTemplateVars(tpl.content)
    );
    if (view.type === "notebook") await setNoteNotebook(noteId, view.id);
    await refreshNotes(view);
    await openTab(noteId);
  }

  async function handleDeleteTemplate(id: number) {
    await deleteTemplate(id);
    await refreshTemplates();
  }

  // Move a note between active/archived/trashed. Keep it open in its tab even
  // if it leaves the current view; reflect the new status in memory.
  async function handleSetStatus(id: number, status: NoteStatus) {
    await setNoteStatus(id, status);
    setOpenNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, status } : n))
    );
    await refreshNotes(view);
  }

  // Set or clear a note's reminder; reflect in memory + refresh current view.
  async function handleSetReminder(id: number, iso: string | null) {
    await setReminder(id, iso);
    setOpenNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, reminder_at: iso } : n))
    );
    await refreshNotes(view);
  }

  // After a backup restore: ids may have changed — reset tabs/view, reload everything.
  async function handleRestored() {
    setOpenNotes([]);
    setActiveId(null);
    setView({ type: "all" });
    setSearch("");
    await refreshNotebooks();
    await refreshTags();
    await refreshTemplates();
    await refreshNotes({ type: "all" }, "");
  }

  // Flip light ⇄ dark; persist + apply to <html> and mirror in state.
  function handleToggleTheme() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    handleSetTheme(next);
  }

  function handleSetTheme(next: Theme) {
    setTheme(next);
    setThemeState(next);
  }

  // Merge + persist + live-apply appearance settings.
  function updateAppearance(patch: Partial<Appearance>) {
    setAppearanceState((prev) => {
      const next = { ...prev, ...patch };
      saveAppearance(next);
      applyAppearance(next);
      return next;
    });
  }

  // Export the given note to a .md file (native save dialog).
  async function handleExportNote(note: Note) {
    try {
      await exportNote(note);
    } catch (e) {
      console.error("Export note failed:", e);
    }
  }

  // Export every note in the current view to a chosen folder.
  async function handleExportView() {
    try {
      await exportNotesToFolder(notes);
    } catch (e) {
      console.error("Export view failed:", e);
    }
  }

  // Import selected .md files as new notes; open the last one.
  async function handleImport() {
    try {
      const items = await importMarkdownFiles();
      if (items.length === 0) return;
      let lastId = 0;
      for (const item of items) {
        lastId = await createNote(item.title || "Untitled", item.content);
      }
      await refreshNotes(view);
      if (lastId) await openTab(lastId);
    } catch (e) {
      console.error("Import failed:", e);
    }
  }

  // Permanently delete a note (with tag links). Confirm first, close its tab.
  async function handleDeletePermanent(id: number) {
    if (!window.confirm("Delete this note forever? This cannot be undone.")) {
      return;
    }
    await deleteNotePermanently(id);
    closeTab(id);
    await refreshNotes(view);
    await refreshTags();
  }

  // Debounced autosave: update the active tab's note in memory now, persist
  // after 500ms idle. Also reflect title changes in the list.
  function handleChange(title: string, content: string) {
    if (activeId === null) return;
    setOpenNotes((prev) =>
      prev.map((n) => (n.id === activeId ? { ...n, title, content } : n))
    );
    setNotes((prev) =>
      prev.map((n) => (n.id === activeId ? { ...n, title, content } : n))
    );
    setDirty(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    const id = activeId;
    saveTimer.current = setTimeout(() => {
      updateNote(id, title, content)
        .then(() => setDirty(false))
        .catch((e) => console.error("Failed to save note:", e));
    }, 500);
  }

  // Human label for the current view (status bar left).
  function viewLabel(): string {
    switch (view.type) {
      case "favorites":
        return "Favorites";
      case "notebook":
        return notebooks.find((nb) => nb.id === view.id)?.name ?? "Notebook";
      case "tag":
        return "#" + (tags.find((t) => t.id === view.id)?.name ?? "tag");
      case "reminders":
        return "Reminders";
      case "archive":
        return "Archive";
      case "trash":
        return "Trash";
      default:
        return "All Notes";
    }
  }

  const activeCounts = activeNote
    ? (() => {
        const chars = activeNote.content.length;
        const t = activeNote.content.trim();
        return { words: t === "" ? 0 : t.split(/\s+/).length, chars };
      })()
    : null;

  return (
    <div className="shell">
      <Titlebar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        focus={zen}
        onToggleFocus={() => setZen((z) => !z)}
        onNewNote={handleNew}
        onImport={handleImport}
        onExportView={handleExportView}
      />
    <div
      className={"app" + (zen ? " app--zen" : "")}
      style={
        zen
          ? undefined
          : {
              gridTemplateColumns: `44px ${appearance.sidebarWidth}px 0px ${appearance.listWidth}px 0px 1fr${
                outlineOpen ? ` 0px ${appearance.outlineWidth}px` : ""
              }`,
            }
      }
    >
      <nav className="rail">
        <button
          className={"rail-btn" + (view.type === "all" ? " active" : "")}
          title="Notes"
          onClick={() => handleSelectView({ type: "all" })}
        >
          <IconNotes size={18} />
        </button>
        <button
          className="rail-btn"
          title="Search"
          onClick={() => searchRef.current?.focus()}
        >
          <IconSearch size={18} />
        </button>
        <button
          className={"rail-btn" + (view.type === "reminders" ? " active" : "")}
          title="Reminders"
          onClick={() => handleSelectView({ type: "reminders" })}
        >
          <IconClock size={18} />
        </button>
        <button
          className={"rail-btn" + (settingsOpen ? " active" : "")}
          title="Settings"
          onClick={() => setSettingsOpen(true)}
        >
          <IconSettings size={18} />
        </button>
      </nav>
      <Sidebar
        view={view}
        notebooks={notebooks}
        tags={tags}
        templates={templates}
        counts={counts}
        notebookCounts={notebookCounts}
        tagCounts={tagCounts}
        onSelectView={handleSelectView}
        onCreateNotebook={handleCreateNotebook}
        onRenameNotebook={handleRenameNotebook}
        onDeleteNotebook={handleDeleteNotebook}
        onRenameTag={handleRenameTag}
        onDeleteTag={handleDeleteTag}
        onUseTemplate={handleUseTemplate}
        onDeleteTemplate={handleDeleteTemplate}
        autoCollapse={appearance.sidebarAutoCollapse}
        autoCollapseSec={appearance.sidebarAutoCollapseSec}
      />
      {!zen && (
        <Resizer
          width={appearance.sidebarWidth}
          setWidth={(w) => updateAppearance({ sidebarWidth: w })}
          min={160}
          max={420}
        />
      )}
      <NoteList
        notes={notes}
        selectedId={activeId}
        search={search}
        sort={sort}
        searchRef={searchRef}
        onSearch={handleSearch}
        onSort={handleSort}
        onSelect={openTab}
        onNew={handleNew}
        onToggleFavorite={handleToggleFavorite}
        onImport={handleImport}
        onExportAll={handleExportView}
      />
      {!zen && (
        <Resizer
          width={appearance.listWidth}
          setWidth={(w) => updateAppearance({ listWidth: w })}
          min={220}
          max={560}
        />
      )}
      <div className="editor-column">
        <TabBar
          tabs={openNotes.map((n) => ({ id: n.id, title: n.title }))}
          activeId={activeId}
          onActivate={setActiveId}
          onClose={closeTab}
        />
        <EditorPane
          note={activeNote}
          notebooks={notebooks}
          tags={noteTags}
          onChange={handleChange}
          onAssignNotebook={handleAssignNotebook}
          onAddTag={handleAddTag}
          onRemoveTag={handleRemoveTag}
          onSaveAsTemplate={handleSaveAsTemplate}
          onSetStatus={handleSetStatus}
          onDeletePermanent={handleDeletePermanent}
          onSetReminder={handleSetReminder}
          onExport={handleExportNote}
          zen={zen}
          onToggleZen={() => setZen((z) => !z)}
          outlineOpen={outlineOpen}
          onToggleOutline={() => setOutlineOpen((o) => !o)}
          onModeChange={(m) => {
            setEditorMode(m);
            if (m === "rich") setCursor(null);
          }}
          onCursor={(line, col) => setCursor({ line, col })}
        />
        <footer className="statusbar">
          <div className="statusbar-left">
            <span className="statusbar-doc">{viewLabel()}</span>
            {activeNote && (
              <span
                className={"statusbar-save" + (dirty ? " unsaved" : "")}
              >
                {dirty && <span className="statusbar-dot" />}
                {dirty ? "Unsaved" : "Saved"}
              </span>
            )}
            {autobackup.enabled && lastBackup && (
              <span
                className="statusbar-backup"
                title={`Last auto-backup: ${lastBackup}`}
              >
                Backed up{" "}
                {new Date(lastBackup).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
            {syncSettings.enabled && (
              <span
                className={`statusbar-sync ${
                  isSyncing
                    ? "syncing"
                    : syncSettings.lastSyncStatus &&
                        syncSettings.lastSyncStatus.startsWith("Error")
                      ? "error"
                      : ""
                }`}
                title={
                  syncSettings.folder
                    ? `Cloud Sync (${syncSettings.deviceName})\nClick to sync now\nLast sync: ${
                        syncSettings.lastSyncAt
                          ? new Date(syncSettings.lastSyncAt).toLocaleString()
                          : "never"
                      }`
                    : "Cloud Sync enabled (Click to choose sync folder in Settings)"
                }
                onClick={() => {
                  if (syncSettings.folder) {
                    triggerSync();
                  } else {
                    setSettingsOpen(true);
                  }
                }}
              >
                <IconCloud size={13} />
                {isSyncing ? (
                  <>
                    <IconSync size={12} className="spin" /> Syncing…
                  </>
                ) : syncSettings.lastSyncAt ? (
                  `Synced ${new Date(syncSettings.lastSyncAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}`
                ) : (
                  "Sync Ready"
                )}
              </span>
            )}
          </div>
          {activeCounts && (
            <div className="statusbar-right">
              <span>{activeCounts.words} words</span>
              {editorMode === "markdown" && cursor && (
                <span>
                  Ln {cursor.line}, Col {cursor.col}
                </span>
              )}
              <span>{activeCounts.chars} chars</span>
              <span>≡ Wrap</span>
              <span>UTF-8</span>
              <span>Markdown</span>
            </div>
          )}
        </footer>
      </div>
      {!zen && outlineOpen && (
        <>
          <Resizer
            invert
            width={appearance.outlineWidth}
            setWidth={(w) => updateAppearance({ outlineWidth: w })}
            min={180}
            max={420}
          />
          <Outline
            content={activeNote?.content ?? ""}
            onClose={() => setOutlineOpen(false)}
          />
        </>
      )}
    </div>
    {settingsOpen && (
      <SettingsModal
        onClose={() => setSettingsOpen(false)}
        theme={theme}
        onSetTheme={handleSetTheme}
        appearance={appearance}
        onUpdateAppearance={updateAppearance}
        autobackup={autobackup}
        onAutobackupChange={updateAutobackup}
        syncSettings={syncSettings}
        onSyncSettingsChange={updateSyncSettings}
        onTriggerSync={triggerSync}
        isSyncing={isSyncing}
        syncResultMsg={syncResultMsg}
        onRestored={handleRestored}
      />
    )}
    </div>
  );
}

export default App;
