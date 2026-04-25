export class DOMNode {
  tagName: string;
  id: string;
  classList: Set<string>;
  attributes: Record<string, string>;
  content?: string;
  children: DOMNode[];
  parent: DOMNode | null;
  nextElementSibling: DOMNode | null;
  previousElementSibling: DOMNode | null;

  constructor(
    tagName: string,
    id: string = "",
    classList: Iterable<string> = [],
  ) {
    this.tagName = tagName;
    this.id = id;
    this.classList = new Set(classList);
    this.attributes = {};
    this.children = [];
    this.parent = null;
    this.nextElementSibling = null;
    this.previousElementSibling = null;
  }

  // Menambahkan child dan memperbarui relasi sibling — O(1).
  addChild(node: DOMNode): void {
    const prev = this.children.length > 0
      ? this.children[this.children.length - 1]
      : null;

    this.children.push(node);
    node.parent = this;
    node.previousElementSibling = prev;
    node.nextElementSibling = null;

    if (prev) {
      prev.nextElementSibling = node;
    }
  }

  // Menyelaraskan parent, previous, dan next untuk semua child — digunakan setelah operasi insert/delete.
  syncChildrenLinks(): void {
    for (let index = 0; index < this.children.length; index++) {
      const child = this.children[index];
      child.parent = this;
      child.previousElementSibling =
        index > 0 ? this.children[index - 1] : null;
      child.nextElementSibling =
        index < this.children.length - 1 ? this.children[index + 1] : null;
    }
  }
}

export class Tree {
  root: DOMNode | null;

  // Membuat tree dengan root opsional.
  constructor(rootNode?: DOMNode) {
    this.root = rootNode ?? null;
  }

  // Menetapkan root tree.
  setRoot(node: DOMNode): void {
    node.parent = null;
    node.previousElementSibling = null;
    node.nextElementSibling = null;
    this.root = node;
  }

  // Mengecek apakah tree kosong.
  isEmpty(): boolean {
    return this.root === null;
  }

  // Mengecek apakah node adalah leaf.
  isLeaf(node: DOMNode): boolean {
    return node.children.length === 0;
  }

  // Menambahkan child di posisi paling akhir.
  addChild(parent: DOMNode, node: DOMNode): void {
    parent.addChild(node);
  }

  // Menyisipkan child pada indeks tertentu.
  addChildAt(parent: DOMNode, node: DOMNode, position: number): void {
    if (position <= 0) {
      parent.children.unshift(node);
    } else if (position >= parent.children.length) {
      parent.children.push(node);
    } else {
      parent.children.splice(position, 0, node);
    }

    parent.syncChildrenLinks();
  }

  // Menghapus child pada indeks tertentu.
  delChild(parent: DOMNode, position: number): void {
    if (position < 0 || position >= parent.children.length) {
      return;
    }

    const [removed] = parent.children.splice(position, 1);
    if (removed) {
      removed.parent = null;
      removed.nextElementSibling = null;
      removed.previousElementSibling = null;
    }

    parent.children.forEach((child, index) => {
      child.parent = parent;
      child.previousElementSibling =
        index > 0 ? parent.children[index - 1] : null;
      child.nextElementSibling =
        index < parent.children.length - 1 ? parent.children[index + 1] : null;
    });
  }

  // Menghapus seluruh child dari parent.
  delAllChildren(parent: DOMNode): void {
    for (const child of parent.children) {
      child.parent = null;
      child.nextElementSibling = null;
      child.previousElementSibling = null;
    }
    parent.children = [];
  }

  // Menghitung total node.
  nbElmt(node: DOMNode | null = this.root): number {
    if (!node) return 0;

    let count = 1;
    for (const child of node.children) {
      count += this.nbElmt(child);
    }

    return count;
  }

  // Menghitung jumlah leaf.
  nbLeaf(node: DOMNode | null = this.root): number {
    if (!node) return 0;
    if (node.children.length === 0) return 1;

    let count = 0;
    for (const child of node.children) {
      count += this.nbLeaf(child);
    }

    return count;
  }

  // Menghitung kedalaman tree — iterative BFS to avoid stack overflow.
  depth(node: DOMNode | null = this.root): number {
    if (!node) return 0;

    let maxDepth = 0;
    const queue: Array<{ n: DOMNode; d: number }> = [{ n: node, d: 1 }];
    while (queue.length > 0) {
      const { n, d } = queue.shift()!;
      if (d > maxDepth) maxDepth = d;
      for (const child of n.children) queue.push({ n: child, d: d + 1 });
    }
    return maxDepth;
  }

  // Mencari node berdasarkan tag name.
  findByTagName(node: DOMNode | null, tagName: string): DOMNode | null {
    if (!node) return null;
    if (node.tagName === tagName) return node;

    for (const child of node.children) {
      const found = this.findByTagName(child, tagName);
      if (found) return found;
    }

    return null;
  }

  // Mencari node berdasarkan id.
  findById(node: DOMNode | null, id: string): DOMNode | null {
    if (!node) return null;
    if (node.id === id) return node;

    for (const child of node.children) {
      const found = this.findById(child, id);
      if (found) return found;
    }

    return null;
  }

  // Mengambil parent dari node tertentu.
  getParent(target: DOMNode): DOMNode | null {
    return target.parent;
  }
}
