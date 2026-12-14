/* getActiveLeafPaths */

// result -> ("Electrónica/Accesorios", "Electrónica/Celulares", "Electrónica/Computadoras/Laptops")

export function getActiveLeafPaths(structure) {

  // hard json object validation for starting structure
  if (!structure || typeof structure !== "object") {
    return [];
  }

  // hard array validation for roots
  const roots = Array.isArray(structure)
    ? structure
    : [structure];

  // result
  const paths = [];

  const stack = roots.map(node => ({
    node,
    path: [],
    ancestors: new WeakSet()
  })).reverse();

  // gather paths
  for (let item in stack) {
    console.log("hi!", item)
  }

  while (stack.length > 0) {
    const current = stack.pop();
    const { node, path, ancestors } = current;

    if (!node || typeof node !== "object") continue;
    if (ancestors.has(node)) continue;
    if (node.active !== true) continue;
    if (typeof node.name !== "string" || !node.name.trim()) continue;

    const currentPath = [...path, node.name.trim()];
    const children = Array.isArray(node.subcategories)
      ? node.subcategories
      : [];

    if (children.length === 0) {
      paths.push(currentPath.join("/"));
      continue;
    }

    const nextAncestors = new WeakSet();

    // WeakSet no es iterable: reconstruimos los ancestros
    // mediante el conjunto de referencias del camino.
    for (const ancestor of path._references ?? []) {
      nextAncestors.add(ancestor);
    }

    nextAncestors.add(node);

    const nextPath = [...currentPath];
    nextPath._references = [
      ...(path._references ?? []),
      node
    ];

    for (let i = children.length - 1; i >= 0; i--) {
      stack.push({
        node: children[i],
        path: nextPath,
        ancestors: nextAncestors
      });
    }
  }

  return paths.sort((a, b) => a.localeCompare(b, "es"));
}