function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function bucket(rows, key) {
  let m = new Map();
  for (const r of rows) {
    let k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  }
  return m;
}
export const example = {
  base: [
    { path: "readme", hash: "v1" },
    { path: "logo", hash: "red" },
  ],
  left: [
    { path: "manual", hash: "v1" },
    { path: "logo", hash: "blue" },
  ],
  right: [
    { path: "readme", hash: "v2" },
    { path: "logo", hash: "red" },
  ],
};
export function analyze({ base, left, right }) {
  // Lexical checks only. Keep the original spelling, including suspicious segments, for comparison.
  const pathReview = [];
  let pathSegments = 0;
  for (const [side, rows] of Object.entries({ base, left, right })) {
    for (const { path } of rows) {
      const parts = path.split("/");
      pathSegments += parts.length;
      check(pathSegments <= 150000, "Too many path segments. Split the manifests by directory.");
      const reasons = [];
      if (path.startsWith("/") || /^[A-Za-z]:/.test(path)) reasons.push("root or drive");
      if (path.includes("\\")) reasons.push("backslash");
      if (parts.includes("")) reasons.push("empty segment");
      if (parts.includes(".")) reasons.push("current directory");
      if (parts.includes("..")) reasons.push("parent directory");
      if (/[\u0000-\u001f\u007f]/.test(path)) reasons.push("control character");
      if (reasons.length) pathReview.push({ side, path, reasons: reasons.join(", ") });
    }
  }
  let original = unique(base, "path"),
    hashes = bucket(base, (r) => r.hash);
  function compare(tree) {
    let paths = unique(tree, "path"),
      by = bucket(tree, (r) => r.hash),
      additions = new Map(tree.filter((r) => !original.has(r.path)).map((r) => [r.path, r.hash]));
    let changes = base.map(({ path, hash }) => {
      let current = paths.get(path);
      if (current)
        return {
          path,
          hash: current.hash,
          type: current.hash === hash ? "unchanged" : "edit",
        };
      let possible = by.get(hash) || [];
      if (hashes.get(hash).length === 1 && possible.length === 1 && additions.has(possible[0].path)) {
        additions.delete(possible[0].path);
        return { ...possible[0], type: "move" };
      }
      return {
        path: "",
        hash: "",
        type: possible.length ? "ambiguous" : "delete",
      };
    });
    return { changes, additions, paths };
  }
  for (let r of [...base, ...left, ...right]) check(r.hash.trim(), "Missing digest");
  let a = compare(left),
    b = compare(right);
  let review = base.map(({ path, hash }, i) => {
    let l = a.changes[i],
      r = b.changes[i];
    const reasons = [];
    if ([l, r].some((x) => x.type === "ambiguous")) reasons.push("digest has no unique move");
    if (l.type === "move" && b.paths.has(l.path) && r.path !== l.path)
      reasons.push("left destination occupied on right");
    if (r.type === "move" && a.paths.has(r.path) && l.path !== r.path)
      reasons.push("right destination occupied on left");
    const conflict = reasons.length > 0;
    let action = conflict
      ? "inspect"
      : l.path === r.path && l.hash === r.hash
        ? "agree"
        : l.type === "unchanged"
          ? "review right"
          : r.type === "unchanged"
            ? "review left"
            : (l.type === "move" && r.type === "edit") || (r.type === "move" && l.type === "edit")
              ? "combine move and edit manually"
              : "inspect";
    return {
      path,
      hash,
      left: l.type,
      leftPath: l.path,
      leftHash: l.hash,
      right: r.type,
      rightPath: r.path,
      rightHash: r.hash,
      action,
      reason: action === "inspect" ? reasons.join(", ") || "incompatible changes" : "",
    };
  });
  let additions = [...new Set([...a.additions.keys(), ...b.additions.keys()])].map((path) => {
    let left = a.paths.get(path)?.hash || "",
      right = b.paths.get(path)?.hash || "";
    return {
      path,
      left,
      right,
      action: left && right && left !== right ? "conflict" : "review addition",
    };
  });
  // A segment trie also finds prefix conflicts without comparing every pair of paths.
  const root = { files: new Map(), children: new Map() };
  const todo = [root],
    portability = [];
  for (const [side, tree] of [
    ["left", left],
    ["right", right],
  ])
    for (const { path } of tree) {
      let node = root;
      for (const segment of path.split("/")) {
        const key = segment.normalize("NFC").toLowerCase().normalize("NFC");
        if (!node.children.has(key)) {
          const fresh = { files: new Map(), children: new Map(), example: path, side };
          node.children.set(key, fresh);
          todo.push(fresh);
        }
        node = node.children.get(key);
      }
      node.files.set(path, node.files.has(path) ? "both" : side);
    }
  for (const node of todo) {
    if (!node.files.size) continue;
    const entries = [...node.files],
      [path, side] = entries[0];
    for (const [other, otherSide] of entries.slice(1))
      portability.push({ kind: "equivalent spelling", path, side, other, otherSide });
    if (node.children.size) {
      const witness = node.children.values().next().value;
      portability.push({
        kind: "file and directory",
        path,
        side,
        other: witness.example,
        otherSide: witness.side,
      });
    }
  }
  return { review, additions, portability, pathReview };
}
