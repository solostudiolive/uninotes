# Milestones

Completed milestone log for this project.

| Milestone | Completed | Duration | Stats |
|-----------|-----------|----------|-------|
| v0.1 Initial Release | 2026-07-08 | ~1 day | 6 phases, 13 plans |
| v0.2 Hardening | 2026-07-09 | ~1 day | 3 phases, 5 plans |

---

## ✅ v0.2 Hardening (v0.2.0)

**Completed:** 2026-07-09
**Duration:** ~1 day

### Stats

| Metric | Value |
|--------|-------|
| Phases | 3 (7–9) |
| Plans | 5 |
| Files changed | 18 unique (4 created) |
| Entry bundle | 829kB → 37.6kB (editor lazy) |

### Key Accomplishments

- ISSUE-001 resolved: tables + images survive markdown round-trip (Markdown html:true; complex tables as embedded HTML) + reusable fixture docs/roundtrip-test.md
- Bundle code-split: entry 829kB → 37.6kB; react vendor + editor chunks; TipTap lazy-loads on note-open
- Signed installers: self-signed Authenticode pipeline for MSI + NSIS, documented in docs/signing.md (real cert = thumbprint swap)
- Nuvopad-style UI refresh, sharp-corner identity kept:
  - Sectioned sidebar (WORKSPACE/NOTEBOOKS/TAGS) with live count badges; note list previews, relative time, sort control
  - Editor bar restructured (formatting left / note actions right); centered 760px reading column with title rule
  - Full status bar: view label, ● Unsaved/Saved autosave indicator, words/chars, Ln:Col in source mode
  - Custom themed reminder picker + tab overflow arrows
- Workspace backup/restore: versioned JSON archive (all 5 tables), Merge (id-remap) or Replace (confirmed wipe) modes, rail ⚙ settings popover

### Key Decisions

- Markdown html:true — only lossless round-trip without custom serializers; complex tables embed HTML
- Lazy Editor + manualChunks (react / editor) — TipTap off the entry chunk
- Self-signed cert thumbprint in tauri.conf — pipeline proven; OV/EV cert later swaps thumbprint only
- Reference structure adopted, sharp corners kept (user re-confirmed)
- Popovers = position:fixed from trigger rect (ancestor overflow clips absolute)
- Backup = versioned JSON, Merge/Replace restore; tags merge by name COLLATE NOCASE

### Deferred / Open

- ISSUE-004: in-cell hardBreak collapses in simple GFM tables — cosmetic
- Editor chunk 598kB (lazy) — deeper split future option
- SmartScreen trust needs real OV/EV cert; auto-updater; macOS/Linux packaging; cloud sync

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
