export function findCategoryById(structure, targetId) {
  if (!structure || typeof structure !== "object") {
    return null;
  }

  const roots = Array.isArray(structure)
    ? structure
    : [structure];

  const visited = new WeakSet();

  const stack = roots.map(node => ({
    node,
    path: [],
    depth: 0,
    parentId: null,
    ancestors: []
  })).reverse();

  while (stack.length > 0) {
    const current = stack.pop();
    const {
      node,
      path,
      depth,
      parentId,
      ancestors
    } = current;

    if (!node || typeof node !== "object") continue;

    if (ancestors.includes(node)) continue;
    if (visited.has(node)) continue;

    visited.add(node);

    if (node.id === targetId) {
      return {
        node,
        path: [...path, node.name].join("/"),
        depth,
        parentId,
        isLeaf: !Array.isArray(node.subcategories) ||
          node.subcategories.length === 0
      };
    }

    const children = Array.isArray(node.subcategories)
      ? node.subcategories
      : [];

    for (let i = children.length - 1; i >= 0; i--) {
      stack.push({
        node: children[i],
        path: [...path, node.name],
        depth: depth + 1,
        parentId: node.id,
        ancestors: [...ancestors, node]
      });
    }
  }

  return null;
}