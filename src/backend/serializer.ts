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

// convert ke DOMTree (buat frontend nanti) — iterative to avoid stack overflow on large trees
export function serializeTree(
  root: DOMNode,
  matchedNodes: Set<DOMNode>
): { tree: FlatDomTree; nodeIdMap: Map<DOMNode, string> } {
  const nodes: Record<string, FlatDomNode> = {};
  let counter = 0;
  const nodeIdMap = new Map<DOMNode, string>();

  // Iterative BFS to assign sequential IDs
  const queue: DOMNode[] = [root];
  while (queue.length > 0) {
    const node = queue.shift()!;
    if (node.tagName === "#text") continue;
    nodeIdMap.set(node, `node-${counter++}`);
    for (const child of node.children) queue.push(child);
  }

  // Iterative BFS to build flat structure
  const buildQueue: Array<{ node: DOMNode; depth: number }> = [
    { node: root, depth: 0 },
  ];
  while (buildQueue.length > 0) {
    const { node, depth } = buildQueue.shift()!;
    if (node.tagName === "#text") continue;

    const id = nodeIdMap.get(node);
    if (!id) continue;

    const parentId = node.parent ? (nodeIdMap.get(node.parent) ?? null) : null;
    const childIds = node.children
      .filter((c) => c.tagName !== "#text")
      .map((c) => nodeIdMap.get(c))
      .filter((cid): cid is string => cid !== undefined);

    const rawText = node.children
      .filter((c) => c.tagName === "#text")
      .map((c) => c.content ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    nodes[id] = {
      id,
      htmlId: node.id ?? "",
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
      if (child.tagName !== "#text") buildQueue.push({ node: child, depth: depth + 1 });
    }
  }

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
