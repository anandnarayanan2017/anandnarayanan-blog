// Copy each column's header text onto its body cells as data-label, so a
// table inside <div class="table-cards"> can show one card per row on narrow
// screens, with the column name above each value (see global.css).
const text = (node) =>
  node.type === "text" ? node.value : (node.children ?? []).map(text).join("");

const children = (node, tag) => (node.children ?? []).filter((c) => c.type === "element" && c.tagName === tag);

function label(table) {
  const head = children(table, "thead")[0];
  const headRow = head && children(head, "tr")[0];
  if (!headRow) return;
  const names = children(headRow, "th").map((th) => text(th).trim());
  for (const body of children(table, "tbody")) {
    for (const tr of children(body, "tr")) {
      children(tr, "td").forEach((td, i) => {
        if (names[i]) td.properties = { ...td.properties, dataLabel: names[i] };
      });
    }
  }
}

function walk(node) {
  if (node.type === "element" && node.tagName === "table") label(node);
  for (const c of node.children ?? []) walk(c);
}

export default function rehypeTableLabels() {
  return (tree) => walk(tree);
}
