export type ParseDdbUrlResult =
  | { ok: true; characterId: string }
  | { ok: false; error: string };

const DDB_HOSTS = new Set(['www.dndbeyond.com', 'dndbeyond.com']);
const CHARACTER_PATH = /^\/characters\/(\d+)\/?$/;

/**
 * Parse a D&D Beyond character URL or bare numeric character id.
 */
export function parseDdbUrl(input: string): ParseDdbUrlResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a D&D Beyond character URL or numeric id.' };
  }

  if (/^\d+$/.test(trimmed)) {
    return { ok: true, characterId: trimmed };
  }

  let url: URL;
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    url = new URL(withScheme);
  } catch {
    return { ok: false, error: 'Invalid URL. Use a D&D Beyond character link or numeric id.' };
  }

  if (!DDB_HOSTS.has(url.hostname.toLowerCase())) {
    return { ok: false, error: 'URL must be from dndbeyond.com.' };
  }

  const match = url.pathname.match(CHARACTER_PATH);
  if (!match) {
    return { ok: false, error: 'URL must point to /characters/<id> on D&D Beyond.' };
  }

  return { ok: true, characterId: match[1] };
}
