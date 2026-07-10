import type { DdbCharacterResponse } from './ddbTypes';

export type FetchCharacterResult =
  | { ok: true; data: DdbCharacterResponse }
  | { ok: false; error: string; status?: number };

const API_PATH = '/api/ddb/character/v5/character';

/**
 * Fetch character JSON via dev proxy (`/api/ddb` → character-service).
 */
export async function fetchCharacter(characterId: string): Promise<FetchCharacterResult> {
  const url = `${API_PATH}/${encodeURIComponent(characterId)}?includeCustomItems=true`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      if (res.status === 403 || res.status === 401) {
        return {
          ok: false,
          status: res.status,
          error:
            'Character is not accessible. Set the sheet to Public on D&D Beyond, or paste JSON below.',
        };
      }
      if (res.status === 404) {
        return { ok: false, status: 404, error: 'Character not found. Check the URL or id.' };
      }
      return {
        ok: false,
        status: res.status,
        error: `Fetch failed (${res.status}). Try paste JSON instead.`,
      };
    }
    const data = (await res.json()) as DdbCharacterResponse;
    if (!data?.data?.name) {
      return { ok: false, error: 'Unexpected response shape from character service.' };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      error: 'Network error. Use paste JSON if CORS blocks the request in production.',
    };
  }
}

/**
 * Parse pasted JSON from character service (full response or inner `data`).
 */
export function parsePastedCharacterJson(raw: string): FetchCharacterResult {
  try {
    const parsed = JSON.parse(raw) as DdbCharacterResponse & { name?: string };
    if (parsed.data?.name) {
      return { ok: true, data: parsed as DdbCharacterResponse };
    }
    if (typeof parsed.name === 'string') {
      return { ok: true, data: { data: parsed } as unknown as DdbCharacterResponse };
    }
    return { ok: false, error: 'JSON does not look like a D&D Beyond character export.' };
  } catch {
    return { ok: false, error: 'Invalid JSON.' };
  }
}
