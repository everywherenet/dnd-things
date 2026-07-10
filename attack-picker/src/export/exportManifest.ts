import type { BuilderConfig } from '../models/buildConfig';
import type { SpellAttack, WeaponAttack } from '../models/attacks';

export interface ManifestAttackLine {
  kind: 'weapon' | 'spell';
  label: string;
  key: string;
  damageSummary: string;
}

export interface ExportManifest {
  alias: string;
  feats: string[];
  attacks: ManifestAttackLine[];
  lineCount: number;
  charCount: number;
}

function weaponDamageSummary(w: WeaponAttack): string {
  const extra = w.extraDice && w.extraDice !== '0' ? ` + ${w.extraDice}` : '';
  const mod = w.damageMod >= 0 ? `+${w.damageMod}` : String(w.damageMod);
  return `${w.damageDie}${mod}${extra} ${w.damageType}`;
}

function spellDamageSummary(s: SpellAttack): string {
  const mod = s.damageMod >= 0 ? `+${s.damageMod}` : String(s.damageMod);
  return `${s.damageDice}${mod} ${s.damageType}`;
}

export function featLabelsFromConfig(config: BuilderConfig): string[] {
  const f = config.feats;
  const labels: string[] = [];
  if (f.twoWeaponFighting) labels.push('Two-Weapon Fighting');
  if (f.sneakAttack) labels.push('Sneak Attack');
  if (f.divineSmite) labels.push(`Divine Smite (max slot ${f.maxSmiteSlot})`);
  if (f.swashbucklerNote) labels.push('Swashbuckler note');
  return labels;
}

export function attacksFromConfig(config: BuilderConfig): ManifestAttackLine[] {
  const weapons: ManifestAttackLine[] = config.weapons.map((w) => ({
    kind: 'weapon',
    label: w.label,
    key: w.key,
    damageSummary: weaponDamageSummary(w),
  }));
  const spells: ManifestAttackLine[] = config.spells.map((s) => ({
    kind: 'spell',
    label: s.label,
    key: s.key,
    damageSummary: spellDamageSummary(s),
  }));
  return [...weapons, ...spells];
}

export function buildExportManifest(config: BuilderConfig, script: string): ExportManifest {
  const lines = script ? script.split('\n') : [];
  return {
    alias: config.character.aliasName || 'attack',
    feats: featLabelsFromConfig(config),
    attacks: attacksFromConfig(config),
    lineCount: lines.length,
    charCount: script.length,
  };
}

/** Display-only damage string for a weapon card. */
export function formatWeaponPreview(w: WeaponAttack): string {
  return weaponDamageSummary(w);
}

/** Last N lines of script for builder preview. */
export function scriptPreviewTail(script: string, lineCount = 20): string {
  const lines = script.split('\n');
  if (lines.length <= lineCount) return script;
  return lines.slice(-lineCount).join('\n');
}
