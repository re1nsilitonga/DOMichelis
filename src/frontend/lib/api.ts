import { SearchRequest, SearchResult, ApiResponse } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export async function search(req: SearchRequest): Promise<SearchResult> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.');
  }

  let data: ApiResponse<SearchResult>;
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
