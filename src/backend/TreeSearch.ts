import { DOMNode } from "./Tree";

export class TreeSearch {
    // BFS traversal dari root ke seluruh node.
    static searchBFS(root: DOMNode | null): DOMNode[] {
        const traversalLog: DOMNode[] = [];

        if (!root) {
            return traversalLog;
        }

        const queue: DOMNode[] = [root];

        while (queue.length > 0) {
            const node = queue.shift();
            if (!node) {
                continue;
            }

            traversalLog.push(node);

            for (const child of node.children) {
                queue.push(child);
            }
        }

        return traversalLog;
    }

    // DFS preorder traversal dari root ke seluruh node.
    static searchDFS(root: DOMNode | null): DOMNode[] {
        const traversalLog: DOMNode[] = [];

        function dfs(node: DOMNode | null): void {
            if (!node) {
                return;
            }

            traversalLog.push(node);

            for (const child of node.children) {
                dfs(child);
            }
        }

        dfs(root);
        return traversalLog;
    }

    // Wrapper BFS agar kompatibel dengan pemanggilan lama.
    static bfs(tree: { root: DOMNode | null }): DOMNode[] {
        return this.searchBFS(tree.root);
    }

    // Wrapper DFS agar kompatibel dengan pemanggilan lama.
    static dfs(tree: { root: DOMNode | null }): DOMNode[] {
        return this.searchDFS(tree.root);
    }
}