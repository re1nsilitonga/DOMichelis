import { DOMNode } from "./Tree";

export interface FlatDomNode {
  id: string;
  htmlId: string;
  tag: string;
  classes: string[];
  children: string[];
  parent: string | null;
  isMatch: boolean;
  isActive: boolean;
  depth: number;
  textContent?: string;
}

export interface FlatDomTree {
  rootId: string;
  nodes: Record<string, FlatDomNode>;
}

export interface LogEntry {
  type: "match" | "visit";
  label: string;
  nodeId: string;
}

// convert ke DOMTree (buat frontend nanti)
export function serializeTree(
  root: DOMNode,
  matchedNodes: Set<DOMNode>
): { tree: FlatDomTree; nodeIdMap: Map<DOMNode, string> } {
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

    const rawText = node.children
      .filter((c) => c.tagName === "#text")
      .map((c) => ((c as unknown as { content?: string }).content ?? ""))
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    nodes[id] = {
      id,
      htmlId: node.id ?? '',
      tag: node.tagName,
      classes: Array.from(node.classList),
      children: childIds,
      parent: parentId,
      isMatch: matchedNodes.has(node),
      isActive: false,
      depth,
      textContent: rawText || undefined,
    };

    for (const child of node.children) {
      if (child.tagName !== "#text") buildFlat(child, depth + 1);
    }
  }

  assignId(root);
  buildFlat(root, 0);

  return { tree: { rootId: nodeIdMap.get(root) ?? "node-0", nodes }, nodeIdMap };
}

// traversal log
export function buildLog(
  visitedNodes: DOMNode[],
  matchedNodes: Set<DOMNode>,
  nodeIdMap: Map<DOMNode, string>
): LogEntry[] {
  return visitedNodes
    .filter((n) => n.tagName !== "#text")
    .map((node) => {
      const id = node.id ? `#${node.id}` : "";
      const classes = Array.from(node.classList).map((c) => `.${c}`).join("");
      return {
        type: matchedNodes.has(node) ? "match" : "visit",
        label: `<${node.tagName}${id}${classes}>`,
        nodeId: nodeIdMap.get(node) ?? "",
      } as LogEntry;
    });
}
