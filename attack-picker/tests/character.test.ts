import { describe, expect, it } from 'vitest';
import { critRangeLabel } from '../src/models/character';
import { normalizeConfig } from '../src/storage/persistence';

describe('critRangeLabel', () => {
  it('shows single 20 for default crit', () => {
    expect(critRangeLabel(20)).toBe('20');
  });

  it('shows expanded range for lower thresholds', () => {
    expect(critRangeLabel(17)).toBe('17-20');
    expect(critRangeLabel(19)).toBe('19-20');
  });
});

describe('config migration', () => {
  it('migrates legacy rogue/paladin classLevels to classLevel', () => {
    const config = normalizeConfig({
      character: {
        name: 'Test',
        aliasName: 'strike',
        classLevels: { rogue: 9, paladin: 2 },
        critThreshold: 19,
      },
      weapons: [],
      spells: [],
      feats: {},
    });
    expect(config.character.classLevel).toBe(9);
    expect(config.character.critThreshold).toBe(19);
  });
});
