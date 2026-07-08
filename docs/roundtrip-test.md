# Round-trip fidelity fixture (ISSUE-001)

Import this note, then export it and re-import the export. Every construct below must survive.

## 1. Simple header-row table (→ GFM pipe)

| Feature | Status | Notes |
| --- | --- | --- |
| Tables | Fixed | GFM pipe |
| Images | OK | inline url |

## 2. Headerless table (→ HTML fallback)

<table>
  <tbody>
    <tr><td>alpha</td><td>beta</td></tr>
    <tr><td>gamma</td><td>delta</td></tr>
  </tbody>
</table>

## 3. Merged cells — colspan/rowspan (→ HTML fallback)

<table>
  <tbody>
    <tr><td colspan="2">spans two columns</td></tr>
    <tr><td>left</td><td>right</td></tr>
  </tbody>
</table>

## 4. Image

![a kitten](https://placekitten.com/200/120)

## 5. In-cell line break

| Col | Multi-line cell |
| --- | --- |
| row | line one<br>line two |

---

Expected after round-trip: table 1 stays GFM pipe; tables 2 and 3 survive as HTML with structure intact; the image renders; the in-cell line break is preserved (not collapsed to a space).
