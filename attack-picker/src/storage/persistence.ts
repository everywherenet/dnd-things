import type { BuilderConfig } from '../models/buildConfig';
import type { CharacterConfig, CritThreshold } from '../models/character';
import { CRIT_THRESHOLD_OPTIONS } from '../models/character';
import { SWASHBUCKLER_PRESET } from '../models/presets';

const STORAGE_KEY = 'attack-picker-config-v1';

function clampCritThreshold(value: unknown): CritThreshold {
  const n = Number(value);
  if (CRIT_THRESHOLD_OPTIONS.includes(n as CritThreshold)) {
    return n as CritThreshold;
  }
  return 20;
}

function normalizeCharacter(raw: unknown): CharacterConfig {
  const base = structuredClone(SWASHBUCKLER_PRESET.character);
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const c = raw as Record<string, unknown>;

  if (typeof c.classLevel === 'number') {
    return {
      name: typeof c.name === 'string' ? c.name : base.name,
      aliasName: typeof c.aliasName === 'string' ? c.aliasName : base.aliasName,
      classLevel: Math.min(20, Math.max(1, c.classLevel)),
      proficiencyBonus:
        typeof c.proficiencyBonus === 'number' ? c.proficiencyBonus : base.proficiencyBonus,
      critThreshold: clampCritThreshold(c.critThreshold),
      useSheetDex: Boolean(c.useSheetDex),
      sneakDiceOverride:
        typeof c.sneakDiceOverride === 'number' ? c.sneakDiceOverride : base.sneakDiceOverride,
    };
  }

  const legacy = c.classLevels as { rogue?: number; paladin?: number } | undefined;
  const classLevel = legacy?.rogue || legacy?.paladin || base.classLevel;

  return {
    name: typeof c.name === 'string' ? c.name : base.name,
    aliasName: typeof c.aliasName === 'string' ? c.aliasName : base.aliasName,
    classLevel: Math.min(20, Math.max(1, classLevel)),
    proficiencyBonus:
      typeof c.proficiencyBonus === 'number' ? c.proficiencyBonus : base.proficiencyBonus,
    critThreshold: clampCritThreshold(c.critThreshold),
    useSheetDex: Boolean(c.useSheetDex),
    sneakDiceOverride:
      typeof c.sneakDiceOverride === 'number' ? c.sneakDiceOverride : base.sneakDiceOverride,
  };
}

export function normalizeConfig(raw: unknown): BuilderConfig {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(SWASHBUCKLER_PRESET);
  }
  const data = raw as Partial<BuilderConfig>;
  const preset = SWASHBUCKLER_PRESET;
  return {
    character: normalizeCharacter(data.character),
    weapons: Array.isArray(data.weapons) ? data.weapons : structuredClone(preset.weapons),
    spells: Array.isArray(data.spells) ? data.spells : [],
    feats: data.feats ? { ...preset.feats, ...data.feats } : structuredClone(preset.feats),
  };
}

export function loadConfig(): BuilderConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(SWASHBUCKLER_PRESET);
    }
    return normalizeConfig(JSON.parse(raw));
  } catch {
    return structuredClone(SWASHBUCKLER_PRESET);
  }
}

export function saveConfig(config: BuilderConfig): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
}

export function resetToPreset(): BuilderConfig {
  const preset = structuredClone(SWASHBUCKLER_PRESET);
  saveConfig(preset);
  return preset;
}
