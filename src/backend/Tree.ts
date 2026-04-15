class TreeNode {
    info: number;
    child: TreeNode | null;
    sibling: TreeNode | null;

    constructor(info: number) {
        this.info = info;
        this.child = null;
        this.sibling = null;
    }
}

export class Tree {
    root: TreeNode | null;

    constructor(rootValue?: number) {
        this.root = rootValue !== undefined ? new TreeNode(rootValue) : null;
    }

    // ===== Predikat =====
    isEmpty(): boolean {
        return this.root === null;
    }

    isLeaf(node: TreeNode): boolean {
        return node.child === null;
    }

    // ===== Tambah Anak =====
    addChild(parent: TreeNode, value: number): void {
        const newNode = new TreeNode(value);

        if (!parent.child) {
            parent.child = newNode;
        } else {
            let temp: TreeNode | null = parent.child;
            while (temp && temp.sibling) {
                temp = temp.sibling;
            }
            if (temp) {
                temp.sibling = newNode;
            }
        }
    }

    addChildAt(parent: TreeNode, value: number, position: number): void {
        const newNode = new TreeNode(value);

        if (!parent.child || position <= 0) {
            newNode.sibling = parent.child;
            parent.child = newNode;
            return;
        }

        let prev: TreeNode | null = parent.child;
        let i = 0;

        while (prev && prev.sibling && i < position - 1) {
            prev = prev.sibling;
            i++;
        }

        if (prev) {
            newNode.sibling = prev.sibling;
            prev.sibling = newNode;
        }
    }

    // ===== Hapus Anak =====
    delChild(parent: TreeNode, position: number): void {
        if (!parent.child) return;

        if (position === 0) {
            parent.child = parent.child.sibling;
            return;
        }

        let prev: TreeNode | null = parent.child;
        let i = 0;

        while (prev && prev.sibling && i < position - 1) {
            prev = prev.sibling;
            i++;
        }

        if (prev && prev.sibling) {
            prev.sibling = prev.sibling.sibling;
        }
    }

    delAllChildren(parent: TreeNode): void {
        parent.child = null;
    }

    // ===== Analisis =====
    nbElmt(node: TreeNode | null = this.root): number {
        if (!node) return 0;

        let count = 1;
        let child: TreeNode | null = node.child;

        while (child) {
            count += this.nbElmt(child);
            child = child.sibling;
        }

        return count;
    }

    nbLeaf(node: TreeNode | null = this.root): number {
        if (!node) return 0;

        if (!node.child) return 1;

        let count = 0;
        let child: TreeNode | null = node.child;

        while (child) {
            count += this.nbLeaf(child);
            child = child.sibling;
        }

        return count;
    }

    depth(node: TreeNode | null = this.root): number {
        if (!node) return 0;

        let maxDepth = 0;
        let child: TreeNode | null = node.child;

        while (child) {
            maxDepth = Math.max(maxDepth, this.depth(child));
            child = child.sibling;
        }

        return maxDepth + 1;
    }

    // ===== Search =====
    find(node: TreeNode | null, value: number): TreeNode | null {
        if (!node) return null;

        if (node.info === value) return node;

        let child: TreeNode | null = node.child;
        while (child) {
            const found = this.find(child, value);
            if (found) return found;
            child = child.sibling;
        }

        return null;
    }

    getParent(root: TreeNode | null, target: TreeNode): TreeNode | null {
        if (!root || !root.child) return null;

        let child: TreeNode | null = root.child;
        while (child) {
            if (child === target) return root;

            const found = this.getParent(child, target);
            if (found) return found;

            child = child.sibling;
        }

        return null;
    }
}