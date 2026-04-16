import { DOMNode } from "./Tree";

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

// Mencari Lowest Common Ancestor paling sederhana tanpa preprocessing.
export function findLCA(
  firstNode: DOMNode | null,
  secondNode: DOMNode | null,
): DOMNode | null {
  if (!firstNode || !secondNode) {
    return null;
  }

  let leftNode: DOMNode | null = firstNode;
  let rightNode: DOMNode | null = secondNode;
  let leftDepth = getNodeDepth(leftNode);
  let rightDepth = getNodeDepth(rightNode);

  while (leftNode && leftDepth > rightDepth) {
    leftNode = leftNode.parent;
    leftDepth -= 1;
  }

  while (rightNode && rightDepth > leftDepth) {
    rightNode = rightNode.parent;
    rightDepth -= 1;
  }

  while (leftNode && rightNode && leftNode !== rightNode) {
    leftNode = leftNode.parent;
    rightNode = rightNode.parent;
  }

  return leftNode && rightNode && leftNode === rightNode ? leftNode : null;
}
