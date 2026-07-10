import type { BuilderConfig } from './buildConfig';
import { createId } from './buildConfig';

/** Matches strike-workshop weapon stats; labels use generic placeholders. */
export const SWASHBUCKLER_PRESET: BuilderConfig = {
  character: {
    name: 'Character',
    aliasName: 'strike',
    classLevel: 7,
    proficiencyBonus: 3,
    critThreshold: 20,
    useSheetDex: false,
    sneakDiceOverride: 0,
  },
  weapons: [
    {
      id: createId(),
      key: 'psych',
      label: 'Main hand (psychic)',
      hand: 'main',
      toHitBonus: 14,
      damageDie: '1d6',
      damageMod: 9,
      extraDice: '2d6',
      damageType: 'psychic',
    },
    {
      id: createId(),
      key: 'fire',
      label: 'Off hand (fire)',
      hand: 'off',
      toHitBonus: 12,
      damageDie: '1d8',
      damageMod: 7,
      extraDice: '2d6',
      damageType: 'fire',
    },
  ],
  spells: [],
  feats: {
    twoWeaponFighting: true,
    sneakAttack: true,
    divineSmite: false,
    maxSmiteSlot: 1,
    swashbucklerNote: true,
  },
};
