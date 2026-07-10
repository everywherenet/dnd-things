/** Trimmed types for character-service v5 mapping (not exhaustive). */

export interface DdbCharacterResponse {
  data: DdbCharacter;
}

export interface DdbCharacter {
  id: number;
  name: string;
  proficiencyBonus?: number;
  classes?: DdbClass[];
  inventory?: DdbInventoryItem[];
  spells?: DdbSpellContainer;
  classSpells?: DdbClassSpellGroup[];
}

export interface DdbClass {
  level: number;
  definition?: { name?: string };
  subclassDefinition?: { name?: string };
}

export interface DdbInventoryItem {
  equipped?: boolean;
  definition?: {
    name?: string;
    filterType?: string;
    type?: string;
    damage?: { diceString?: string; damageType?: number };
    damageType?: number;
  };
}

export interface DdbSpellContainer {
  class?: DdbSpellList[];
  race?: DdbSpellList[];
}

export interface DdbClassSpellGroup {
  characterClassId?: number;
  spells?: DdbSpell[];
}

export interface DdbSpellList {
  spells?: DdbSpell[];
}

export interface DdbSpell {
  definition?: {
    name?: string;
    level?: number;
    attackType?: number;
    range?: { range?: number };
    damage?: { diceString?: string; damageType?: number };
  };
  alwaysPrepared?: boolean;
  prepared?: boolean;
}
