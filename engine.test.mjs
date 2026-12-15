import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("move plus edit", () => {
  const x = structuredClone(example);
  assert.equal(analyze(x).review[0].action, "combine move and edit manually");
});
test("two copies", () => {
  const x = structuredClone(example);
  x.left.push({ path: "second", hash: "v1" });
  assert.equal(analyze(x).review[0].left, "ambiguous");
});
test("conflicting addition", () => {
  const x = structuredClone(example);
  x.left.push({ path: "new", hash: "x" });
  x.right.push({ path: "new", hash: "y" });
  assert.equal(analyze(x).additions[0].action, "conflict");
});

test("Occupied destinations and ambiguous digests explain different inspections", () => {
  const x = structuredClone(example);
  x.right.push({ path: "manual", hash: "other" });
  assert.match(analyze(x).review[0].reason, /occupied/);
  x.left.push({ path: "copy", hash: "v1" });
  assert.match(analyze(x).review[0].reason, /digest/);
});

test("independent case-only additions conflict across trees", () => {
  const x = structuredClone(example);
  x.left.push({ path: "Docs/Guide", hash: "l" });
  x.right.push({ path: "docs/guide", hash: "r" });
  const y = analyze(x);
  assert.equal(y.portability.length, 1);
  assert.equal(y.portability[0].kind, "equivalent spelling");
});
test("a move can obstruct a nested addition", () => {
  const x = structuredClone(example);
  x.right.push({ path: "manual/start", hash: "hi" });
  assert.deepEqual(
    analyze(x).portability.map((r) => [r.path, r.other]),
    [["manual", "manual/start"]],
  );
});
test("NFC equivalence catches accented names and leaves content edits alone", () => {
  const x = structuredClone(example);
  assert.equal(analyze(x).portability.length, 0);
  x.left.push({ path: "café", hash: "a" });
  x.right.push({ path: "cafe\u0301", hash: "a" });
  assert.equal(analyze(x).portability[0].kind, "equivalent spelling");
});

test("flag noncanonical paths on all sides and never collapse the literal input", () => {
  const x = {
    base: [{ path: "a/./b", hash: "v1" }],
    left: [
      { path: "a//b", hash: "v1" },
      { path: "a/b", hash: "v2" },
    ],
    right: [
      { path: "../file", hash: "v1" },
      { path: "C:\\folder", hash: "other" },
    ],
  };
  const r = analyze(x);
  assert.deepEqual(
    r.pathReview.map((v) => v.side),
    ["base", "left", "right", "right"],
  );
  assert.match(r.pathReview[1].reasons, /empty segment/);
  assert.match(r.pathReview[2].reasons, /parent directory/);
  assert.match(r.pathReview[3].reasons, /backslash/);
  assert.equal(r.review[0].path, "a/./b");
  assert.deepEqual(analyze(example).pathReview, []);
});
