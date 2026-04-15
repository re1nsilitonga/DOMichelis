import { DOMNode, Tree } from "./Tree";
import { TreeSearch } from "./TreeSearch";
import { urlToHTML } from "./Scrapper";

const tree = new Tree();

const domRoot = new DOMNode("html");

tree.setRoot(domRoot);

const body = new DOMNode("body");
const main = new DOMNode("main", "app", ["container"]);
const article = new DOMNode("article", "", ["card"]);

tree.addChild(domRoot, body);
tree.addChild(body, main);
tree.addChild(main, article);

console.log("DFS:", TreeSearch.dfs(tree));
console.log("BFS:", TreeSearch.bfs(tree));

async function run(): Promise<void> {
    const url = "https://informatika.stei.itb.ac.id/~rinaldi.munir/";

    try {
        const scrapedHtml = await urlToHTML(url);

        console.log("=== BERHASIL! INI HASILNYA ===");
        console.log(scrapedHtml);
    } catch (error) {
        console.error("Terjadi kesalahan:", error);
    }
}

void run();