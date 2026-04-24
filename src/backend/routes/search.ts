import { Router, Request, Response } from "express";
import { urlToHTML } from "../Scrapper";
import { tokenize } from "../Tokenizer";
import { DOMparser, InvalidHTMLStructureError } from "../Parser";
import { Selector } from "../Selector";
import { TreeSearch } from "../TreeSearch";
import { Tree, DOMNode } from "../Tree";
import { serializeTree, buildLog } from "../serializer";
import { findFlatTreeLCA } from "../LCA";
import { saveTraversalLog } from "../traversalLog";

const router = Router();

router.post("/search", async (req: Request, res: Response) => {
  const { inputMode, url, htmlContent, cssSelector, algorithm, limit } = req.body;

  // validate
  if (!cssSelector || typeof cssSelector !== "string") {
    return res.status(400).json({ success: false, error: "cssSelector wajib diisi" });
  }
  if (inputMode === "URL" && !url) {
    return res.status(400).json({ success: false, error: "url wajib diisi" });
  }
  if (inputMode === "HTML" && !htmlContent) {
    return res.status(400).json({ success: false, error: "htmlContent wajib diisi" });
  }
  if (algorithm !== "BFS" && algorithm !== "DFS") {
    return res.status(400).json({ success: false, error: "algorithm harus bernilai BFS atau DFS" });
  }

  try {
    // ambil HTML
    const rawHTML: string = inputMode === "URL" ? await urlToHTML(url) : htmlContent;

    // parse
    const startTime = performance.now();
    const tokens = tokenize(rawHTML);
    const domRoot = DOMparser(tokens);
    const tree = new Tree(domRoot);

    const selectors = Selector.parseSelector(cssSelector);
    const parsedLimit = typeof limit === "number" && limit > 0 ? limit : undefined;

    let visitedNodes: DOMNode[];
    let matchedNodes: DOMNode[];

    if (parsedLimit !== undefined) {
      const result =
        algorithm === "BFS"
          ? TreeSearch.searchTopNBySelectorBFS(domRoot, cssSelector, parsedLimit)
          : TreeSearch.searchTopNBySelectorDFS(domRoot, cssSelector, parsedLimit);
      visitedNodes = result.visited;
      matchedNodes = result.matches;
    } else {
      visitedNodes =
        algorithm === "BFS"
          ? TreeSearch.traverseBFS(domRoot)
          : TreeSearch.traverseDFS(domRoot);
      matchedNodes = visitedNodes.filter((node) =>
        Selector.isMatchCompleted(node, selectors)
      );
    }

    const timeMs = Math.round(performance.now() - startTime);
    const maxDepth = tree.depth(domRoot) - 1;

    // duplicate visitedNodes
    const seen = new Set<DOMNode>();
    const uniqueVisited = visitedNodes.filter(n => {
      if (seen.has(n)) return false;
      seen.add(n);
      return true;
    });

    const matchedSet = new Set<DOMNode>(matchedNodes);
    const { tree: flatTree, nodeIdMap } = serializeTree(
      domRoot.children.find((n) => n.tagName === 'html') ?? domRoot,
      matchedSet
    );
    const traversalLog = buildLog(uniqueVisited, matchedSet, nodeIdMap);

    await saveTraversalLog({
      inputMode,
      source: inputMode === "URL" ? url : "Manual HTML Input",
      cssSelector,
      algorithm,
      limitMode: parsedLimit !== undefined ? "TOP_N" : "ALL",
      limitValue: parsedLimit,
      stats: {
        elementsFound: matchedNodes.length,
        nodesVisited: uniqueVisited.filter((n) => n.tagName !== "#text").length,
        maxDepth,
        timeMs,
      },
      log: traversalLog,
    });

    return res.json({
      success: true,
      data: {
        stats: {
          elementsFound: matchedNodes.length,
          nodesVisited: uniqueVisited.filter((n) => n.tagName !== "#text").length,
          maxDepth,
          timeMs,
        },
        log: traversalLog,
        tree: flatTree,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Terjadi kesalahan server";
    const status =
      error instanceof InvalidHTMLStructureError
        ? 400
        : message.includes("Failed to scrape")
          ? 422
          : 500;
    return res.status(status).json({ success: false, error: message });
  }
});

router.post("/lca", (req: Request, res: Response) => {
  const { tree, firstNodeId, secondNodeId } = req.body;

  if (!tree || typeof tree !== "object" || !tree.nodes || typeof tree.rootId !== "string") {
    return res.status(400).json({ success: false, error: "tree wajib dikirim untuk perhitungan LCA" });
  }
  if (!firstNodeId || typeof firstNodeId !== "string") {
    return res.status(400).json({ success: false, error: "firstNodeId wajib diisi" });
  }
  if (!secondNodeId || typeof secondNodeId !== "string") {
    return res.status(400).json({ success: false, error: "secondNodeId wajib diisi" });
  }

  const lcaNodeId = findFlatTreeLCA(tree, firstNodeId, secondNodeId);

  return res.json({
    success: true,
    data: {
      lcaNodeId,
    },
  });
});

export default router;
