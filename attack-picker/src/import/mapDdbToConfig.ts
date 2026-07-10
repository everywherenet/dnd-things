import type { BuilderConfig } from '../models/buildConfig';
import { createId } from '../models/buildConfig';
import type { SpellAttack, WeaponAttack } from '../models/attacks';
import type { FeatConfig } from '../models/character';
import type { DdbCharacter, DdbInventoryItem, DdbSpell } from './ddbTypes';

export type ImportWarningCode =
  | 'to_hit_manual'
  | 'damage_mod_manual'
  | 'spell_attack_skipped'
  | 'no_weapons'
  | 'multiclass_heuristic';

export interface ImportWarning {
  code: ImportWarningCode;
  message: string;
}

export interface MapDdbResult {
  config: BuilderConfig;
  warnings: ImportWarning[];
}

const DAMAGE_TYPE_NAMES: Record<number, string> = {
  1: 'acid',
  2: 'cold',
  3: 'fire',
  4: 'force',
  5: 'lightning',
  6: 'necrotic',
  7: 'poison',
  8: 'psychic',
  9: 'radiant',
  10: 'thunder',
  11: 'bludgeoning',
  12: 'piercing',
  13: 'slashing',
};

export function slugKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24) || 'weapon';
}

function parseLeadingDie(diceString: string | undefined): string {
  if (!diceString) return '1d6';
  const m = diceString.match(/\d+d\d+/i);
  return m ? m[0].toLowerCase() : '1d6';
}

function damageTypeName(typeId: number | undefined): string {
  if (typeId && DAMAGE_TYPE_NAMES[typeId]) {
    return DAMAGE_TYPE_NAMES[typeId];
  }
  return 'slashing';
}

function isWeaponItem(item: DdbInventoryItem): boolean {
  const ft = item.definition?.filterType?.toLowerCase() ?? '';
  const t = item.definition?.type?.toLowerCase() ?? '';
  return ft.includes('weapon') || t === 'weapon';
}

function mapWeapons(data: DdbCharacter, warnings: ImportWarning[]): WeaponAttack[] {
  const equipped = (data.inventory ?? []).filter((i) => i.equipped && isWeaponItem(i));
  if (equipped.length === 0) {
    warnings.push({
      code: 'no_weapons',
      message: 'No equipped weapons found; add weapons manually in Attack Builder.',
    });
    return [];
  }

  warnings.push({
    code: 'to_hit_manual',
    message: 'To-hit and damage mods may need manual entry; enable Use sheet Dex or edit in Attack Builder.',
  });
  warnings.push({
    code: 'damage_mod_manual',
    message: 'Damage modifier not computed from JSON; verify values after import.',
  });

  return equipped.map((item, index) => {
    const name = item.definition?.name ?? 'Weapon';
    const keyBase = slugKey(name);
    const key = index > 0 ? `${keyBase}${index + 1}` : keyBase;
    const dmg = item.definition?.damage;
    return {
      id: createId(),
      key,
      label: name,
      hand: index === 0 ? 'main' : 'off',
      toHitBonus: 0,
      damageDie: parseLeadingDie(dmg?.diceString),
      damageMod: 0,
      extraDice: '0',
      damageType: damageTypeName(dmg?.damageType ?? item.definition?.damageType),
    } satisfies WeaponAttack;
  });
}

function collectSpells(data: DdbCharacter): DdbSpell[] {
  const out: DdbSpell[] = [];
  const root = data.spells;
  if (root?.class) {
    for (const group of root.class) {
      if (group.spells) out.push(...group.spells);
    }
  }
  if (root?.race) {
    for (const group of root.race) {
      if (group.spells) out.push(...group.spells);
    }
  }
  for (const group of data.classSpells ?? []) {
    if (group.spells) out.push(...group.spells);
  }
  return out;
}

