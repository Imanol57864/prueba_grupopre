
import { DomainError } from "../errors/DomainError.js";
import { analyzeTree } from "./analyzeTree.js";

function findNode(structure, targetId) {
  const roots = Array.isArray(structure)
    ? structure
    : [structure];

  const stack = roots.map(node => ({
    node,
    parent: null
  }));

  const visited = new WeakSet();

  while (stack.length) {
    const { node, parent } = stack.pop();

    if (!node || typeof node !== "object") continue;
    if (visited.has(node)) continue;

    visited.add(node);

    if (node.id === targetId) {
      return { node, parent };
    }

    if (Array.isArray(node.subcategories)) {
      for (const child of node.subcategories) {
        stack.push({ node: child, parent: node });
      }
    }
  }

  return null;
}

function isDescendant(node, targetId) {
  const stack = [...node.subcategories];
  const visited = new WeakSet();

  while (stack.length) {
    const current = stack.pop();

    if (!current || typeof current !== "object") continue;
    if (visited.has(current)) continue;

    visited.add(current);

    if (current.id === targetId) return true;

    if (Array.isArray(current.subcategories)) {
      stack.push(...current.subcategories);
    }
  }

  return false;
}

// Clonación profunda iterativa.
// Evita desbordamientos de pila en árboles muy profundos.
function cloneTree(structure) {
  if (Array.isArray(structure)) {
    const clonedRoots = [];
    const stack = [];

    for (const node of structure) {
      if (!node || typeof node !== "object") {
        clonedRoots.push(node);
        continue;
      }

      const clone = { ...node, subcategories: [] };
      clonedRoots.push(clone);
      stack.push([node, clone]);
    }

    while (stack.length) {
      const [original, cloned] = stack.pop();

      for (const child of original.subcategories) {
        const childClone = {
          ...child,
          subcategories: []
        };

        cloned.subcategories.push(childClone);
        stack.push([child, childClone]);
      }
    }

    return clonedRoots;
  }

  const root = {
    ...structure,
    subcategories: []
  };

  const stack = [[structure, root]];

  while (stack.length) {
    const [original, cloned] = stack.pop();

    for (const child of original.subcategories) {
      const childClone = {
        ...child,
        subcategories: []
      };

      cloned.subcategories.push(childClone);
      stack.push([child, childClone]);
    }
  }

  return root;
}

export function moveCategory(structure, categoryId, newParentId) {
  if (!structure || typeof structure !== "object") {
    throw new DomainError(
      "La estructura no es válida.",
      "INVALID_STRUCTURE"
    );
  }

  const analysis = analyzeTree(structure);

  if (analysis.anomalies.length > 0) {
    throw new DomainError(
      "No se puede mover una categoría: la estructura contiene anomalías.",
      "INVALID_TREE"
    );
  }

  const category = findNode(structure, categoryId);
  const newParent = findNode(structure, newParentId);

  if (!category) {
    throw new DomainError(
      "La categoría que deseas mover no existe.",
      "CATEGORY_NOT_FOUND"
    );
  }

  if (!category.parent) {
    throw new DomainError(
      "No se permite mover la categoría raíz.",
      "ROOT_MOVE_NOT_ALLOWED"
    );
  }

  if (!newParent) {
    throw new DomainError(
      "El nuevo padre no existe.",
      "PARENT_NOT_FOUND"
    );
  }

  if (categoryId === newParentId ||
      isDescendant(category.node, newParentId)) {
    throw new DomainError(
      "No se puede mover una categoría debajo de sí misma o de sus descendientes.",
      "CIRCULAR_MOVE"
    );
  }

  const clonedTree = cloneTree(structure);

  const clonedCategory = findNode(clonedTree, categoryId);
  const clonedParent = findNode(clonedTree, newParentId);

  // Eliminar del padre anterior.
  const oldChildren = clonedCategory.parent.subcategories;

  const index = oldChildren.findIndex(
    child => child.id === categoryId
  );

  if (index === -1) {
    throw new DomainError(
      "No fue posible localizar la categoría en su padre.",
      "CATEGORY_DETACH_FAILED"
    );
  }

  const [movedNode] = oldChildren.splice(index, 1);

  // Insertar al final del nuevo padre.
  clonedParent.node.subcategories.push(movedNode);

  return clonedTree;
}
