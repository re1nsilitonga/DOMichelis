import { DOMNode } from "./Tree";
import { SelectorEngine } from "./SelectorEngine";

export type NodeMatcher = (node: DOMNode) => boolean;

export interface SearchResult {
    found: DOMNode | null;
    visited: DOMNode[];
}

export interface TopNResult {
    matches: DOMNode[];
    visited: DOMNode[];
    isLimitReached: boolean;
}

export class TreeSearch {
    // BFS search dari root sampai target pertama ditemukan.
    static searchBFS(root: DOMNode | null, matcher: NodeMatcher): SearchResult {
        const visited: DOMNode[] = [];

        if (!root) {
            return { found: null, visited };
        }

        const queue: DOMNode[] = [root];

        while (queue.length > 0) {
            const node = queue.shift();
            if (!node) {
                continue;
            }

            visited.push(node);

            if (matcher(node)) {
                return { found: node, visited };
            }

            for (const child of node.children) {
                queue.push(child);
            }
        }

        return { found: null, visited };
    }

    // DFS preorder search dari root sampai target pertama ditemukan.
    static searchDFS(root: DOMNode | null, matcher: NodeMatcher): SearchResult {
        const visited: DOMNode[] = [];

        if (!root) {
            return { found: null, visited };
        }

        const stack: DOMNode[] = [root];

        while (stack.length > 0) {
            const node = stack.pop();
            if (!node) {
                continue;
            }

            visited.push(node);

            if (matcher(node)) {
                return { found: node, visited };
            }

            for (let index = node.children.length - 1; index >= 0; index--) {
                stack.push(node.children[index]);
            }
        }

        return { found: null, visited };
    }

    // BFS search untuk selector CSS.
    static searchBySelectorBFS(root: DOMNode | null, selectorString: string): SearchResult {
        const selectors = SelectorEngine.parseSelector(selectorString);
        return this.searchBFS(root, (node) => SelectorEngine.isMatchCompleted(node, selectors));
    }

    // DFS search untuk selector CSS.
    static searchBySelectorDFS(root: DOMNode | null, selectorString: string): SearchResult {
        const selectors = SelectorEngine.parseSelector(selectorString);
        return this.searchDFS(root, (node) => SelectorEngine.isMatchCompleted(node, selectors));
    }

    // Mengambil maksimal N hasil pertama dengan BFS.
    static searchTopNBFS(root: DOMNode | null, matcher: NodeMatcher, limit: number): TopNResult {
        const visited: DOMNode[] = [];
        const matches: DOMNode[] = [];

        if (!root || limit <= 0) {
            return { matches, visited, isLimitReached: false };
        }

        const queue: DOMNode[] = [root];

        while (queue.length > 0) {
            const node = queue.shift();
            if (!node) {
                continue;
            }

            visited.push(node);

            if (matcher(node)) {
                matches.push(node);
                if (matches.length >= limit) {
                    return { matches, visited, isLimitReached: true };
                }
            }

            for (const child of node.children) {
                queue.push(child);
            }
        }

        return { matches, visited, isLimitReached: false };
    }

    // Mengambil maksimal N hasil pertama dengan DFS preorder.
    static searchTopNDFS(root: DOMNode | null, matcher: NodeMatcher, limit: number): TopNResult {
        const visited: DOMNode[] = [];
        const matches: DOMNode[] = [];

        if (!root || limit <= 0) {
            return { matches, visited, isLimitReached: false };
        }

        const stack: DOMNode[] = [root];

        while (stack.length > 0) {
            const node = stack.pop();
            if (!node) {
                continue;
            }

            visited.push(node);

            if (matcher(node)) {
                matches.push(node);
                if (matches.length >= limit) {
                    return { matches, visited, isLimitReached: true };
                }
            }

            for (let index = node.children.length - 1; index >= 0; index--) {
                stack.push(node.children[index]);
            }
        }

        return { matches, visited, isLimitReached: false };
    }

    // Mengambil maksimal N hasil pertama dengan BFS untuk selector CSS.
    static searchTopNBySelectorBFS(root: DOMNode | null, selectorString: string, limit: number): TopNResult {
        const selectors = SelectorEngine.parseSelector(selectorString);
        return this.searchTopNBFS(root, (node) => SelectorEngine.isMatchCompleted(node, selectors), limit);
    }

    // Mengambil maksimal N hasil pertama dengan DFS untuk selector CSS.
    static searchTopNBySelectorDFS(root: DOMNode | null, selectorString: string, limit: number): TopNResult {
        const selectors = SelectorEngine.parseSelector(selectorString);
        return this.searchTopNDFS(root, (node) => SelectorEngine.isMatchCompleted(node, selectors), limit);
    }

    // Menghasilkan traversal BFS penuh bila masih dibutuhkan.
    static traverseBFS(root: DOMNode | null): DOMNode[] {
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

    // Menghasilkan traversal DFS preorder penuh bila masih dibutuhkan.
    static traverseDFS(root: DOMNode | null): DOMNode[] {
        const traversalLog: DOMNode[] = [];

        if (!root) {
            return traversalLog;
        }

        const stack: DOMNode[] = [root];

        while (stack.length > 0) {
            const node = stack.pop();
            if (!node) {
                continue;
            }

            traversalLog.push(node);

            for (let index = node.children.length - 1; index >= 0; index--) {
                stack.push(node.children[index]);
            }
        }

        return traversalLog;
    }

    // Wrapper BFS untuk pencarian custom matcher.
    static bfs(tree: { root: DOMNode | null }, matcher: NodeMatcher): SearchResult {
        return this.searchBFS(tree.root, matcher);
    }

    // Wrapper DFS untuk pencarian custom matcher.
    static dfs(tree: { root: DOMNode | null }, matcher: NodeMatcher): SearchResult {
        return this.searchDFS(tree.root, matcher);
    }

    // Wrapper Top-N BFS untuk custom matcher.
    static topNBFS(tree: { root: DOMNode | null }, matcher: NodeMatcher, limit: number): TopNResult {
        return this.searchTopNBFS(tree.root, matcher, limit);
    }

    // Wrapper Top-N DFS untuk custom matcher.
    static topNDFS(tree: { root: DOMNode | null }, matcher: NodeMatcher, limit: number): TopNResult {
        return this.searchTopNDFS(tree.root, matcher, limit);
    }
}