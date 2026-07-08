---
phase: 08-build-hardening
plan: 01
subsystem: infra
tags: [vite, code-splitting, lazy-loading, tauri, signing, authenticode, nsis, msi]

requires:
  - phase: 06-interop-polish
    provides: unsigned MSI/NSIS installers (06-03)
  - phase: 07-editor-fidelity
    provides: stable editor (round-trip fix)
provides:
  - Code-split bundle (react/editor chunks) + lazy-loaded TipTap editor
  - Self-signed Authenticode signing pipeline for MSI + NSIS
  - docs/signing.md (create/find/swap/verify cert)
affects: [next-milestone]

tech-stack:
  added: []
  patterns: ["vite manualChunks vendor split", "React.lazy + Suspense for heavy editor", "Tauri bundle.windows.certificateThumbprint signing"]

key-files:
  created: [docs/signing.md]
  modified: [vite.config.ts, src/components/EditorPane.tsx, src/App.css, src-tauri/tauri.conf.json]

key-decisions:
  - "Lazy-load Editor so TipTap (598kB) is off the entry chunk"
  - "manualChunks: react vendor + editor(tiptap/prosemirror/markdown) chunks"
  - "Self-signed cert via store thumbprint in tauri.conf (documented, machine-specific)"

patterns-established:
  - "Signing = self-signed thumbprint now; real OV/EV cert later just swaps the thumbprint"

duration: ~20min (incl. signed release build)
started: 2026-07-09
completed: 2026-07-09
---

# Phase 8 Plan 01: Build Hardening Summary

**Split the bundle (entry 829kB → 37.6kB, TipTap editor lazy-loaded on note-open) and signed the MSI + NSIS installers with a self-signed Authenticode cert via a documented, reproducible pipeline.**

## Performance

| Metric | Value |
|--------|-------|
| Duration | ~20 min (incl. ~3.5min signed release build) |
| Started | 2026-07-09 |
| Completed | 2026-07-09 |
| Tasks | 3 of 3 (2 auto + 1 human-verify) |
| Files modified | 5 (1 created, 4 modified) |

## Acceptance Criteria Results

| Criterion | Status | Notes |
|-----------|--------|-------|
| AC-1: Bundle split into chunks | Pass | entry 37.6kB, react 192kB, editor 598kB (was single ~829kB) |
| AC-2: Editor lazy-loaded | Pass | React.lazy + Suspense; TipTap chunk loads on note-open |
| AC-3: Installers signed | Pass | MSI + NSIS signed; Get-AuthenticodeSignature → SignerCertificate CN=UniNotes |
| AC-4: Signing documented | Pass | docs/signing.md: create/find/swap/verify |
| AC-5: No regressions | Pass | Human-verify: install + lazy-load + all prior features OK; build green |

## Accomplishments

- Entry chunk cut ~22× (829kB → 37.6kB); heavy TipTap/prosemirror (598kB) deferred to on-demand load — meaningfully faster startup
- Established the Windows code-signing pipeline (self-signed) — MSI + NSIS both Authenticode-signed
- Documented cert lifecycle so a real OV/EV cert is a drop-in thumbprint swap

## Files Created/Modified

| File | Change | Purpose |
|------|--------|---------|
| `vite.config.ts` | Modified | build.rollupOptions manualChunks (react + editor) |
| `src/components/EditorPane.tsx` | Modified | Editor via React.lazy + Suspense fallback |
| `src/App.css` | Modified | `.editor-loading` Suspense fallback style (minor scope add) |
| `src-tauri/tauri.conf.json` | Modified | bundle.windows: certificateThumbprint/digestAlgorithm/timestampUrl |
| `docs/signing.md` | Created | Signing pipeline docs |

## Decisions Made

| Decision | Rationale | Impact |
|----------|-----------|--------|
| Lazy-load Editor | TipTap is the bundle's bulk; not needed until a note opens | Tiny entry chunk; brief "Loading editor…" on first open |
| manualChunks split | Vendor caching + smaller entry | 3 stable chunks |
| Self-signed thumbprint in config | Proves pipeline; real cert = thumbprint swap | Machine-specific; documented; SmartScreen still warns |
| Keep version 0.1.0 for this build | Version bump belongs to milestone completion | Installers labeled 0.1.0; bump to 0.2.0 at /paul:complete-milestone |

## Deviations from Plan

### Summary

| Type | Count | Impact |
|------|-------|--------|
| Auto-fixed | 0 | — |
| Scope additions | 1 | `.editor-loading` CSS (trivial) |
| Deferred | 0 | — |

**Total impact:** Followed plan. One trivial add: a style for the Suspense fallback so it isn't unstyled. Both signing targets succeeded on first configured build.

## Issues Encountered

| Issue | Resolution |
|-------|------------|
| Get-AuthenticodeSignature Status = UnknownError | Expected — self-signed cert not in Trusted Root; signature is valid + signer correct (CN=UniNotes). Documented in signing.md. |

## Next Phase Readiness

**Ready:**
- v0.2 Hardening scope fully delivered (fidelity + bundle + signed installers)
- Ready for milestone transition + completion

**Concerns:**
- editor chunk still 598kB (lazy) — acceptable; deeper split possible later
- Self-signed → no SmartScreen trust (real cert = future milestone)
- ISSUE-004 open (cosmetic)

**Blockers:** None

---
*Phase: 08-build-hardening, Plan: 01*
*Completed: 2026-07-09*
