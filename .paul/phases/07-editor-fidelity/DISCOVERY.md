---
phase: 07-editor-fidelity
topic: ISSUE-001 — table/image markdown round-trip loss cases + fix options
depth: standard
confidence: MEDIUM-HIGH
created: 2026-07-09
---

# Discovery: ISSUE-001 — Table/Image Markdown Round-Trip Fidelity

**Recommendation:** Enable `Markdown.configure({ html: true })` (currently `false`) as the core fix — this restores the *dropped-content* cases via tiptap-markdown's HTML fallback while simple tables keep emitting clean GFM pipe tables. Add small custom serialize tweaks only if image-attribute or in-cell line-break loss matters. Lead the plan with an empirical round-trip test note to measure exactly what our content breaks on.

**Confidence:** MEDIUM-HIGH — root cause and library behavior confirmed against tiptap-markdown v0.9.0 tagged source + tracked GitHub issues. The one unverified variable is *which* specific loss case our real notes hit (depends on table shape + the `html` flag), which the plan's first task will measure directly.

## Objective

Before planning the fix, learn:
- What exactly loses fidelity in table/image round-trip through our stack?
- Is it a hard library limitation or a config problem?
- What are the fix options and their costs?

## Current Config (root of the problem)

`src/components/Editor.tsx`:
```
TableKit.configure({ table: { resizable: true } }),
Image.configure({ inline: false }),
Markdown.configure({ html: false, transformPastedText: true }),
```
Stack: TipTap v3.27 + tiptap-markdown 0.9.0 (→ prosemirror-markdown ^1.11 for serialize, markdown-it ^14 for parse). Content stored as markdown; export/import writes/reads it verbatim (06-01).

## Findings — exact loss cases

tiptap-markdown 0.9.0 **does** ship a table serializer (`nodes/table.js`) that branches:

