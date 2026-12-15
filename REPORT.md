# Mirror Triage

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Reconstruct conflicting edits, moves and removals from three independent directory manifests.**

## Who would open it

A file curator renamed a folder on one copy while another editor revised the old document. A path-only comparison suggests deleting the revision.

## Check names before combining both sides

Each branch can add an apparently harmless path that conflicts with the other branch only after combining the two trees on a case-insensitive workstation. Moves make this harder, because a move consumed by the base-file comparison is no longer in the additions list.

Added a combined-tree path review for Unicode, case and file-versus-directory collisions.

Select `portability` in **Results**. Identify spellings that could share a name on another system. A file and directory warning gives one descendant to investigate. No rows means the tested spellings are distinct.

**Worked example** — If one side moves readme to manual while the other adds manual/start, the file would obstruct the new directory.

## Research and comparison

* [Git · Diff rename detection](https://git-scm.com/docs/git-diff-files) — Rename detection relies on a similarity threshold. This tool deliberately uses a narrower exact digest match to make its proposed pairings easy to audit.

* [Syncthing · Conflicting changes](https://docs.syncthing.net/users/syncing.html) — A case-only name collision can prevent synchronization on a case-insensitive device and needs a deliberate naming decision.

The current exact-name comparison protects against an occupied move target and refuses ambiguous digests. A portable-name pass should also consider the two working manifests together, including files classified as moves.

## Design and verification for version 0.2

Add a path portability review showing case and Unicode-equivalent spellings and file-versus-directory collisions across the two sides. Identify the specific paths and side of each conflict so the operator can choose a replacement name before combining.

Group path segments after canonical Unicode normalization and lowercasing. Check actual files against matching normalized names and prefixes. Emit each risky group with original names and provenance. Avoid generating all pair combinations for a large collision class. Keep digest-based review separate from hypothetical cross-platform hazards.

**Check this case** — Add Docs/Guide to the left and docs/guide to the right. They have separate additions but one shared portability warning. A left file manual and a right file manual/start also conflict. Identically named files with ordinary content edits continue through the existing comparison.

Name folding varies by operating system. Treat the results as conservative cross-tree checks. A path that the operator ultimately deletes might never coexist with its conflicting counterpart.

**Implementation limits** — Paths use forward slashes and NFC lowercase comparison. Filesystem rules vary and some proposed deletions can resolve a warning.

## Follow-up review

Added a preflight table for noncanonical path spellings in the base and both edited manifests.

Check pathReview before acting on the merge. Correct suspicious separators and parent segments in the source exports, then compare again. Original path text is retained.

**Regression case** — Paths with repeated separators, dot segments, parent traversal and a Windows drive name trigger four review rows. A canonical relative name is left alone.

The review is lexical. It cannot resolve symbolic links, volume-specific naming rules or the actual location of any file. The three manifests share a 150,000-segment limit.

## Alternate example · The rename destination is occupied

Add an unrelated manual file on the right. It collides with the left rename, changing the readme decision to inspect and creating a destination conflict.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `review` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Check the inspection reason before combining a move and an edit. A digest shared by several files cannot identify the intended destination by itself.

## Why build a separate tool

Pair content moves with edits on the other side. Preserve original paths and hashes for review before any files change.

Try that task with [syncthing/syncthing](https://github.com/syncthing/syncthing) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`file reconciliation stars:>=1000`](https://github.com/search?type=repositories&q=file+reconciliation+stars%3A%3E%3D1000) returned 1 of up to 12 leads. [`three way sync stars:1..999`](https://github.com/search?type=repositories&q=three+way+sync+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`base`** — path is an original relative name and hash is a content identifier.

* **`left`** — path and hash describe one edited tree.

* **`right`** — path and hash describe the other edited tree.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Index paths and digest multiplicities in all trees. Infer a move only when a missing path has a unique unambiguous new counterpart. Compare each side with the base for deletion, edit, move or unchanged content. Classify conflicts and separately reconcile new paths.

## What to do with the result

Review proposed actions with original paths and hashes retained as a reversal reference. Check contested destinations and try a confirmed rename before acting.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`base`** — `path` (string), `hash` (string)

* **`left`** — `path` (string), `hash` (string)

* **`right`** — `path` (string), `hash` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`review`** · 2 → 2 rows. `path`, `hash`, `left`, `leftPath`, `leftHash`, `right`, `rightPath`, `rightHash`, `action`, `reason`.

* **`additions`** · 0 → 1 rows. `path`, `left`, `right`, `action`.

* **`portability`** · 0 → 0 rows. Empty in both examples.

* **`pathReview`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Manifests provide no file bytes. Ambiguous copies and simultaneous rename plus edits require inspection. This application does not modify or restore files.

## Acceptance cases

Move versus edit preserves both facts. Repeated digests must not imply a certain rename. A same-name addition with different content conflicts.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Move plus edit
* Two copies
* Conflicting addition
* Occupied destinations and ambiguous digests explain different inspections
* Independent case-only additions conflict across trees
* A move can obstruct a nested addition
* NFC equivalence catches accented names and leaves content edits alone
* Flag noncanonical paths on all sides and never collapse the literal input

## Pilot before broader release

Compare move recognition and overlooked edits against a manually labeled copy of a folder.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
