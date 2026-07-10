import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { DdbCharacterResponse } from '../src/import/ddbTypes';
import { mapDdbToConfig, slugKey } from '../src/import/mapDdbToConfig';

const fixturePath = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'ddb-sample.json');
const fixture = JSON.parse(readFileSync(fixturePath, 'utf-8')) as DdbCharacterResponse;

describe('slugKey', () => {
  it('slugifies names', () => {
    expect(slugKey('Last Breath')).toBe('lastbreath');
  });
});

describe('mapDdbToConfig', () => {
  it('maps character and class level from fixture', () => {
    const { config, warnings } = mapDdbToConfig(fixture.data, 'strike');
    expect(config.character.name).toBe('Test Rogue');
    expect(config.character.classLevel).toBe(7);
    expect(config.character.proficiencyBonus).toBe(3);
    expect(config.character.useSheetDex).toBe(true);
    expect(config.character.aliasName).toBe('strike');
    expect(warnings.some((w) => w.code === 'multiclass_heuristic')).toBe(true);
  });

  it('maps equipped weapons only', () => {
    const { config } = mapDdbToConfig(fixture.data);
    expect(config.weapons).toHaveLength(2);
    expect(config.weapons[0].label).toBe('Rapier');
    expect(config.weapons[0].hand).toBe('main');
    expect(config.weapons[1].hand).toBe('off');
    expect(config.weapons[0].damageDie).toBe('1d8');
  });

  it('enables sneak and swashbuckler from classes', () => {
    const { config } = mapDdbToConfig(fixture.data);
    expect(config.feats.sneakAttack).toBe(true);
    expect(config.feats.swashbucklerNote).toBe(true);
    expect(config.feats.twoWeaponFighting).toBe(true);
    expect(config.feats.divineSmite).toBe(false);
  });

  it('maps attack spells', () => {
    const { config } = mapDdbToConfig(fixture.data);
    expect(config.spells).toHaveLength(1);
    expect(config.spells[0].key).toBe('firebolt');
    expect(config.spells[0].damageDice).toBe('1d10');
  });
});
