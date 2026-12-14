export function analyzeTree(structure) {
  const roots = Array.isArray(structure)
    ? structure
    : [structure];

  const report = {
    activeLeafPaths: [],
    totalValidNodes: 0,
    activeNodes: 0,
    inactiveNodes: 0,
    maxDepth: 0,
    anomalies: []
  };

  const ids = new Map();
  const visited = new WeakSet();

  const stack = roots.map(node => ({
    node,
    path: [],
    depth: 0,
    ancestors: []
  })).reverse();

  function addAnomaly(code, node, path, detail) {
    report.anomalies.push({
      code,
      id: node && typeof node === "object"
        ? node.id ?? null
        : null,
      path: path.join("/"),
      detail
    });
  }

  while (stack.length > 0) {
    const current = stack.pop();

    const {
      node,
      path,
      depth,
      ancestors
    } = current;

    if (node === null || node === undefined) {
      addAnomaly(
        "NULL_CHILD",
        null,
        path,
        "Se encontró un nodo nulo o undefined."
      );
      continue;
    }

    if (typeof node !== "object" || Array.isArray(node)) {
      addAnomaly(
        "INVALID_NODE",
        null,
        path,
        "El nodo debe ser un objeto."
      );
      continue;
    }

    if (ancestors.includes(node) || visited.has(node)) {
      addAnomaly(
        "CYCLE_DETECTED",
        node,
        path,
        "Se detectó una referencia circular o un objeto reutilizado."
      );
      continue;
    }

    visited.add(node);

    const currentPath = [...path];

    if (node.id === undefined ||
        node.id === null ||
        !["string", "number"].includes(typeof node.id) ||
        (typeof node.id === "string" && !node.id.trim()) ||
        (typeof node.id === "number" && !Number.isFinite(node.id))) {
      addAnomaly(
        "INVALID_ID",
        node,
        currentPath,
        "El ID debe ser un string o número válido."
      );
    } else if (ids.has(node.id)) {
      addAnomaly(
        "DUPLICATE_ID",
        node,
        currentPath,
        `El ID ya fue utilizado en ${ids.get(node.id)}.`
      );
    } else {
      ids.set(node.id, currentPath.join("/"));
    }

    if (typeof node.name !== "string" || !node.name.trim()) {
      addAnomaly(
        "INVALID_NAME",
        node,
        currentPath,
        "El nombre debe ser un string no vacío."
      );
    }

    const validNode =
      node.id !== undefined &&
      node.id !== null &&
      ["string", "number"].includes(typeof node.id) &&
      (typeof node.id !== "string" || !!node.id.trim()) &&
      (typeof node.id !== "number" || Number.isFinite(node.id)) &&
      typeof node.name === "string" &&
      !!node.name.trim();

    if (validNode) {
      report.totalValidNodes++;

      if (node.active === true) {
        report.activeNodes++;
      } else {
        report.inactiveNodes++;
      }
    }

    const validName =
      typeof node.name === "string" && !!node.name.trim();

    const nextPath = validName
      ? [...path, node.name.trim()]
      : path;

    report.maxDepth = Math.max(report.maxDepth, depth);

    if (!Array.isArray(node.subcategories)) {
      addAnomaly(
        "INVALID_SUBCATEGORIES",
        node,
        nextPath,
        "subcategories debe ser un array."
      );
      continue;
    }

    if (
      validName &&
      node.active === true &&
      node.subcategories.length === 0
    ) {
      // La ruta se agrega después de comprobar
      // que todos sus ancestros también están activos.
      const parentInactive = ancestors.some(
        ancestor => ancestor.active !== true
      );

      if (!parentInactive) {
        report.activeLeafPaths.push(nextPath.join("/"));
      }
    }

    for (let i = node.subcategories.length - 1; i >= 0; i--) {
      stack.push({
        node: node.subcategories[i],
        path: nextPath,
        depth: depth + 1,
        ancestors: [...ancestors, node]
      });
    }
  }

  report.activeLeafPaths.sort((a, b) =>
    a.localeCompare(b, "es")
  );

  return report;
}