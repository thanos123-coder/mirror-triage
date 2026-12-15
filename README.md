# Mirror Triage

Reconstruct conflicting edits, moves and removals from three independent directory manifests.

A file curator renamed a folder on one copy while another editor revised the old document. A path-only comparison suggests deleting the revision.

## Check names before combining both sides

Added a combined-tree path review for Unicode, case and file-versus-directory collisions. If one side moves readme to manual while the other adds manual/start, the file would obstruct the new directory.

Added a preflight table for noncanonical path spellings in the base and both edited manifests.

![Mirror Triage offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `portability` in Results. Identify spellings that could share a name on another system. A file and directory warning gives one descendant to investigate. No rows means the tested spellings are distinct.

Check pathReview before acting on the merge. Correct suspicious separators and parent segments in the source exports, then compare again. Original path text is retained.

Paths use forward slashes and NFC lowercase comparison. Filesystem rules vary and some proposed deletions can resolve a warning. The review is lexical. It cannot resolve symbolic links, volume-specific naming rules or the actual location of any file. The three manifests share a 150,000-segment limit.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**The rename destination is occupied** — Add an unrelated manual file on the right. It collides with the left rename, changing the readme decision to inspect and creating a destination conflict.

Choose **Compare examples** to load the second case and inspect `review`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Check the inspection reason before combining a move and an edit. A digest shared by several files cannot identify the intended destination by itself.

## Input reference

- **`base`** · path is an original relative name and hash is a content identifier.
  
  Headers — `path`, `hash`
- **`left`** · path and hash describe one edited tree.
  
  Headers — `path`, `hash`
- **`right`** · path and hash describe the other edited tree.
  
  Headers — `path`, `hash`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `review` · 2 sample rows
- `additions` · 0 sample rows
- `portability` · 0 sample rows
- `pathReview` · 0 sample rows

First row of `review` from the included example

```json
{
  "path": "readme",
  "hash": "v1",
  "left": "move",
  "leftPath": "manual",
  "leftHash": "v1",
  "right": "edit",
  "rightPath": "readme",
  "rightHash": "v2",
  "action": "combine move and edit manually",
  "reason": ""
}
```

Review proposed actions with original paths and hashes retained as a reversal reference. Check contested destinations and try a confirmed rename before acting.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv review
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace base=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `mirror-triage --demo`. Remove it with `npm uninstall --global mirror-triage`.

## Method and limits

Index paths and digest multiplicities in all trees. Infer a move only when a missing path has a unique unambiguous new counterpart. Compare each side with the base for deletion, edit, move or unchanged content. Classify conflicts and separately reconcile new paths.

Manifests provide no file bytes. Ambiguous copies and simultaneous rename plus edits require inspection. This application does not modify or restore files.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
