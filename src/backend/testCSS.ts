// @ts-ignore: Workspace belum mengaktifkan Node type definitions.
import { readFile } from "node:fs/promises";
// @ts-ignore: Workspace belum mengaktifkan Node type definitions.
import { createInterface } from "node:readline/promises";
// @ts-ignore: Workspace belum mengaktifkan Node type definitions.
import { stdin as input, stdout as output } from "node:process";

import { DOMparser } from "./Parser";
import { SelectorEngine } from "./SelectorEngine";
import { urlToHTML } from "./Scrapper";
import { tokenize, Token } from "./Tokenizer";
import { DOMNode } from "./Tree";
import { TopNResult, TreeSearch } from "./TreeSearch";

type TraversalAlgorithm = "BFS" | "DFS";
type ResultMode = "TOP_N" | "ALL";
type InputSource = "FILE" | "URL" | "MANUAL";

interface TestConfig {
    source: InputSource;
    sourceLabel: string;
    html: string;
    traversal: TraversalAlgorithm;
    selector: string;
    resultMode: ResultMode;
    topN: number | null;
}

const DEFAULT_HTML_FILE = "src/backend/testerCSS.html";

function formatNodeLabel(node: DOMNode): string {
    if (node.tagName === "#text") {
        return "#text";
    }

    const idPart = node.id ? `#${node.id}` : "";
    const classes = [...node.classList];
    const classPart = classes.length > 0 ? `.${classes.join(".")}` : "";
    return `${node.tagName}${idPart}${classPart}`;
}

function formatNodePath(node: DOMNode): string {
    const pathParts: string[] = [];
    let cursor: DOMNode | null = node;

    while (cursor) {
        if (cursor.tagName !== "document") {
            pathParts.push(formatNodeLabel(cursor));
        }
        cursor = cursor.parent;
    }

    return pathParts.reverse().join(" > ");
}

function countTokenByType(tokens: Token[]): Record<Token["type"], number> {
    return tokens.reduce(
        (accumulator, token) => {
            accumulator[token.type] += 1;
            return accumulator;
        },
        {
            StartTag: 0,
            EndTag: 0,
            SelfClosingTag: 0,
            Text: 0
        } as Record<Token["type"], number>
    );
}

function printSeparator(title: string): void {
    console.log("\n" + "=".repeat(80));
    console.log(title);
    console.log("=".repeat(80));
}

function printVisitedPreview(visited: DOMNode[], maxItems: number = 30): void {
    const visibleItems = visited.slice(0, maxItems);

    console.log(`Visited total: ${visited.length}`);
    console.log(`Preview visited (${visibleItems.length}${visited.length > maxItems ? "/" + visited.length : ""}):`);

    visibleItems.forEach((node, index) => {
        console.log(`${index + 1}. ${formatNodePath(node)}`);
    });

    if (visited.length > maxItems) {
        console.log(`... (${visited.length - maxItems} node lain tidak ditampilkan)`);
    }
}

function printMatches(matches: DOMNode[]): void {
    console.log(`Total match: ${matches.length}`);

    if (matches.length === 0) {
        console.log("Tidak ada node yang cocok dengan selector.");
        return;
    }

    matches.forEach((node, index) => {
        console.log(`${index + 1}. ${formatNodePath(node)}`);
    });
}

function parsePositiveInt(raw: string): number | null {
    const parsed = Number.parseInt(raw.trim(), 10);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return null;
    }
    return parsed;
}

function normalizeTraversal(raw: string): TraversalAlgorithm | null {
    const normalized = raw.trim().toUpperCase();
    if (normalized === "1" || normalized === "BFS") {
        return "BFS";
    }
    if (normalized === "2" || normalized === "DFS") {
        return "DFS";
    }
    return null;
}

function normalizeResultMode(raw: string): ResultMode | null {
    const normalized = raw.trim().toUpperCase();
    if (normalized === "1" || normalized === "TOP_N" || normalized === "TOPN") {
        return "TOP_N";
    }
    if (normalized === "2" || normalized === "ALL" || normalized === "SEMUA") {
        return "ALL";
    }
    return null;
}

function normalizeSource(raw: string): InputSource | null {
    const normalized = raw.trim().toUpperCase();
    if (normalized === "1" || normalized === "FILE") {
        return "FILE";
    }
    if (normalized === "2" || normalized === "URL") {
        return "URL";
    }
    if (normalized === "3" || normalized === "MANUAL") {
        return "MANUAL";
    }
    return null;
}

async function readHtmlFromManualInput(rl: ReturnType<typeof createInterface>): Promise<string> {
    console.log("\nTempel HTML manual (multi-line). Ketik END_HTML pada baris baru untuk selesai:");

    const lines: string[] = [];
    while (true) {
        const line = await rl.question("");
        if (line.trim() === "END_HTML") {
            break;
        }
        lines.push(line);
    }

    return lines.join("\n").trim();
}

async function loadHtml(source: InputSource, rl: ReturnType<typeof createInterface>): Promise<{ html: string; sourceLabel: string }> {
    if (source === "FILE") {
        const html = await readFile(DEFAULT_HTML_FILE, "utf-8");
        return {
            html,
            sourceLabel: `File lokal: ${DEFAULT_HTML_FILE}`
        };
    }

    if (source === "URL") {
        const rawUrl = await rl.question("Masukkan URL website: ");
        const url = rawUrl.trim();
        if (url.length === 0) {
            throw new Error("URL tidak boleh kosong.");
        }

        const html = await urlToHTML(url);
        return {
            html,
            sourceLabel: `URL: ${url}`
        };
    }

    const html = await readHtmlFromManualInput(rl);
    if (html.length === 0) {
        throw new Error("HTML manual kosong.");
    }

    return {
        html,
        sourceLabel: "Input HTML manual"
    };
}

