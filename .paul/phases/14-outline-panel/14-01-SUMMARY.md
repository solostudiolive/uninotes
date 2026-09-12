# SUMMARY: 14-01 Outline Panel

## Phase
14 — Outline Panel

## Plan
14-01 — Outline Panel

## Date
2026-09-12

## Status
✅ COMPLETE — All tasks pre-implemented before PAUL planning

## What Was Built

### Task 1: Outline component
`src/components/Outline.tsx` — Created new component that:
- Parses H1-H6 headings from markdown content using regex (skips fenced code blocks so `# foo` inside ``` doesn't masquerade as heading)
- `cleanLabel()` strips inline markdown: `[text](url)`, inline code, bold/italic/strikethrough markers, HTML entities
- Renders indented tree with level-based hierarchy via `outline-l{level}` classes
- On click, `jumpTo()` finds matching heading in DOM by normalized text content (not DOM index) — resolves mismatch between outline's parsed order (1-6) and rendered DOM order (1-3)
- Deduplicates same-label headings via occurrence count (`occ` field)
- Includes close button (`IconClose`)

### Task 2: Integration
- `src/App.tsx`: Added `outlineOpen` state + `onToggleOutline` to EditorPane; passes `outlineWidth` from appearance; renders `<Outline>` when `!zen && outlineOpen`
- `src/components/icons.tsx`: Added `IconOutline` (indented-list glyph for toggle button)
- `src/App.css`: Added `.outline`, `.outline-head`, `.outline-title`, `.outline-nav`, `.outline-item`, `.outline-l1`-`.outline-l6`, `.outline-empty` classes

## Commits
- d8743a4 feat(heading-outline-panel + settings-modal reskin)
- f6cf258 fix(outline): jump by heading text, not DOM index
- 79dff49 feat: clean outline labels + level hierarchy styling

## Acceptance Criteria
| AC | Status |
|----|--------|
| AC-1: Outline renders headings from note content | ✅ PASS |
| AC-2: Click scrolls to heading | ✅ PASS (fixed in f6cf258) |
| AC-3: Clean labels strip markdown | ✅ PASS |
| AC-4: Close hides outline | ✅ PASS |

## Verification
- [x] Outline.tsx exists and exports default component
- [x] Outline toggle shows/hides the panel in App.tsx
- [x] Headings are clickable — jumpTo() by text match works
- [x] Clean labels: no markdown artifacts in outline
- [x] Close button hides panel
- [x] No editor/TipTap changes (boundaries respected)
