import {
  SearchRequest,
  SearchResult,
  ApiResponse,
  DomNode,
  DomTree,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Dummy for dev
const dummyDomTree: DomTree = {
  rootId: "root-1",
  nodes: {
    "root-1": {
      id: "root-1",
      tag: "html",
      classes: [],
      children: ["head-1", "body-1"],
      parent: null,
      isMatch: false,
      isActive: false,
      depth: 0,
    },
    "head-1": {
      id: "head-1",
      tag: "head",
      classes: [],
      children: ["title-1"],
      parent: "root-1",
      isMatch: false,
      isActive: false,
      depth: 1,
    },
    "title-1": {
      id: "title-1",
      tag: "title",
      classes: [],
      children: [],
      parent: "head-1",
      isMatch: true,
      isActive: false,
      depth: 2,
    },
    "body-1": {
      id: "body-1",
      tag: "body",
      classes: [],
      children: ["h1-1"],
      parent: "root-1",
      isMatch: false,
      isActive: false,
      depth: 1,
    },
    "h1-1": {
      id: "h1-1",
      tag: "h1",
      classes: [],
      children: [],
      parent: "body-1",
      isMatch: true,
      isActive: false,
      depth: 2,
    },
  },
};

// Dummy hasil search for dev
export const DUMMY_RESULT: SearchResult = {
  stats: {
    elementsFound: 24,
    nodesVisited: 156,
    maxDepth: 8,
    timeMs: 12,
  },
  log: [
    { type: "match", label: "<p.content>", nodeId: "root-1" },
    { type: "visit", label: "<div.wrapper>", nodeId: "root-1" },
    { type: "match", label: "<p.footer-text>", nodeId: "root-1" },
    { type: "visit", label: "<span>", nodeId: "root-1" },
    { type: "visit", label: "<ul>", nodeId: "root-1" },
  ],
  tree: dummyDomTree,
};

// Panggil API, fallback ke dummy data kalo gagal
export async function search(req: SearchRequest): Promise<SearchResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data: ApiResponse<SearchResult> = await response.json();

    if (!data.success) {
      throw new Error(data.error || "Unknown API error");
    }

    if (!data.data) {
      throw new Error("No data returned from API");
    }

    return data.data;
  } catch (error) {
    // In development, return dummy data on error
    // In production, you might want to throw the error instead
    console.warn("API call failed, using dummy data:", error);
    return DUMMY_RESULT;
  }
}
