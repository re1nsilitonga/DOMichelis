import { Tree } from "./Tree";
import { TreeSearch } from "./TreeSearch";
import { urlToHTML } from "./Scrapper";

const tree = new Tree(1);

const root = tree.root!;
tree.addChild(root, 2);
tree.addChild(root, 3);
tree.addChild(root, 4);

const node2 = tree.find(tree.root, 2)!;
tree.addChild(node2, 5);
tree.addChild(node2, 6);

console.log("DFS:", TreeSearch.dfs(tree));
console.log("BFS:", TreeSearch.bfs(tree));

async function main() {
    const url = "http://127.0.0.1:8080/tester.html";

    try {
        const html = await urlToHTML(url);

        const kodeHtml: string = html;

        console.log("=== BERHASIL! INI HASILNYA ===");
        console.log(html);
    } catch (error) {
        console.error("Terjadi kesalahan:", error);
    }
}

main()