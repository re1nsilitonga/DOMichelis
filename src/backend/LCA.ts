import { DOMNode } from "./Tree";
import { TreeSearch } from "./TreeSearch";

// Menghitung depth node dari root berdasarkan parent pointer.
export function getNodeDepth(node: DOMNode | null): number {
  let depth = 0;
  let cursor = node;

  while (cursor && cursor.parent) {
    depth += 1;
    cursor = cursor.parent;
  }

  return depth;
}

function getRoot(node: DOMNode): DOMNode {
  let root = node;
  while (root.parent) {
    root = root.parent;
  }
  return root;
}

function buildBinaryLiftTable(root: DOMNode): {
  up: Map<DOMNode, (DOMNode | null)[]>;
  maxpow: number;
} {
  const nodes = TreeSearch.traverseDFS(root);
  const maxpow = Math.ceil(Math.log2(Math.max(nodes.length, 1)));
  const up = new Map<DOMNode, (DOMNode | null)[]>();

  for (const node of nodes) {
    const row: (DOMNode | null)[] = Array(maxpow + 1).fill(null);
    row[0] = node.parent;
    up.set(node, row);
  }

  for (let pow = 1; pow <= maxpow; pow++) {
    for (const node of nodes) {
      const row = up.get(node);
      if (!row) {
        continue;
      }

      const half = row[pow - 1];
      const halfRow = half ? up.get(half) : null;
      row[pow] = halfRow ? halfRow[pow - 1] : null;
    }
  }

  return { up, maxpow };
}

function liftNodeByBinary(
  node: DOMNode | null,
  distance: number,
  up: Map<DOMNode, (DOMNode | null)[]>,
  maxpow: number,
): DOMNode | null {
  let res = node;

  for (let pow = maxpow; pow >= 0; pow--) {
    if (!res) {
      break;
    }

    if ((distance & (1 << pow)) === 0) {
      continue;
    }

    const row = up.get(res);
    res = row ? row[pow] : null;
  }

  return res;
}

// Mencari Lowest Common Ancestor paling sederhana tanpa preprocessing.
export function findLCA(
  firstNode: DOMNode | null,
  secondNode: DOMNode | null,
): DOMNode | null {
  if (!firstNode || !secondNode) {
    return null;
  }

  const firstRoot = getRoot(firstNode);
  const secondRoot = getRoot(secondNode);
  if (firstRoot !== secondRoot) {
    return null;
  }

  const { up, maxpow } = buildBinaryLiftTable(firstRoot);

  let leftNode: DOMNode | null = firstNode;
  let rightNode: DOMNode | null = secondNode;
  let leftDepth = getNodeDepth(leftNode);
  let rightDepth = getNodeDepth(rightNode);

  if (leftDepth > rightDepth) {
    leftNode = liftNodeByBinary(leftNode, leftDepth - rightDepth, up, maxpow);
    leftDepth = rightDepth;
  } else if (rightDepth > leftDepth) {
    rightNode = liftNodeByBinary(rightNode, rightDepth - leftDepth, up, maxpow);
    rightDepth = leftDepth;
  }

  while (leftNode && rightNode && leftNode !== rightNode) {
    leftNode = leftNode.parent;
    rightNode = rightNode.parent;
  }

  return leftNode && rightNode && leftNode === rightNode ? leftNode : null;
}