function findMatchesAll(root: DOMNode, selector: string, traversal: TraversalAlgorithm): { visited: DOMNode[]; matches: DOMNode[] } {
    const selectors = SelectorEngine.parseSelector(selector);
    const matcher = (node: DOMNode): boolean => {
        if (node.tagName === "document" || node.tagName === "#text") {
            return false;
        }
        return SelectorEngine.isMatchCompleted(node, selectors);
    };

    const visited = traversal === "BFS"
        ? TreeSearch.traverseBFS(root)
        : TreeSearch.traverseDFS(root);

    const matches = visited.filter(matcher);
    return { visited, matches };
}

function findMatchesTopN(root: DOMNode, selector: string, traversal: TraversalAlgorithm, topN: number): TopNResult {
    const selectors = SelectorEngine.parseSelector(selector);
    const matcher = (node: DOMNode): boolean => {
        if (node.tagName === "document" || node.tagName === "#text") {
            return false;
        }
        return SelectorEngine.isMatchCompleted(node, selectors);
    };

    return traversal === "BFS"
        ? TreeSearch.searchTopNBFS(root, matcher, topN)
        : TreeSearch.searchTopNDFS(root, matcher, topN);
}

async function collectConfig(rl: ReturnType<typeof createInterface>): Promise<TestConfig> {
    printSeparator("TEST CSS SELECTOR - KONFIGURASI");
    console.log("Sumber HTML:");
    console.log("1. File testerCSS.html (default)");
    console.log("2. URL website");
    console.log("3. Input HTML manual");

    const sourceInput = await rl.question("Pilih sumber [1/2/3] (default: 1): ");
    const source = normalizeSource(sourceInput) ?? "FILE";

    const { html, sourceLabel } = await loadHtml(source, rl);

    console.log("\nAlgoritma traversal:");
    console.log("1. BFS");
    console.log("2. DFS");

    const traversalInput = await rl.question("Pilih traversal [1/2] (default: 1): ");
    const traversal = normalizeTraversal(traversalInput) ?? "BFS";

    const selectorInput = await rl.question("Masukkan CSS selector: ");
    const selector = selectorInput.trim();
    if (selector.length === 0) {
        throw new Error("CSS selector tidak boleh kosong.");
    }

    console.log("\nJumlah hasil yang ingin ditampilkan:");
    console.log("1. Top N kemunculan");
    console.log("2. Semua kemunculan");

    const resultModeInput = await rl.question("Pilih mode hasil [1/2] (default: 2): ");
    const resultMode = normalizeResultMode(resultModeInput) ?? "ALL";

    let topN: number | null = null;
    if (resultMode === "TOP_N") {
        const topNInput = await rl.question("Masukkan nilai N (bilangan bulat > 0): ");
        topN = parsePositiveInt(topNInput);
        if (topN === null) {
            throw new Error("Nilai N tidak valid.");
        }
    }

    return {
        source,
        sourceLabel,
        html,
        traversal,
        selector,
        resultMode,
        topN
    };
}

function printConfigSummary(config: TestConfig, tokenCount: number, tokenTypeCount: Record<Token["type"], number>): void {
    printSeparator("RINGKASAN INPUT");
    console.log(`Sumber HTML        : ${config.sourceLabel}`);
    console.log(`Panjang HTML       : ${config.html.length} karakter`);
    console.log(`Total Token        : ${tokenCount}`);
    console.log(`- StartTag         : ${tokenTypeCount.StartTag}`);
    console.log(`- EndTag           : ${tokenTypeCount.EndTag}`);
    console.log(`- SelfClosingTag   : ${tokenTypeCount.SelfClosingTag}`);
    console.log(`- Text             : ${tokenTypeCount.Text}`);
    console.log(`Traversal          : ${config.traversal}`);
    console.log(`CSS Selector       : ${config.selector}`);
    console.log(`Mode Hasil         : ${config.resultMode === "TOP_N" ? "Top N" : "Semua"}`);
    if (config.resultMode === "TOP_N") {
        console.log(`Nilai N            : ${config.topN}`);
    }
}

async function run(): Promise<void> {
    const rl = createInterface({ input, output });

    try {
        const config = await collectConfig(rl);

        const tokens = tokenize(config.html);
        const tokenTypeCount = countTokenByType(tokens);
        const root = DOMparser(tokens);

        printConfigSummary(config, tokens.length, tokenTypeCount);

        if (config.resultMode === "ALL") {
            const { visited, matches } = findMatchesAll(root, config.selector, config.traversal);

            printSeparator("HASIL PENCARIAN - SEMUA KEMUNCULAN");
            printVisitedPreview(visited);
            console.log("");
            printMatches(matches);
            return;
        }

        const result = findMatchesTopN(root, config.selector, config.traversal, config.topN ?? 1);

        printSeparator("HASIL PENCARIAN - TOP N");
        printVisitedPreview(result.visited);
        console.log("");
        printMatches(result.matches);
        console.log(`Limit tercapai     : ${result.isLimitReached ? "Ya" : "Tidak"}`);
    } catch (error) {
        printSeparator("ERROR");
        console.error(error instanceof Error ? error.message : error);
    } finally {
        rl.close();
    }
}

void run();
