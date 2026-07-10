/** Minimum natural d20 roll that counts as a critical hit (e.g. 17 means crit on 17-20). */
export type CritThreshold = 15 | 16 | 17 | 18 | 19 | 20;

export const CRIT_THRESHOLD_OPTIONS: CritThreshold[] = [20, 19, 18, 17, 16, 15];

export function critRangeLabel(threshold: number): string {
  if (threshold >= 20) {
    return '20';
  }
  return `${threshold}-20`;
}

export interface CharacterConfig {
  name: string;
  aliasName: string;
  /** Used for sneak scaling fallback when sheet has no Rogue level and sneak override is 0. */
  classLevel: number;
  proficiencyBonus: number;
  critThreshold: CritThreshold;
  useSheetDex: boolean;
  /** 0 = derive from Rogue level on Avrae sheet, then class level fallback */
  sneakDiceOverride: number;
}

export interface FeatConfig {
  twoWeaponFighting: boolean;
  sneakAttack: boolean;
  divineSmite: boolean;
  maxSmiteSlot: number;
  swashbucklerNote: boolean;
}
