"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef, useMemo } from "react";
import Footer from "@/components/Footer";
import {
  SearchResult,
  SearchRequest,
  Algorithm,
  InputMode,
  DomNode,
  DomTree,
  LogEntry,
} from "@/lib/types";
import { search, DUMMY_RESULT } from "@/lib/api";

export default function MainPage() {
  const router = useRouter();

  // Form state
  const [inputMode, setInputMode] = useState<InputMode>("URL");
  const [url, setUrl] = useState("https://example.com");
  const [htmlContent, setHtmlContent] = useState("");
  const [cssSelector, setCssSelector] = useState(".main-content > p");
  const [algorithm, setAlgorithm] = useState<Algorithm>("BFS");

  // Result state
  const [result, setResult] = useState<SearchResult | null>(DUMMY_RESULT);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Simulation state
  const [showSimMenu, setShowSimMenu] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationMode, setSimulationMode] = useState<"ALL" | "MATCH" | null>(
    null,
  );
  const [simulationStep, setSimulationStep] = useState(0);
  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState<number>(1);

  const logContainerRef = useRef<HTMLDivElement>(null);

  const logToSimulate = useMemo(() => {
    if (!result) return [];
    return simulationMode === "MATCH"
      ? result.log.filter((l) => l.type === "match")
      : result.log;
  }, [result, simulationMode]);

  useEffect(() => {
    if (isSimulating && simulationMode !== null) {
      if (simulationStep < logToSimulate.length) {
        const timer = setTimeout(
          () => setSimulationStep((s) => s + 1),
          1000 / simSpeedMultiplier,
        );
        return () => clearTimeout(timer);
      }
    }
  }, [
    isSimulating,
    simulationStep,
    logToSimulate,
    simulationMode,
    simSpeedMultiplier,
  ]);

  useEffect(() => {
    if (
      isSimulating &&
      simulationStep >= 0 &&
      simulationStep < logToSimulate.length
    ) {
      const logEntry = logToSimulate[simulationStep];

      const logEl = document.getElementById(`log-entry-${simulationStep}`);
      if (logEl) {
        logEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }

      if (logEntry?.nodeId) {
        const treeEl = document.getElementById(`tree-node-${logEntry.nodeId}`);
        if (treeEl) {
          treeEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }
    }
  }, [simulationStep, isSimulating, logToSimulate]);

  const simActiveNodeId =
    isSimulating && simulationStep < logToSimulate.length
      ? logToSimulate[simulationStep]?.nodeId
      : null;

  const simRevealedMatches = useMemo(() => {
    const revealed = new Set<string>();
    if (isSimulating) {
      for (let i = 0; i <= simulationStep && i < logToSimulate.length; i++) {
        if (logToSimulate[i].type === "match") {
          revealed.add(logToSimulate[i].nodeId);
        }
      }
    }
    return revealed;
  }, [isSimulating, simulationStep, logToSimulate]);

  const toggleSimMenu = () => {
    if (isSimulating) {
      stopSimulation();
    } else {
      setShowSimMenu(!showSimMenu);
    }
  };

  const startSimulation = (mode: "ALL" | "MATCH") => {
    setSimulationMode(mode);
    setSimulationStep(0);
    setIsSimulating(true);
    setShowSimMenu(false);
  };

  const stopSimulation = () => {
    setIsSimulating(false);
    setSimulationMode(null);
    setSimulationStep(-1);
    setShowSimMenu(false);

    // reset scroll pos
    if (logContainerRef.current) {
      logContainerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
    const treeSection = document.getElementById("tree-section");
    if (treeSection) {
      treeSection.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const toggleSimSpeed = () => {
    setSimSpeedMultiplier((prev) => {
      if (prev === 0.5) return 1;
      if (prev === 1) return 2;
      if (prev === 2) return 4;
      return 0.5;
    });
  };

  async function handleSearch() {
    setIsLoading(true);
    setError(null);
    stopSimulation(); // reset simulation when new search starts

    try {
      const req: SearchRequest = {
        inputMode,
        url: inputMode === "URL" ? url : undefined,
        htmlContent: inputMode === "HTML" ? htmlContent : undefined,
        cssSelector,
        algorithm,
      };

      const res = await search(req);
      setResult(res);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal terhubung ke server.";
      setError(message);
      setResult(DUMMY_RESULT); // fallback ke dummy
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="w-full bg-[#f9f9f9] min-h-screen flex flex-col">
      {/* NavBar */}
      <nav className="fixed top-0 left-0 right-0 h-20 bg-[#98c6ea] backdrop-blur-lg z-50 flex items-center justify-between px-8">
        <div className="flex items-center gap-4">
          <Image
            src="/Logo_Domichelis.svg"
            alt="DOMichelis Logo"
            width={67}
            height={67}
            className="w-16 h-16"
          />
        </div>

        <button
          onClick={() => router.push("/")}
          className="bg-[#001838] text-white px-6 py-2 font-bold text-base uppercase hover:opacity-90 transition-opacity"
        >
          BACK →
        </button>
      </nav>

      {/* Main */}
      <main className="flex flex-1 pt-20">
        <aside className="w-96 bg-[#f3f3f3] flex flex-col gap-6 p-6 overflow-y-auto">
          {/* Search Configuration Card */}
          <div className="bg-white rounded-none flex flex-col gap-4 p-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-bold text-xl text-[#001838] uppercase">
                KONFIGURASI PENCARIAN
              </h2>
            </div>

            {/* URL/HTML */}
            <div className="bg-[#eee] flex gap-1 p-1 rounded-none">
              <button
                onClick={() => setInputMode("URL")}
                className={`flex-1 py-2 px-3 font-normal text-xs uppercase tracking-wide transition-colors ${
                  inputMode === "URL"
                    ? "bg-[#001838] text-white"
                    : "bg-transparent text-[#001838]"
                }`}
              >
                URL
              </button>
              <button
                onClick={() => setInputMode("HTML")}
                className={`flex-1 py-2 px-3 font-normal text-xs uppercase tracking-wide transition-colors ${
                  inputMode === "HTML"
                    ? "bg-[#001838] text-white"
                    : "bg-transparent text-[#001838] opacity-60"
                }`}
              >
                HTML
              </button>
            </div>

            {/* Input */}
            <div className="flex flex-col gap-3">
              {inputMode === "URL" ? (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">
                    URL TARGET
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="border-2 border-[#72787e] bg-white text-[#6b7280] font-normal text-sm py-3 px-4 rounded-none focus:outline-none focus:border-[#001838]"
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">
                    HTML CONTENT
                  </label>
                  <textarea
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    placeholder="Paste your HTML here..."
                    rows={4}
                    className="border-2 border-[#72787e] bg-white text-[#6b7280] font-normal text-sm py-3 px-4 rounded-none focus:outline-none focus:border-[#001838]"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">
                  CSS SELECTOR
                </label>
                <input
                  type="text"
                  value={cssSelector}
                  onChange={(e) => setCssSelector(e.target.value)}
                  placeholder=".main-content > p"
                  className="border-2 border-[#72787e] bg-white text-[#6b7280] font-normal text-sm py-3 px-4 rounded-none focus:outline-none focus:border-[#001838]"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">
                  ALGORITMA
                </label>
                <select
                  value={algorithm}
                  onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
                  className="border-2 border-[#72787e] bg-white text-[#1a1c1c] font-normal text-sm py-3 px-4 rounded-none focus:outline-none focus:border-[#001838]"
                >
                  <option value="BFS">Breadth-First Search (BFS)</option>
                  <option value="DFS">Depth-First Search (DFS)</option>
                </select>
              </div>
            </div>

            {/* Search */}
            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="bg-[#e6ff00] border-b-4 border-[#001838] text-[#1a1e00] py-4 px-6 font-bold text-lg uppercase rounded-none hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? "SEARCHING..." : "CARI ELEMEN"}
            </button>

            {error && (
              <div className="text-red-600 text-xs font-normal">{error}</div>
            )}
          </div>

          {/* Stats */}
          {result && (
            <div className="bg-white rounded-none flex flex-col p-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-normal text-[#72787e] uppercase tracking-tighter">
                    ELEMEN DITEMUKAN
                  </p>
                  <p className="font-bold text-4xl text-[#001838] underline decoration-[#01DBFF] decoration-4 underline-offset-2">
                    {result.stats.elementsFound}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-normal text-[#72787e] uppercase tracking-tighter">
                    NODE DIKUNJUNGI
                  </p>
                  <p className="font-bold text-4xl text-[#001838] underline decoration-[#01DBFF] decoration-4 underline-offset-2">
                    {result.stats.nodesVisited}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-normal text-[#72787e] uppercase tracking-tighter">
                    KEDALAMAN MAKS
                  </p>
                  <p className="font-bold text-4xl text-[#001838] underline decoration-[#01DBFF] decoration-4 underline-offset-2">
                    {result.stats.maxDepth}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-normal text-[#72787e] uppercase tracking-tighter">
                    WAKTU
                  </p>
                  <p className="font-bold text-4xl text-[#001838] underline decoration-[#01DBFF] decoration-4 underline-offset-2">
                    {result.stats.timeMs}ms
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Traversal Log */}
          {result && (
            <div className="bg-white rounded-none flex flex-col h-64">
              <div className="p-6 pb-4">
                <h3 className="font-bold text-lg text-[#001838] uppercase">
                  LOG PENELUSURAN
                </h3>
              </div>

              <div
                className="flex-1 overflow-y-auto px-6 pb-6"
                ref={logContainerRef}
              >
                <div className="flex flex-col gap-1">
                  {(isSimulating ? logToSimulate : result.log).map(
                    (entry, idx) => (
                      <div
                        key={idx}
                        id={`log-entry-${idx}`}
                        className={`flex items-center gap-3 py-1 px-2 text-xs border-b border-[#eee] last:border-b-0 transition-colors ${
                          isSimulating && idx === simulationStep
                            ? "bg-[#98c6ea]"
                            : ""
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-none flex-shrink-0 ${
                            entry.type === "match"
                              ? "bg-[#99c6eb]"
                              : "bg-[#72787e]"
                          }`}
                        />
                        <span className="font-bold text-[#001838] uppercase w-12">
                          {entry.type === "match" ? "Match:" : "Visit:"}
                        </span>
                        <code className="bg-[#eee] px-2 py-0.5 font-mono text-[#1a1c1c] flex-1 break-all">
                          {entry.label}
                        </code>
                      </div>
                    ),
                  )}
                </div>
              </div>

              {/* Progress bar */}
              <div className="px-6 pb-4">
                <div className="h-1 bg-[#e8e8e8] rounded-none overflow-hidden relative">
                  <div
                    className="h-full bg-[#98c6eb] transition-all duration-300"
                    style={{
                      width: isSimulating
                        ? `${Math.min(100, ((simulationStep + 1) / Math.max(1, logToSimulate.length)) * 100)}%`
                        : "100%",
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </aside>

        {/* Right Panel */}
        <section
          id="tree-section"
          className="flex-1 p-8 overflow-auto relative"
        >
          {result && (
            <div className="bg-white rounded-none flex flex-col min-h-full">
              {/* Header */}
              <div className="border-b border-[#eee] p-6 pb-6">
                <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <h2 className="font-bold text-2xl text-[#001838] uppercase">
                      VISUALISASI DOM TREE
                    </h2>
                    <div className="relative flex gap-2">
                      <button
                        onClick={toggleSimMenu}
                        disabled={isSimulating}
                        className={`bg-[#001838] text-white px-4 py-2 font-bold text-xs uppercase transition-all ${
                          isSimulating
                            ? "opacity-50 cursor-not-allowed hidden xl:block"
                            : "hover:opacity-90"
                        }`}
                      >
                        {isSimulating ? "SIMULATING..." : "SHOW SIMULATION ▼"}
                      </button>

                      {!isSimulating && showSimMenu && (
                        <div className="absolute top-full mt-1 left-0 bg-white border-2 border-[#001838] shadow-[4px_4px_0_0_#98c6ea] z-10 flex flex-col w-56">
                          <button
                            onClick={() => startSimulation("ALL")}
                            className="text-left px-4 py-3 font-bold text-[#001838] text-xs uppercase hover:bg-[#f3f3f3] transition-colors border-b-2 border-[#eee]"
                          >
                            SIMULATE ALL NODES
                          </button>
                          <button
                            onClick={() => startSimulation("MATCH")}
                            className="text-left px-4 py-3 font-bold text-[#001838] text-xs uppercase hover:bg-[#f3f3f3] transition-colors"
                          >
                            SIMULATE MATCHES ONLY
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Legend */}
                  <div className="flex flex-wrap gap-4 xl:gap-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#001838] rounded-none" />
                      <span className="text-xs font-normal text-[#1a1c1c] uppercase">
                        ROOT
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-white border border-[#72787e] rounded-none" />
                      <span className="text-xs font-normal text-[#1a1c1c] uppercase">
                        NORMAL
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#e6ff00] rounded-none" />
                      <span className="text-xs font-normal text-[#1a1c1c] uppercase">
                        MATCH
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-[#98c6ea] rounded-none" />
                      <span className="text-xs font-normal text-[#1a1c1c] uppercase">
                        ACTIVE
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tree Container */}
              <div className="flex-1 p-6 overflow-auto bg-[#fdfdfd]">
                <TreeNode
                  node={result.tree.nodes[result.tree.rootId]}
                  tree={result.tree}
                  simActiveNodeId={simActiveNodeId}
                  simRevealedMatches={simRevealedMatches}
                  isSimulating={isSimulating}
                />
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Floating Buttons */}
      {isSimulating && (
        <div className="fixed bottom-10 right-10 z-[100] flex flex-col gap-4 items-center">
          {/* Speed Toggle */}
          <button
            onClick={toggleSimSpeed}
            className="w-12 h-12 bg-[#98c6ea] text-[#001838] font-bold text-sm rounded-full flex flex-col items-center justify-center border-4 border-[#001838] shadow-[4px_4px_0_0_#001838] hover:scale-105 active:scale-95 transition-transform"
            title="Ubah Kecepatan"
          >
            <span>{simSpeedMultiplier}x</span>
          </button>

          {/* Stop Button */}
          <button
            onClick={stopSimulation}
            className="w-16 h-16 bg-[#ff003c] rounded-full flex items-center justify-center border-4 border-[#001838] shadow-[4px_4px_0_0_#001838] hover:scale-105 active:scale-95 transition-transform"
            title="Stop Simulation"
          >
            <div className="w-5 h-5 bg-white border-2 border-[#001838] rounded-sm"></div>
          </button>
        </div>
      )}

      <Footer />
    </div>
  );
}

/**
 * Recursive tree node component
 */
interface TreeNodeProps {
  node: DomNode;
  tree: DomTree;
  simActiveNodeId: string | null;
  simRevealedMatches: Set<string>;
  isSimulating: boolean;
}

function TreeNode({
  node,
  tree,
  simActiveNodeId,
  simRevealedMatches,
  isSimulating,
}: TreeNodeProps) {
  let isNodeActive = node.isActive;
  let isNodeMatch = node.isMatch;

  if (isSimulating) {
    isNodeActive = simActiveNodeId === node.id;
    isNodeMatch = simRevealedMatches.has(node.id);
  }

  // Determine node styling based on state
  let nodeClasses =
    "px-3 py-2 font-mono text-sm rounded-none uppercase tracking-widest inline-block transition-colors";

  if (node.tag === "html") {
    nodeClasses +=
      " bg-[#001838] text-white outline outline-2 outline-[#001838]";
  } else if (isNodeActive) {
    nodeClasses +=
      " bg-[#98c6ea] text-[#011839] border-2 border-black scale-105 transform shadow-[4px_4px_0_0_#e6ff00] z-10 relative";
  } else if (isNodeMatch) {
    nodeClasses +=
      " bg-[#e6ff00] text-[#001838] border-2 border-[#001838] font-bold";
  } else {
    nodeClasses += " bg-white text-[#001838] border-2 border-[#72787e]";
  }

  // Get child nodes
  const children = node.children
    .map((childId) => tree.nodes[childId])
    .filter(Boolean);

  return (
    <div>
      <div id={`tree-node-${node.id}`} className={nodeClasses}>
        {node.tag}
      </div>

      {/* Render children with indentation and tree lines */}
      {children.length > 0 && (
        <div className="ml-6 mt-2 border-l-2 border-[#72787e] pl-4">
          {children.map((child, idx) => (
            <div key={child.id} className="mt-2">
              <TreeNode
                node={child}
                tree={tree}
                simActiveNodeId={simActiveNodeId}
                simRevealedMatches={simRevealedMatches}
                isSimulating={isSimulating}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
