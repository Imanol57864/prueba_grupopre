
import test from "node:test";
import assert from "node:assert/strict";

// main functions file
import { analyzeTree } from "../src/index.js";

test("detecta IDs duplicados y nodos nulos", () => {
  const tree = {
    id: 1,
    name: "Root",
    active: true,
    subcategories: [
      {
        id: 2,
        name: "Child A",
        active: true,
        subcategories: []
      },
      {
        id: 2,
        name: "Child B",
        active: false,
        subcategories: []
      },
      null
    ]
  };

  const result = analyzeTree(tree);

  const codes = result.anomalies.map(
    anomaly => anomaly.code
  );

  assert.ok(codes.includes("DUPLICATE_ID"));
  assert.ok(codes.includes("NULL_CHILD"));

  assert.equal(result.totalValidNodes, 3);
  assert.equal(result.activeNodes, 2);
  assert.equal(result.inactiveNodes, 1);
});

test("detecta referencias circulares", () => {
  const root = {
    id: 1,
    name: "Root",
    active: true,
    subcategories: []
  };

  root.subcategories.push(root);

  const result = analyzeTree(root);

  assert.ok(
    result.anomalies.some(
      anomaly => anomaly.code === "CYCLE_DETECTED"
    )
  );
});

test("detecta nombres inválidos", () => {
  const tree = {
    id: 1,
    name: "Root",
    active: true,
    subcategories: [
      {
        id: 2,
        name: "   ",
        active: true,
        subcategories: []
      }
    ]
  };

  const result = analyzeTree(tree);

  assert.ok(
    result.anomalies.some(
      anomaly => anomaly.code === "INVALID_NAME"
    )
  );
});

test("calcula la profundidad máxima", () => {
  const tree = {
    id: 1,
    name: "A",
    active: true,
    subcategories: [
      {
        id: 2,
        name: "B",
        active: true,
        subcategories: [
          {
            id: 3,
            name: "C",
            active: true,
            subcategories: []
          }
        ]
      }
    ]
  };

  assert.equal(analyzeTree(tree).maxDepth, 2);
});
