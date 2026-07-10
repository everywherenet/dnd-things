import type { BuilderConfig } from '../models/buildConfig';
import {
  emitDefaultMainKey,
  emitDefaultOffKey,
  emitSpellKeysList,
  emitSpellsDict,
  emitWeaponKeysList,
  emitWeaponsDict,
} from './emitWeapons';

export function emitConstants(config: BuilderConfig): string {
  const { character, feats } = config;
  return [
    emitWeaponsDict(config.weapons),
    emitSpellsDict(config.spells),
    `WEAPON_KEYS = ${emitWeaponKeysList(config.weapons)}`,
    `SPELL_KEYS = ${emitSpellKeysList(config.spells)}`,
    `DEFAULT_MAIN = ${emitDefaultMainKey(config.weapons)}`,
    `DEFAULT_OFF = ${emitDefaultOffKey(config.weapons)}`,
    `SNEAK_DICE = ${character.sneakDiceOverride}`,
    `CLASS_LEVEL = ${character.classLevel}`,
    `CRIT_ON = ${character.critThreshold}`,
    `USE_SHEET_DEX = ${character.useSheetDex ? 'True' : 'False'}`,
    `SNEAK_ENABLED = ${feats.sneakAttack ? 'True' : 'False'}`,
    `SMITE_ENABLED = ${feats.divineSmite ? 'True' : 'False'}`,
    `MAX_SMITE_SLOT = ${feats.maxSmiteSlot}`,
    `TWF_ENABLED = ${feats.twoWeaponFighting ? 'True' : 'False'}`,
    `SWASHBUCKLER_NOTE = ${feats.swashbucklerNote ? 'True' : 'False'}`,
  ].join('\n');
}

export { DRAC2_LOGIC } from './drac2Logic';
