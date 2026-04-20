'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState, useRef, useCallback } from 'react';
import Footer from '@/components/Footer';
import {
  SearchResult,
  SearchRequest,
  Algorithm,
  InputMode,
  DomNode,
  DomTree,
} from '@/lib/types';
import { search } from '@/lib/api';

const ANIMATION_INTERVAL_MS = 180;

export default function MainPage() {
  const router = useRouter();

  // STATES!
  // Form
  const [inputMode, setInputMode] = useState<InputMode>('URL');
  const [url, setUrl] = useState('');
  const [htmlContent, setHtmlContent] = useState('');
  const [cssSelector, setCssSelector] = useState('');
  const [algorithm, setAlgorithm] = useState<Algorithm>('BFS');
  const [limitMode, setLimitMode] = useState<'all' | 'topN'>('all');
  const [limitN, setLimitN] = useState(10);

  // Result
  const [result, setResult] = useState<SearchResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Animation
  const [currentLogIndex, setCurrentLogIndex] = useState<number>(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const animTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Zoom
  const [zoomLevel, setZoomLevel] = useState(1);
  const ZOOM_STEP = 0.15;
  const ZOOM_MIN = 0.3;
  const ZOOM_MAX = 3;


  async function handleSearch() {
    setIsLoading(true);
    setError(null);
    stopAnimation();
    setCurrentLogIndex(-1);

    try {
      const req: SearchRequest = {
        inputMode,
        url: inputMode === 'URL' ? url : undefined,
        htmlContent: inputMode === 'HTML' ? htmlContent : undefined,
        cssSelector,
        algorithm,
        ...(limitMode === 'topN' ? { limit: limitN } : {}),
      };

      const res = await search(req);
      setResult(res);
      setCurrentLogIndex(res.log.length - 1);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal terhubung ke server.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }

  const stopAnimation = useCallback(() => {
    if (animTimerRef.current) {
      clearInterval(animTimerRef.current);
      animTimerRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startAnimation = useCallback((fromIndex: number, totalLength: number) => {
    if (animTimerRef.current) clearInterval(animTimerRef.current);

    let idx = fromIndex;
    setIsPlaying(true);

    animTimerRef.current = setInterval(() => {
      idx += 1;
      setCurrentLogIndex(idx);

      if (idx >= totalLength - 1) {
        clearInterval(animTimerRef.current!);
        animTimerRef.current = null;
        setIsPlaying(false);
      }
    }, ANIMATION_INTERVAL_MS);
  }, []);

  const handlePlay = () => {
    if (!result) return;
    const total = result.log.length;
    setCurrentLogIndex(-1);
    setTimeout(() => startAnimation(-1, total), 50);
  };

  const handlePause = () => stopAnimation();

  const handleSkipAll = () => {
    stopAnimation();
    if (result) setCurrentLogIndex(result.log.length - 1);
  };

  const handleReset = () => {
    stopAnimation();
    setCurrentLogIndex(-1);
  };

  const visibleLog = result
    ? currentLogIndex === -1
      ? []
      : result.log.slice(0, currentLogIndex + 1)
    : [];

  const activeNodeId = visibleLog.length > 0 ? visibleLog[visibleLog.length - 1].nodeId : null;
  const activeLabel = visibleLog.length > 0 ? visibleLog[visibleLog.length - 1].label : null;

  const matchedNodeIds = new Set(
    visibleLog.filter((e) => e.type === 'match').map((e) => e.nodeId)
  );

  const progressPct =
    result && result.log.length > 0
      ? Math.round(((currentLogIndex + 1) / result.log.length) * 100)
      : 0;

  return (
    <div className="w-full bg-[#f9f9f9] min-h-screen flex flex-col">
      {/* NavBar */}
      <nav className="fixed top-0 left-0 right-0 h-16 lg:h-20 bg-[#98c6ea] backdrop-blur-lg z-50 flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-4">
          <Image src="/Logo_Domichelis.svg" alt="DOMichelis Logo" width={67} height={67} className="w-12 h-12 lg:w-16 lg:h-16" />
        </div>
        <button
          onClick={() => router.push('/')}
          className="bg-[#001838] text-white px-4 py-1.5 lg:px-6 lg:py-2 font-bold text-sm lg:text-base uppercase hover:opacity-90 transition-opacity"
        >
          BACK
        </button>
      </nav>

      {/* Main */}
      <main className="flex flex-col lg:flex-row flex-1 pt-16 lg:pt-20">
        {/* Left Panel */}
        <aside className="w-full lg:w-96 bg-[#f3f3f3] flex flex-col gap-4 lg:gap-6 p-4 lg:p-6 overflow-y-auto">

          {/* Konfigurasi Pencarian */}
          <div className="bg-white flex flex-col gap-4 p-4 lg:p-6">
            <h2 className="font-bold text-lg lg:text-xl text-[#001838] uppercase">KONFIGURASI PENCARIAN</h2>

            {/* Toggle URL / HTML */}
            <div className="bg-[#eee] flex gap-1 p-1">
              {(['URL', 'HTML'] as InputMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setInputMode(mode)}
                  className={`flex-1 py-2 px-3 font-normal text-xs uppercase tracking-wide transition-colors ${
                    inputMode === mode ? 'bg-[#001838] text-white' : 'bg-transparent text-[#001838]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex flex-col gap-3">
              {inputMode === 'URL' ? (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">URL TARGET</label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="border-2 border-[#72787e] bg-white text-[#6b7280] text-sm py-3 px-4 focus:outline-none focus:border-[#001838]"
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">HTML CONTENT</label>
                  <textarea
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    placeholder="Paste your HTML here..."
                    rows={4}
                    className="border-2 border-[#72787e] bg-white text-[#6b7280] text-sm py-3 px-4 focus:outline-none focus:border-[#001838]"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">CSS SELECTOR</label>
                <input
                  type="text"
                  value={cssSelector}
                  onChange={(e) => setCssSelector(e.target.value)}
                  placeholder=".main-content > p"
                  className="border-2 border-[#72787e] bg-white text-[#6b7280] text-sm py-3 px-4 focus:outline-none focus:border-[#001838]"
                />
                {/* Hint pills */}
                <div className="flex gap-2 flex-wrap mt-1">
                  {['p.text', 'div > a', '#id .cls', 'h1 ~ p'].map((hint) => (
                    <button
                      key={hint}
                      onClick={() => setCssSelector(hint)}
                      className="bg-[#eee] text-[#001838] text-xs px-2 py-1 font-mono hover:bg-[#ddd] transition-colors"
                    >
                      {hint}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">ALGORITMA</label>
                <select
                  value={algorithm}
                  onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
                  className="border-2 border-[#72787e] bg-white text-[#1a1c1c] text-sm py-3 px-4 focus:outline-none focus:border-[#001838]"
                >
                  <option value="BFS">Breadth-First Search (BFS)</option>
                  <option value="DFS">Depth-First Search (DFS)</option>
                </select>
              </div>

              {/* Limit hasil */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-normal text-[#72787e] uppercase tracking-widest">JUMLAH HASIL</label>
                <div className="flex gap-1 bg-[#eee] p-1">
                  {(['all', 'topN'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setLimitMode(mode)}
                      className={`flex-1 py-2 px-3 text-xs uppercase tracking-wide transition-colors ${
                        limitMode === mode ? 'bg-[#001838] text-white' : 'bg-transparent text-[#001838]'
                      }`}
                    >
                      {mode === 'all' ? 'SEMUA' : 'TOP N'}
                    </button>
                  ))}
                </div>
                {limitMode === 'topN' && (
                  <div className="flex items-center gap-2 mt-1">
                    <label className="text-xs text-[#72787e] uppercase tracking-widest">N =</label>
                    <input
                      type="number"
                      min={1}
                      value={limitN}
                      onChange={(e) => setLimitN(Math.max(1, parseInt(e.target.value) || 1))}
                      className="border-2 border-[#72787e] bg-white text-[#1a1c1c] text-sm py-2 px-3 w-20 focus:outline-none focus:border-[#001838]"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={isLoading}
              className="bg-[#e6ff00] border-b-4 border-[#001838] text-[#1a1e00] py-3 px-4 lg:py-4 lg:px-6 font-bold text-base lg:text-lg uppercase hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {isLoading ? 'SEARCHING...' : 'CARI ELEMEN'}
            </button>

            {error && (
              <div className="flex items-start gap-3 bg-red-50 border-l-4 border-red-500 px-4 py-3 text-sm">
                <span className="text-red-500 font-bold flex-shrink-0">✕</span>
                <span className="text-red-700">{error}</span>
              </div>
            )}
          </div>

          {/* Stats */}
          {result && (
            <div className="bg-white flex flex-col p-4 lg:p-6">
              <div className="grid grid-cols-2 gap-4 lg:gap-6">
                {[
                  { label: 'ELEMEN DITEMUKAN', value: result.stats.elementsFound },
                  { label: 'NODE DIKUNJUNGI', value: result.stats.nodesVisited },
                  { label: 'KEDALAMAN MAKS', value: result.stats.maxDepth },
                  { label: 'WAKTU', value: `${result.stats.timeMs}ms` },
                ].map((stat) => (
                  <div key={stat.label} className="flex flex-col gap-2">
                    <p className="text-xs font-normal text-[#72787e] uppercase tracking-tighter">{stat.label}</p>
                    <p className="font-bold text-2xl lg:text-4xl text-[#001838] underline decoration-[#01DBFF] decoration-4 underline-offset-2">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Traversal Log */}
          {result && (
            <div className="bg-white flex flex-col">
              {/* Header + kontrol */}
              <div className="p-4 pb-2 flex items-center justify-between">
                <h3 className="font-bold text-base text-[#001838] uppercase">LOG PENELUSURAN</h3>
                <div className="flex gap-1">
                  {!isPlaying ? (
                    <button
                      onClick={handlePlay}
                      title="Play"
                      className="bg-[#001838] text-white text-xs px-2 py-1 font-bold hover:opacity-80"
                    >
                      PLAY
                    </button>
                  ) : (
                    <button
                      onClick={handlePause}
                      title="Pause"
                      className="bg-[#001838] text-white text-xs px-2 py-1 font-bold hover:opacity-80"
                    >
                      PAUSE
                    </button>
                  )}
                  <button
                    onClick={handleSkipAll}
                    title="Skip to end"
                    className="bg-[#72787e] text-white text-xs px-2 py-1 font-bold hover:opacity-80"
                  >
                    SKIP
                  </button>
                  <button
                    onClick={handleReset}
                    title="Reset"
                    className="bg-[#eee] text-[#001838] text-xs px-2 py-1 font-bold hover:opacity-80"
                  >
                    RESET
                  </button>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1 bg-[#e8e8e8] mx-4">
                <div
                  className="h-full bg-[#001838] transition-all duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              {/* Counter */}
              <div className="px-4 py-1">
                <span className="text-xs text-[#72787e]">
                  {currentLogIndex + 1} / {result.log.length} node
                  {visibleLog.filter((e) => e.type === 'match').length > 0 && (
                    <span className="text-[#001838] font-bold ml-2">
                      · {visibleLog.filter((e) => e.type === 'match').length} match
                    </span>
                  )}
                </span>
              </div>

              {/* Log entries */}
              <div className="flex-1 overflow-y-auto max-h-64 px-4 pb-4">
                {currentLogIndex === -1 ? (
                  <p className="text-xs text-[#72787e] text-center py-8">
                    Tekan "PLAY" untuk mulai animasi traversal
                  </p>
                ) : (
                  <div className="flex flex-col gap-1">
                    {visibleLog.map((entry, idx) => {
                      const isLatest = idx === visibleLog.length - 1;
                      return (
                        <div
                          key={idx}
                          className={`flex items-center gap-3 py-1 px-2 text-xs border-b border-[#eee] last:border-b-0 transition-all ${
                            isLatest ? 'bg-[#f5f5f5]' : ''
                          }`}
                        >
                          <div
                            className={`w-2 h-2 flex-shrink-0 ${
                              entry.type === 'match' ? 'bg-[#e6ff00] border border-[#001838]' : 'bg-[#72787e]'
                            }`}
                          />
                          <span className={`font-bold uppercase w-12 ${entry.type === 'match' ? 'text-[#001838]' : 'text-[#72787e]'}`}>
                            {entry.type === 'match' ? 'Match:' : 'Visit:'}
                          </span>
                          <code className="bg-[#eee] px-2 py-0.5 font-mono text-[#1a1c1c] flex-1 break-all">
                            {entry.label}
                          </code>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>

        {/* Right Panel */}
        <section className="flex-1 p-4 lg:p-8 overflow-auto">
          {result ? (
            <div className="bg-white flex flex-col min-h-full">
              {/* Header */}
              <div className="border-b border-[#eee] p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-bold text-lg lg:text-2xl text-[#001838] uppercase">VISUALISASI DOM TREE</h2>
                    <p className="text-xs text-[#72787e] mt-1 uppercase tracking-wide">
                      Algoritma: <span className="text-[#001838] font-bold">{algorithm}</span>
                      {activeLabel && (
                        <span className="ml-4">
                          Aktif: <span className="font-mono text-[#001838]">{activeLabel}</span>
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 lg:gap-6 flex-wrap">
                    {/* Legend */}
                    {[
                      { color: 'bg-[#001838]', label: 'ROOT' },
                      { color: 'bg-white border border-[#72787e]', label: 'NORMAL' },
                      { color: 'bg-[#e6ff00] border border-[#001838]', label: 'MATCH' },
                      { color: 'bg-[#98c6ea] border border-[#001838]', label: 'ACTIVE' },
                    ].map(({ color, label }) => (
                      <div key={label} className="flex items-center gap-2">
                        <div className={`w-3 h-3 ${color}`} />
                        <span className="text-xs font-normal text-[#1a1c1c] uppercase">{label}</span>
                      </div>
                    ))}

                    {/* Zoom controls */}
                    <div className="flex items-center gap-1 ml-4 border-l border-[#eee] pl-4">
                      <button
                        onClick={() => setZoomLevel((z) => Math.max(ZOOM_MIN, z - ZOOM_STEP))}
                        className="bg-[#001838] text-white w-7 h-7 flex items-center justify-center font-bold text-sm hover:opacity-80 transition-opacity"
                      >
                        −
                      </button>
                      <span className="text-xs text-[#72787e] w-12 text-center font-mono">
                        {Math.round(zoomLevel * 100)}%
                      </span>
                      <button
                        onClick={() => setZoomLevel((z) => Math.min(ZOOM_MAX, z + ZOOM_STEP))}
                        className="bg-[#001838] text-white w-7 h-7 flex items-center justify-center font-bold text-sm hover:opacity-80 transition-opacity"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tree */}
              <div className="flex-1 p-4 lg:p-6 overflow-auto bg-[#fdfdfd]">
                <div
                  style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top left', transition: 'transform 0.15s ease' }}
                >
                  <TreeNode
                    node={result.tree.nodes[result.tree.rootId]}
                    tree={result.tree}
                    activeNodeId={activeNodeId}
                    matchedNodeIds={matchedNodeIds}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <div className="text-6xl opacity-20"></div>
              <h3 className="font-bold text-2xl text-[#001838] uppercase">MULAI PENELUSURAN</h3>
              <p className="text-sm text-[#72787e] max-w-sm">
                Masukkan URL atau HTML, tulis CSS selector, lalu klik CARI ELEMEN.
              </p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

// TreeNode
interface TreeNodeProps {
  node: DomNode;
  tree: DomTree;
  activeNodeId: string | null;
  matchedNodeIds: Set<string>;
}

function getNodeLabel(node: DomNode): string {
  const id = node.htmlId ? `#${node.htmlId}` : '';
  const classes = node.classes.map((c) => `.${c}`).join('');
  return `<${node.tag}${id}${classes}>`;
}

function TreeNode({ node, tree, activeNodeId, matchedNodeIds }: TreeNodeProps) {
  const label = getNodeLabel(node);

  const isRoot = node.tag === 'html' || node.parent === null;
  const isActive = activeNodeId === node.id;
  const isMatch = matchedNodeIds.has(node.id);

  let nodeClasses =
    'px-3 py-1.5 font-mono text-xs uppercase tracking-widest inline-block transition-all duration-200 ';

  if (isRoot) {
    nodeClasses += 'bg-[#001838] text-white';
  } else if (isMatch && isActive) {
    nodeClasses += 'bg-[#e6ff00] text-[#001838] border-4 border-[#001838] scale-105';
  } else if (isMatch) {
    nodeClasses += 'bg-[#e6ff00] text-[#001838] border-2 border-[#001838]';
  } else if (isActive) {
    nodeClasses += 'bg-[#98c6ea] text-[#001838] border-2 border-[#001838] scale-105';
  } else {
    nodeClasses += 'bg-white text-[#001838] border border-[#72787e]';
  }

  const children = node.children
    .map((childId) => tree.nodes[childId])
    .filter(Boolean);

  return (
    <div>
      <div className={nodeClasses}>{label}</div>
      {children.length > 0 && (
        <div className="ml-5 mt-1">
          {children.map((child, idx) => (
            <div key={child.id} className="flex mt-1.5">
              {/* | sama - */}
              <div className="flex flex-col items-center mr-2 flex-shrink-0" style={{ width: 12 }}>
                <div style={{ width: 2, height: 12, background: '#e5e7eb', flexShrink: 0 }} />
                <div style={{ width: 12, height: 2, background: '#e5e7eb', flexShrink: 0 }} />
                {idx < children.length - 1 && (
                  <div style={{ width: 2, flex: 1, background: '#e5e7eb', minHeight: 8 }} />
                )}
              </div>
              <TreeNode
                node={child}
                tree={tree}
                activeNodeId={activeNodeId}
                matchedNodeIds={matchedNodeIds}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
