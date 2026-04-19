import { DOMNode } from "./Tree";

export interface FlatDomNode {
  id: string;
  tag: string;
  classes: string[];
  children: string[];
  parent: string | null;
  isMatch: boolean;
  isActive: boolean;
  depth: number;
}

export interface FlatDomTree {
  rootId: string;
  nodes: Record<string, FlatDomNode>;
}

export interface LogEntry {
  type: "match" | "visit";
  label: string;
}

// convert ke DOMTree (buat frontend nanti)
export function serializeTree(
  root: DOMNode,
  matchedNodes: Set<DOMNode>
): FlatDomTree {
  const nodes: Record<string, FlatDomNode> = {};
  let counter = 0;
  const nodeIdMap = new Map<DOMNode, string>();

  function assignId(node: DOMNode): void {
    if (node.tagName === "#text") return;
    nodeIdMap.set(node, `node-${counter++}`);
    for (const child of node.children) assignId(child);
  }

  function buildFlat(node: DOMNode, depth: number): void {
    if (node.tagName === "#text") return;

    const id = nodeIdMap.get(node);
    if (!id) return;

    const parentId = node.parent ? (nodeIdMap.get(node.parent) ?? null) : null;
    const childIds = node.children
      .filter((c) => c.tagName !== "#text")
      .map((c) => nodeIdMap.get(c))
      .filter((cid): cid is string => cid !== undefined);

    nodes[id] = {
      id,
      tag: node.tagName,
      classes: Array.from(node.classList),
      children: childIds,
      parent: parentId,
      isMatch: matchedNodes.has(node),
      isActive: false,
      depth,
    };

    for (const child of node.children) {
      if (child.tagName !== "#text") buildFlat(child, depth + 1);
    }
  }

  assignId(root);
  buildFlat(root, 0);

  return { rootId: nodeIdMap.get(root) ?? "node-0", nodes };
}

// traversal log
export function buildLog(
  visitedNodes: DOMNode[],
  matchedNodes: Set<DOMNode>
): LogEntry[] {
  return visitedNodes
    .filter((n) => n.tagName !== "#text")
    .map((node) => {
      const id = node.id ? `#${node.id}` : "";
      const classes = Array.from(node.classList).map((c) => `.${c}`).join("");
      return {
        type: matchedNodes.has(node) ? "match" : "visit",
        label: `<${node.tagName}${id}${classes}>`,
      } as LogEntry;
    });
}
