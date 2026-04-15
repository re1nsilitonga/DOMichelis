import { Tree } from "./Tree";

export class TreeSearch {

    static dfs(tree: Tree): number[] {
        const result: number[] = [];

        function dfsHelper(node: any) {
            if (!node) return;

            result.push(node.info);

            let child = node.child;
            while (child) {
                dfsHelper(child);
                child = child.sibling;
            }
        }

        dfsHelper(tree.root);
        return result;
    }

    static bfs(tree: Tree): number[] {
        const result: number[] = [];
        if (!tree.root) return result;

        const queue: any[] = [];
        queue.push(tree.root);

        while (queue.length > 0) {
            const node = queue.shift();
            result.push(node.info);

            let child = node.child;
            while (child) {
                queue.push(child);
                child = child.sibling;
            }
        }

        return result;
    }
}