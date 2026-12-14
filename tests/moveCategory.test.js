
import test from "node:test";
import assert from "node:assert/strict";

import {
  moveCategory,
  DomainError
} from "../src/index.js";

function createTree() {
  return {
    id: 1,
    name: "Root",
    active: true,
    subcategories: [
      {
        id: 2,
        name: "Parent A",
        active: true,
        subcategories: [
          {
            id: 3,
            name: "Child",
            active: true,
            subcategories: []
          }
        ]
      },
      {
        id: 4,
        name: "Parent B",
        active: true,
        subcategories: []
      }
    ]
  };
}

test("mueve una categoría correctamente", () => {
  const tree = createTree();

  const updated = moveCategory(tree, 3, 4);

  assert.equal(
    updated.subcategories[1].subcategories[0].id,
    3
  );

  assert.equal(
    tree.subcategories[0].subcategories[0].id,
    3
  );

  assert.equal(
    updated.subcategories[0].subcategories.length,
    0
  );
});

test("no permite mover una categoría debajo de sí misma", () => {
  const tree = createTree();

  assert.throws(
    () => moveCategory(tree, 2, 2),
    error => error.code === "CIRCULAR_MOVE"
  );
});

test("no permite mover una categoría debajo de un descendiente", () => {
  const tree = createTree();

  assert.throws(
    () => moveCategory(tree, 2, 3),
    error => error.code === "CIRCULAR_MOVE"
  );
});

test("no permite mover la raíz", () => {
  const tree = createTree();

  assert.throws(
    () => moveCategory(tree, 1, 4),
    error => error.code === "ROOT_MOVE_NOT_ALLOWED"
  );
});

test("rechaza un padre inexistente", () => {
  const tree = createTree();

  assert.throws(
    () => moveCategory(tree, 3, 999),
    error => error.code === "PARENT_NOT_FOUND"
  );
});

test("rechaza estructuras inválidas", () => {
  const tree = createTree();

  tree.subcategories.push(null);

  assert.throws(
    () => moveCategory(tree, 3, 4),
    error => error.code === "INVALID_TREE"
  );
});