function isAttackSpell(spell: DdbSpell): boolean {
  const def = spell.definition;
  if (!def) return false;
  if (def.attackType && def.attackType > 0) return true;
  const range = def.range?.range;
  return typeof range === 'number' && range > 0 && Boolean(def.damage?.diceString);
}

function mapSpells(data: DdbCharacter, warnings: ImportWarning[]): SpellAttack[] {
  const candidates = collectSpells(data).filter(isAttackSpell);
  if (candidates.length === 0) {
    warnings.push({
      code: 'spell_attack_skipped',
      message: 'No spell attacks detected; add spell attacks manually if needed.',
    });
    return [];
  }

  const usedKeys = new Set<string>();
  return candidates.map((spell, index) => {
    const name = spell.definition?.name ?? `Spell ${index + 1}`;
    let key = slugKey(name);
    if (usedKeys.has(key)) {
      key = `${key}${index + 1}`;
    }
    usedKeys.add(key);
    const dmg = spell.definition?.damage;
    return {
      id: createId(),
      key,
      label: name,
      toHitBonus: 0,
      damageDice: parseLeadingDie(dmg?.diceString),
      damageMod: 0,
      damageType: damageTypeName(dmg?.damageType),
    } satisfies SpellAttack;
  });
}

function classLevels(data: DdbCharacter): {
  total: number;
  rogue: number;
  paladin: number;
  swashbuckler: boolean;
} {
  let total = 0;
  let rogue = 0;
  let paladin = 0;
  let swashbuckler = false;

  for (const cls of data.classes ?? []) {
    const level = cls.level ?? 0;
    total += level;
    const name = (cls.definition?.name ?? '').toLowerCase();
    const sub = (cls.subclassDefinition?.name ?? '').toLowerCase();
    if (name.includes('rogue')) rogue += level;
    if (name.includes('paladin')) paladin += level;
    if (name.includes('rogue') && sub.includes('swashbuckler')) swashbuckler = true;
  }

  return { total: total || 1, rogue, paladin, swashbuckler };
}

function maxSmiteSlot(paladinLevel: number): number {
  if (paladinLevel <= 0) return 1;
  if (paladinLevel >= 17) return 5;
  if (paladinLevel >= 13) return 4;
  if (paladinLevel >= 9) return 3;
  if (paladinLevel >= 5) return 2;
  return 1;
}

function mapFeats(data: DdbCharacter, weapons: WeaponAttack[]): FeatConfig {
  const { rogue, paladin, swashbuckler } = classLevels(data);
  const oneHandedEquipped = weapons.filter((w) => w.hand === 'main' || w.hand === 'off').length >= 2;
  return {
    twoWeaponFighting: oneHandedEquipped,
    sneakAttack: rogue > 0,
    divineSmite: paladin > 0,
    maxSmiteSlot: maxSmiteSlot(paladin),
    swashbucklerNote: swashbuckler,
  };
}

/**
 * Map D&D Beyond character-service JSON to BuilderConfig with review warnings.
 */
export function mapDdbToConfig(
  data: DdbCharacter,
  existingAlias = 'attack',
): MapDdbResult {
  const warnings: ImportWarning[] = [];
  const levels = classLevels(data);

  if ((data.classes?.length ?? 0) > 1) {
    warnings.push({
      code: 'multiclass_heuristic',
      message: 'Multiclass detected; feat toggles are heuristic — verify on Feats tab.',
    });
  }

  const weapons = mapWeapons(data, warnings);
  const spells = mapSpells(data, warnings);

  const config: BuilderConfig = {
    character: {
      name: data.name,
      aliasName: existingAlias,
      classLevel: Math.min(20, Math.max(1, levels.total)),
      proficiencyBonus: data.proficiencyBonus ?? 2,
      critThreshold: 20,
      useSheetDex: true,
      sneakDiceOverride: 0,
    },
    weapons,
    spells,
    feats: mapFeats(data, weapons),
  };

  return { config, warnings };
}
