
import test from "node:test";
import assert from "node:assert/strict";

import { findCategoryById } from "../src/index.js";

const tree = {
  id: 1,
  name: "Electrónica",
  active: true,
  subcategories: [
    {
      id: 2,
      name: "Computadoras",
      active: true,
      subcategories: [
        {
          id: 5,
          name: "Laptops",
          active: true,
          subcategories: []
        }
      ]
    }
  ]
};

test("encuentra una categoría y devuelve sus metadatos", () => {
  const result = findCategoryById(tree, 5);

  assert.equal(result.node.id, 5);
  assert.equal(
    result.path,
    "Electrónica/Computadoras/Laptops"
  );
  assert.equal(result.depth, 2);
  assert.equal(result.parentId, 2);
  assert.equal(result.isLeaf, true);
});

test("devuelve null cuando no existe el ID", () => {
  assert.equal(findCategoryById(tree, 999), null);
});