| Case | Behavior | Round-trips? |
|------|----------|--------------|
| Simple table (dedicated `tableHeader` first row, 1 child/cell, no span) | → GFM pipe table | ✅ Yes |
| Headerless table (first row is `tableCell`, e.g. pasted from Excel/HTML) | → HTML fallback | ❌ **Lost** with `html:false` |
| Merged cells (colspan/rowspan) | → HTML fallback (GFM can't express) | ❌ **Lost** with `html:false` |
| Multi-block cell (cell has >1 child) | → HTML fallback | ❌ **Lost** with `html:false` |
| Line break inside a cell (`<br>`/hardBreak) | serialized as a space | ⚠️ Degraded (even with html:true) |
| Image `![alt](src "title")` | prosemirror-markdown default serializer | ✅ alt/src/title survive |
| Image extra attrs (width/height/class/data-*) | not expressible in md image syntax | ❌ Dropped |

**Key mechanism:** every "HTML fallback" path requires `html: true` on the Markdown extension. With our current `html: false`, those tables can't be represented at all → dropped (the classic `[table]` / empty symptom). Simple tables with a header row already round-trip fine today.

## Fix Options

### Option A: Enable `html: true` (minimal)
- **Source:** tiptap-markdown v0.9.0 `serialize/state.js` + `nodes/table.js` fallback path.
- **Pros:** One-line-ish change; restores the *dropped* headerless/merged/multi-block tables (as embedded HTML) and lets image extra-attrs be preserved via HTML; simple tables still emit clean GFM. Low effort, low risk. Must also confirm markdown-it parse side accepts HTML (it does when html enabled).
- **Cons:** `.md` files contain embedded HTML `<table>` blocks for complex tables — valid CommonMark but less portable to strict-GFM renderers; minor: importing arbitrary .md now parses embedded HTML (local-first single-user → low security concern).

### Option B: Custom per-node serialize/parse specs
- **Source:** tiptap-markdown `getMarkdownSpec` / per-extension `storage.markdown`.
- **Pros:** Can fix in-cell hardBreak (emit `<br>` not space) and force HTML only for images that actually have extra attrs. Full control.
- **Cons:** GFM *still* can't do merged/multi-block cells → HTML fallback unavoidable, so this is A + polish, not a replacement. Maintaining serializer code on an upstream package now deprecated.

### Option C: Migrate to official `@tiptap/extension-markdown`
- **Source:** tiptap-markdown README deprecation notice ("prefer the official extension, Tiptap 3.7.0+"); we're already on 3.27, so it's available.
- **Pros:** Maintained, official, documented table support.
- **Cons:** Same GFM structural limits (docs: "one child node per cell"; #7731 hardBreak loss). Swapping the serialization lib mid-milestone is churn/risk for a *hardening* pass. Better as its own future task.

### Option D: Store HTML canonical — REJECTED
Violates "content stored as markdown" (core interop value from PROJECT.md). Not pursued.

## Comparison

| Criteria | A (html:true) | B (custom specs) | C (official ext) |
|----------|---------------|------------------|------------------|
| Effort | Low | Medium | Medium-High |
| Fixes dropped tables | ✅ | ✅ (via A) | ✅ |
| Fixes hardBreak-in-cell | ❌ | ✅ | ❌ |
| Preserves image attrs | ✅ (HTML) | ✅ (targeted) | ~ |
| New risk | Minimal | Low | Lib swap |
| Markdown portability | ~ (HTML blocks) | ~ | ~ |

## Recommendation

**Choose Option A (enable `html: true`) as the core fix, plus targeted Option-B tweaks if measurement shows they matter.**

**Rationale:** The worst symptom — tables *disappearing* — is purely caused by `html: false` blocking the fallback. Flipping it recovers all structural cases (simple → GFM, complex → HTML) with minimal risk, and preserves image attributes. GFM genuinely cannot express merged/multi-block cells, so embedded HTML for those is the correct maximum-fidelity answer, not a workaround to avoid.

**Caveats:**
- In-cell line breaks still degrade unless a custom `tableCell` serialize spec is added (Option B) — decide based on whether users put `<br>` in cells.
- `.md` exports gain embedded HTML for complex tables — acceptable, but document it.
- Verify markdown-it parse round-trips the emitted HTML back to the same nodes.

## Open Questions

- Which loss case do our *actual* notes hit most? — Impact: medium → **resolve empirically in plan task 1** (build a round-trip test note: simple table, headerless table, merged cell, image+size, `<br>` in cell; diff before/after with html:false vs true).
- Do we care about in-cell `<br>`? — Impact: low-medium → gates whether Option-B tableCell spec is in scope.
- Is embedded-HTML-in-.md acceptable to the product? — Impact: low (single-user local interop) — recommend yes, documented.

## Quality Report

**Sources consulted (via research subagent, 2026-07-09):**
- tiptap-markdown v0.9.0 tagged source (aguingand/tiptap-markdown): `nodes/table.js`, `nodes/image.js`, `serialize/state.js`, `package.json` (prosemirror-markdown ^1.11.1, markdown-it ^14)
- Issue #81 "Pasting table works only visually" (2024-11-27) — headerless tables degrade
- ueberdosis/tiptap #5750 "Tables not correctly converted to Markdown" (2024-10-22) — `[table]` symptom
- ueberdosis/tiptap #7731 — table cell `<br>` lost
- Official Tiptap Markdown docs — tables "only one child node per cell"

**Verified:** table serializer branch conditions (header row / single-child / no-span); HTML fallback requires `html:true`; image serializer emits alt/src/title; prosemirror-markdown under the hood.

**Assumptions (not line-verified):** exact code path emitting literal `[table]`; #7731 (filed vs official ext) applies identically to 0.9.0 by code inspection; our specific failing content — to be measured in plan.

---
*Discovery completed: 2026-07-09*
*Confidence: MEDIUM-HIGH*
*Ready for: /paul:plan 07*
