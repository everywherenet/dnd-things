import { describe, expect, it } from 'vitest';
import {
  attacksFromConfig,
  buildExportManifest,
  featLabelsFromConfig,
} from '../src/export/exportManifest';
import { SWASHBUCKLER_PRESET } from '../src/models/presets';

describe('exportManifest', () => {
  it('lists enabled feats from config', () => {
    const labels = featLabelsFromConfig(SWASHBUCKLER_PRESET);
    expect(labels).toContain('Two-Weapon Fighting');
    expect(labels).toContain('Sneak Attack');
    expect(labels).not.toContain('Divine Smite');
  });

  it('summarises attacks', () => {
    const attacks = attacksFromConfig(SWASHBUCKLER_PRESET);
    expect(attacks).toHaveLength(2);
    expect(attacks[0].key).toBe('psych');
    expect(attacks[0].damageSummary).toContain('psychic');
  });

  it('builds manifest with line and char counts', () => {
    const script = 'embed\nline2\nline3';
    const m = buildExportManifest(SWASHBUCKLER_PRESET, script);
    expect(m.alias).toBe('strike');
    expect(m.lineCount).toBe(3);
    expect(m.charCount).toBe(script.length);
    expect(m.feats.length).toBeGreaterThan(0);
  });
});
