export interface WeaponAttack {
  id: string;
  key: string;
  label: string;
  hand: 'main' | 'off';
  toHitBonus: number;
  damageDie: string;
  damageMod: number;
  extraDice: string;
  damageType: string;
}

export interface SpellAttack {
  id: string;
  key: string;
  label: string;
  toHitBonus: number;
  damageDice: string;
  damageMod: number;
  damageType: string;
}
