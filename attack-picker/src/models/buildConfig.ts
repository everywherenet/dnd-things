import type { CharacterConfig, FeatConfig } from './character';
import type { SpellAttack, WeaponAttack } from './attacks';

export interface BuilderConfig {
  character: CharacterConfig;
  weapons: WeaponAttack[];
  spells: SpellAttack[];
  feats: FeatConfig;
}

export function createId(): string {
  return crypto.randomUUID();
}
