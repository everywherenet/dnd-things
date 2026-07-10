import type { SpellAttack, WeaponAttack } from '../models/attacks';
import { pyKey, pyString } from './escape';

function emitWeaponEntry(w: WeaponAttack): string {
  const lines = [
    `        "label": ${pyString(w.label)},`,
    `        "hand": ${pyString(w.hand)},`,
    `        "bonus": ${w.toHitBonus},`,
    `        "die": ${pyString(w.damageDie)},`,
    `        "mod": ${w.damageMod},`,
    `        "extra": ${pyString(w.extraDice || '0')},`,
    `        "dtype": ${pyString(w.damageType)},`,
  ];
  return `    ${pyKey(w.key)}: {\n${lines.join('\n')}\n    }`;
}

function emitSpellEntry(s: SpellAttack): string {
  const lines = [
    `        "label": ${pyString(s.label)},`,
    `        "bonus": ${s.toHitBonus},`,
    `        "dice": ${pyString(s.damageDice)},`,
    `        "mod": ${s.damageMod},`,
    `        "dtype": ${pyString(s.damageType)},`,
  ];
  return `    ${pyKey(s.key)}: {\n${lines.join('\n')}\n    }`;
}

export function emitWeaponsDict(weapons: WeaponAttack[]): string {
  if (weapons.length === 0) {
    return 'WEAPONS = {}';
  }
  const entries = weapons.map(emitWeaponEntry).join(',\n');
  return `WEAPONS = {\n${entries}\n}`;
}

export function emitSpellsDict(spells: SpellAttack[]): string {
  if (spells.length === 0) {
    return 'SPELLS = {}';
  }
  const entries = spells.map(emitSpellEntry).join(',\n');
  return `SPELLS = {\n${entries}\n}`;
}

export function emitWeaponKeysList(weapons: WeaponAttack[]): string {
  const keys = weapons.map((w) => pyString(w.key));
  return `[${keys.join(', ')}]`;
}

export function emitSpellKeysList(spells: SpellAttack[]): string {
  const keys = spells.map((s) => pyString(s.key));
  return `[${keys.join(', ')}]`;
}

export function emitDefaultMainKey(weapons: WeaponAttack[]): string {
  const main = weapons.find((w) => w.hand === 'main');
  return main ? pyString(main.key) : 'None';
}

export function emitDefaultOffKey(weapons: WeaponAttack[]): string {
  const off = weapons.find((w) => w.hand === 'off');
  return off ? pyString(off.key) : 'None';
}
