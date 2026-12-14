
import test from "node:test";
import assert from "node:assert/strict";

import { getActiveLeafPaths } from "../src/index.js";

test("devuelve las rutas de hojas activas ordenadas", () => {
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
          },
          {
            id: 6,
            name: "Desktops",
            active: false,
            subcategories: []
          }
        ]
      },
      {
        id: 3,
        name: "Celulares",
        active: true,
        subcategories: []
      },
      {
        id: 4,
        name: "Accesorios",
        active: true,
        subcategories: []
      }
    ]
  };

  assert.deepEqual(getActiveLeafPaths(tree), [
    "Electrónica/Accesorios",
    "Electrónica/Celulares",
    "Electrónica/Computadoras/Laptops"
  ]);
});

test("no devuelve hojas cuyos ancestros están inactivos", () => {
  const tree = {
    id: 1,
    name: "Root",
    active: false,
    subcategories: [
      {
        id: 2,
        name: "Child",
        active: true,
        subcategories: []
      }
    ]
  };

  assert.deepEqual(getActiveLeafPaths(tree), []);
});

test("maneja ciclos sin entrar en loop infinito", () => {
  const root = {
    id: 1,
    name: "Root",
    active: true,
    subcategories: []
  };

  root.subcategories.push(root);

  assert.deepEqual(getActiveLeafPaths(root), []);
});
