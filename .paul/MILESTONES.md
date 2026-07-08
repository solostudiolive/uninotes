# Milestones

Completed milestone log for this project.

| Milestone | Completed | Duration | Stats |
|-----------|-----------|----------|-------|
| v0.1 Initial Release | 2026-07-08 | ~1 day | 6 phases, 13 plans |

---

## ✅ v0.1 Initial Release (v0.1.0)

**Completed:** 2026-07-08
**Duration:** ~1 day

### Stats

| Metric | Value |
|--------|-------|
| Phases | 6 |
| Plans | 13 |
| Source files | 21 (src + src-tauri/src) |
| DB migrations | v1–v7 |

### Key Accomplishments

- Local-first Tauri + React desktop notes app — every pro feature free, no account/subscription
- TipTap v3 WYSIWYG editor with markdown storage + raw-markdown toggle, tables, images, word/char count
- Organization: notebooks (nested, parent_id), tags (many-to-many), favorites, sidebar filtering
- Templates with {{date}}/{{time}}/{{datetime}} vars + Nuvopad-style multi-tab editing
- Productivity: archive/trash lifecycle, view-scoped full-text search, in-app reminders
- Markdown import/export (files + folders) via native dialogs, round-trip
- Light/dark theming (persisted, no-flash) + fullscreen (zen) mode
- Windows installers (MSI 5.3M + NSIS 3.9M) built and install-verified
- Design overhaul: unified toolbar, browser-style tabs, sharp corners, tokenized design system

### Key Decisions

- Tauri + React (lightweight vs Electron); local SQLite via tauri-plugin-sql; content stored as markdown
- All pro features free — core differentiator vs Notesnook/Nuvopad paid tiers
- TipTap WYSIWYG default + markdown-source toggle
- Additive-only DB migrations (v1–v7)
- Markdown file I/O via custom Rust std::fs commands (avoids plugin-fs scope config)
- Theme = data-theme on <html>, set pre-render (no flash); localStorage canonical
- Windows MSI + NSIS installers, unsigned, currentUser install; signing/updater deferred

### Deferred / Open

- ISSUE-001: table/image markdown round-trip fidelity (custom serializer) — open
- Bundle JS ~829kB — code-split candidate
- Code-signing + auto-updater; macOS/Linux packaging; cloud sync — deferred to later milestones

---
