# Changes

## 0.2.0 · 15 December 2026

Added a combined-tree path review for Unicode, case and file-versus-directory collisions.

If one side moves readme to manual while the other adds manual/start, the file would obstruct the new directory.

Added a preflight table for noncanonical path spellings in the base and both edited manifests.

Paths with repeated separators, dot segments, parent traversal and a Windows drive name trigger four review rows. A canonical relative name is left alone.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Reconstruct conflicting edits, moves and removals from three independent directory manifests. Includes offline editing, example inputs, CLI, result exports and automated checks.
