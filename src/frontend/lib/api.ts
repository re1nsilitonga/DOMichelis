import {
  SearchRequest,
  SearchResult,
  LcaRequest,
  LcaResult,
  ApiResponse,
} from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

async function postJson<T>(path: string, payload: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
  }

  let data: ApiResponse<T>;
  try {
    data = await response.json();
  } catch {
    throw new Error(`Server mengembalikan respons tidak valid (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(data.error || `Terjadi kesalahan server (HTTP ${response.status}).`);
  }

  if (!data.success || !data.data) {
    throw new Error(data.error || 'Server tidak mengembalikan data.');
  }

  return data.data;
}

export async function search(req: SearchRequest): Promise<SearchResult> {
  return postJson<SearchResult>('/api/search', req);
}

export async function findLca(req: LcaRequest): Promise<LcaResult> {
  return postJson<LcaResult>('/api/lca', req);
}
