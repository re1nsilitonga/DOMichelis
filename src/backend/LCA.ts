import { DOMNode } from "./Tree";
import { TreeSearch } from "./TreeSearch";
import type { FlatDomTree } from "./serializer";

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

function buildFlatDepthMap(tree: FlatDomTree): Map<string, number> {
  const depthMap = new Map<string, number>();

  const getDepth = (nodeId: string): number => {
    const cachedDepth = depthMap.get(nodeId);
    if (cachedDepth !== undefined) {
      return cachedDepth;
    }

    const node = tree.nodes[nodeId];
    if (!node) {
      return -1;
    }

    const depth = node.parent ? getDepth(node.parent) + 1 : 0;
    depthMap.set(nodeId, depth);
    return depth;
  };

  for (const nodeId of Object.keys(tree.nodes)) {
    getDepth(nodeId);
  }

  return depthMap;
}

function buildFlatBinaryLiftTable(tree: FlatDomTree): {
  up: Map<string, (string | null)[]>;
  depthMap: Map<string, number>;
  maxpow: number;
} {
  const nodeIds = Object.keys(tree.nodes);
  const maxpow = Math.ceil(Math.log2(Math.max(nodeIds.length, 1)));
  const depthMap = buildFlatDepthMap(tree);
  const up = new Map<string, (string | null)[]>();

  for (const nodeId of nodeIds) {
    const row: (string | null)[] = Array(maxpow + 1).fill(null);
    row[0] = tree.nodes[nodeId]?.parent ?? null;
    up.set(nodeId, row);
  }

  for (let pow = 1; pow <= maxpow; pow++) {
    for (const nodeId of nodeIds) {
      const row = up.get(nodeId);
      const half = row ? row[pow - 1] : null;
      const halfRow = half ? up.get(half) : null;

      if (row) {
        row[pow] = halfRow ? halfRow[pow - 1] : null;
      }
    }
  }

  return { up, depthMap, maxpow };
}

function liftFlatNodeByBinary(
  nodeId: string | null,
  distance: number,
  up: Map<string, (string | null)[]>,
  maxpow: number,
): string | null {
  let result = nodeId;

  for (let pow = maxpow; pow >= 0; pow--) {
    if (!result) {
      break;
    }

    if ((distance & (1 << pow)) === 0) {
      continue;
    }

    const row = up.get(result);
    result = row ? row[pow] : null;
  }

  return result;
}

export function findFlatTreeLCA(
  tree: FlatDomTree,
  firstNodeId: string,
  secondNodeId: string,
): string | null {
  if (!tree.nodes[firstNodeId] || !tree.nodes[secondNodeId]) {
    return null;
  }

  const { up, depthMap, maxpow } = buildFlatBinaryLiftTable(tree);
  let leftNodeId: string | null = firstNodeId;
  let rightNodeId: string | null = secondNodeId;
  const leftDepth = depthMap.get(leftNodeId) ?? -1;
  const rightDepth = depthMap.get(rightNodeId) ?? -1;

  if (leftDepth < 0 || rightDepth < 0) {
    return null;
  }

  if (leftDepth > rightDepth) {
    leftNodeId = liftFlatNodeByBinary(
      leftNodeId,
      leftDepth - rightDepth,
      up,
      maxpow,
    );
  } else if (rightDepth > leftDepth) {
    rightNodeId = liftFlatNodeByBinary(
      rightNodeId,
      rightDepth - leftDepth,
      up,
      maxpow,
    );
  }

  if (leftNodeId === rightNodeId) {
    return leftNodeId;
  }

  for (let pow = maxpow; pow >= 0; pow--) {
    const leftAncestor = leftNodeId ? up.get(leftNodeId)?.[pow] ?? null : null;
    const rightAncestor = rightNodeId
      ? up.get(rightNodeId)?.[pow] ?? null
      : null;

    if (leftAncestor === rightAncestor) {
      continue;
    }

    leftNodeId = leftAncestor;
    rightNodeId = rightAncestor;
  }

  if (!leftNodeId) {
    return null;
  }

  return up.get(leftNodeId)?.[0] ?? null;
}
