import { mkdir, readdir, writeFile } from "fs/promises";
import path from "path";
import type { LogEntry } from "./serializer";

interface TraversalLogMeta {
  inputMode: "URL" | "HTML";
  source: string;
  cssSelector: string;
  algorithm: "BFS" | "DFS";
  limitMode: "TOP_N" | "ALL";
  limitValue?: number;
  stats: {
    elementsFound: number;
    nodesVisited: number;
    maxDepth: number;
    timeMs: number;
  };
  log: LogEntry[];
}

function getTraversalLogDirectory(): string {
  return path.resolve(process.cwd(), "traversal_logs");
}

function sanitizeFileName(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function buildUrlFileBaseName(source: string): string {
  try {
    const parsedUrl = new URL(source);
    const pathname = parsedUrl.pathname
      .split("/")
      .filter(Boolean)
      .join("-");
    return sanitizeFileName(
      pathname ? `${parsedUrl.hostname}-${pathname}` : parsedUrl.hostname,
    );
  } catch {
    return sanitizeFileName(source);
  }
}

function buildManualFileBaseName(existingFileNames: string[]): string {
  let maxManualNumber = 0;

  for (const fileName of existingFileNames) {
    const match = /^manual(\d+)\.txt$/i.exec(fileName);
    if (!match) {
      continue;
    }

    maxManualNumber = Math.max(maxManualNumber, Number(match[1]));
  }

  return `manual${maxManualNumber + 1}`;
}

function ensureUniqueFileName(
  baseName: string,
  existingFileNames: Set<string>,
): string {
  let candidate = `${baseName}.txt`;
  let suffix = 2;

  while (existingFileNames.has(candidate.toLowerCase())) {
    candidate = `${baseName}-${suffix}.txt`;
    suffix += 1;
  }

  return candidate;
}

export async function saveTraversalLog(meta: TraversalLogMeta): Promise<string> {
  const logDirectory = getTraversalLogDirectory();
  await mkdir(logDirectory, { recursive: true });
  const existingFileNames = await readdir(logDirectory);
  const normalizedExistingNames = new Set(
    existingFileNames.map((fileName) => fileName.toLowerCase()),
  );
  const baseName =
    meta.inputMode === "URL"
      ? buildUrlFileBaseName(meta.source) || "url-log"
      : buildManualFileBaseName(existingFileNames);
  const fileName = ensureUniqueFileName(baseName, normalizedExistingNames);
  const filePath = path.join(logDirectory, fileName);

  const lines = [
    "TRAVERSAL LOG DOMICHELIS",
    `Waktu                : ${new Date().toISOString()}`,
    `Mode Input           : ${meta.inputMode}`,
    `Sumber               : ${meta.source}`,
    `Algoritma            : ${meta.algorithm}`,
    `CSS Selector         : ${meta.cssSelector}`,
    `Mode Hasil           : ${meta.limitMode === "TOP_N" ? "Top N" : "Semua"}`,
    `Nilai N              : ${meta.limitValue ?? "-"}`,
    `Elemen Ditemukan     : ${meta.stats.elementsFound}`,
    `Node Dikunjungi      : ${meta.stats.nodesVisited}`,
    `Kedalaman Maksimum   : ${meta.stats.maxDepth}`,
    `Waktu Pencarian      : ${meta.stats.timeMs} ms`,
    "",
    "TAHAPAN PENELUSURAN",
    ...meta.log.map(
      (entry, index) =>
        `${String(index + 1).padStart(4, "0")}. ${entry.type.toUpperCase()} ${entry.label}`,
    ),
    "",
  ];

  await writeFile(filePath, lines.join("\n"), "utf8");
  return filePath;
}
