import { describe, expect, it } from 'vitest';
import { parseDdbUrl } from '../src/import/parseDdbUrl';

describe('parseDdbUrl', () => {
  it('accepts bare numeric id', () => {
    const r = parseDdbUrl('75634041');
    expect(r).toEqual({ ok: true, characterId: '75634041' });
  });

  it('parses full https URL', () => {
    const r = parseDdbUrl('https://www.dndbeyond.com/characters/75634041');
    expect(r).toEqual({ ok: true, characterId: '75634041' });
  });

  it('parses URL without scheme', () => {
    const r = parseDdbUrl('www.dndbeyond.com/characters/99');
    expect(r).toEqual({ ok: true, characterId: '99' });
  });

  it('rejects empty input', () => {
    const r = parseDdbUrl('  ');
    expect(r.ok).toBe(false);
  });

  it('rejects wrong host', () => {
    const r = parseDdbUrl('https://example.com/characters/1');
    expect(r.ok).toBe(false);
  });

  it('rejects wrong path', () => {
    const r = parseDdbUrl('https://www.dndbeyond.com/profile/1');
    expect(r.ok).toBe(false);
  });
});
