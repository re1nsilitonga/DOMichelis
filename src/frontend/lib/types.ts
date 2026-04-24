// Mode2
export type Algorithm = 'BFS' | 'DFS';
export type InputMode = 'URL' | 'HTML';

// Buat settingan searchnya
export interface SearchConfig {
  inputMode: InputMode;
  url: string;
  htmlContent: string;
  cssSelector: string;
  algorithm: Algorithm;
}

// DOM Tree node buat visualisasi
export interface DomNode {
  id: string;        // ID internal (node-0, node-1, dll
  htmlId: string;    // HTML attribute id (bisa kosong "")
  tag: string;
  classes: string[];
  children: string[]; // ID child
  parent: string | null;
  isMatch: boolean;
  isActive: boolean; // lagi divisit
  depth: number;
  textContent?: string; // inner text dari element (kalau ada)
}

export interface DomTree {
  nodes: Record<string, DomNode>;
  rootId: string;
}

// Stats
export interface SearchStats {
  elementsFound: number;
  nodesVisited: number;
  maxDepth: number;
  timeMs: number;
}

// Traversal log entry
export type LogEntryType = 'match' | 'visit';

export interface LogEntry {
  type: LogEntryType;
  label: string; // "<p.content>", dll
  nodeId: string; // ID node
}

// Hasil search
export interface SearchResult {
  stats: SearchStats;
  log: LogEntry[];
  tree: DomTree;
}

// API request payload
export interface SearchRequest {
  inputMode: InputMode;
  url?: string;
  htmlContent?: string;
  cssSelector: string;
  algorithm: Algorithm;
  limit?: number;
}

export interface LcaRequest {
  tree: DomTree;
  firstNodeId: string;
  secondNodeId: string;
}

export interface LcaResult {
  lcaNodeId: string | null;
}

// API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
