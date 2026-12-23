/**
 * Oblivion Movement Speed Formulas
 * https://en.uesp.net/wiki/Oblivion:Movement_Formulas
 *
 * All game constants (fMove* variables) are fixed at their default values and
 * not exposed to the user. Users only set player-modifiable values.
 */

// ── Game constants (default ini values) ──────────────────────────────────────
const F_MOVE_CHAR_WALK_MIN = 90;
const F_MOVE_CHAR_WALK_MAX = 130;
const F_MOVE_WEIGHT_MAX = 150;
const F_MOVE_ENCUM_EFFECT = 0.4;       // weapon equipped
const F_MOVE_ENCUM_EFFECT_NO_WEA = 0.3; // no weapon equipped
const F_MOVE_NO_WEAPON_MULT = 1.1;     // sheathed bonus
const F_MOVE_SNEAK_MULT = 0.6;
const F_MOVE_RUN_MULT = 3;
const F_MOVE_RUN_ATHLETICS_MULT = 1;
const F_MOVE_SWIM_RUN_ATHLETICS_MULT = 0.1;
const F_MOVE_SWIM_RUN_BASE = 0.5;
const F_MOVE_SWIM_WALK_ATHLETICS_MULT = 0.02;
const F_MOVE_SWIM_WALK_BASE = 0.5;

// Armor perk thresholds
const HEAVY_ARMOR_EXPERT_THRESHOLD = 75;  // half weight counts
const HEAVY_ARMOR_MASTER_THRESHOLD = 100; // zero weight counts
const LIGHT_ARMOR_EXPERT_THRESHOLD = 75;  // zero weight counts

// ── Types ─────────────────────────────────────────────────────────────────────

export type MoveType = 'walk' | 'run' | 'swimWalk' | 'swimRun';

export interface SpeedInputs {
  // Character stats
  speed: number;       // Speed attribute (typically 1–100, can be higher with buffs)
  athletics: number;   // Athletics skill (0–100)
  sneaking: boolean;

  // Race height multiplier (from Body Data in the Construction Set)
  height: number;      // e.g. 1.0 for Imperial male, 1.1 for High Elf

  // Weapon state
  weaponEquipped: boolean;
  weaponDrawn: boolean; // only relevant when weaponEquipped = true

  // Equipment weights
  heavyArmorWeight: number; // 0–150
  heavyArmorSkill: number;  // 0–100 — determines Expert/Master perk
  lightArmorWeight: number; // 0–150
  lightArmorSkill: number;  // 0–100 — determines Expert perk
  otherWeight: number;      // weapons, jewelry, etc. (0–150)

  // Move type
  moveType: MoveType;
}

export interface SpeedBreakdownRow {
  label: string;
  value: string | number;
  tooltip?: string;
  highlight?: boolean;
}

export interface SpeedResult {
  baseSpeed: number;
  heightModifier: number;
  effectiveHeavyArmorWeight: number;
  effectiveLightArmorWeight: number;
  effectiveWornWeight: number;
  encumbranceModifier: number;
  weaponModifier: number;
  sneakModifier: number;
  moveTypeModifier: number;
  finalSpeed: number;
  breakdown: SpeedBreakdownRow[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/** Returns the Heavy Armor perk weight multiplier given the skill level. */
export function heavyArmorPerkMult(skill: number): number {
  if (skill >= HEAVY_ARMOR_MASTER_THRESHOLD) return 0.0;
  if (skill >= HEAVY_ARMOR_EXPERT_THRESHOLD) return 0.5;
  return 1.0;
}

/** Returns the Light Armor perk weight multiplier given the skill level. */
export function lightArmorPerkMult(skill: number): number {
  if (skill >= LIGHT_ARMOR_EXPERT_THRESHOLD) return 0.0;
  return 1.0;
}

/** Human-readable label for Heavy Armor perk tier. */
export function heavyArmorPerkLabel(skill: number): string {
  if (skill >= HEAVY_ARMOR_MASTER_THRESHOLD) return 'Master (0% weight counts)';
  if (skill >= HEAVY_ARMOR_EXPERT_THRESHOLD) return 'Expert (50% weight counts)';
  return 'No perk (100% weight counts)';
}

/** Human-readable label for Light Armor perk tier. */
export function lightArmorPerkLabel(skill: number): string {
  if (skill >= LIGHT_ARMOR_EXPERT_THRESHOLD) return 'Expert (0% weight counts)';
  return 'No perk (100% weight counts)';
}

/** Move type modifier label for display. */
export function moveTypeLabel(moveType: MoveType): string {
  switch (moveType) {
    case 'walk':     return 'Walking';
    case 'run':      return 'Running';
    case 'swimWalk': return 'Swimming (walk)';
    case 'swimRun':  return 'Swimming (run)';
  }
}

// ── Main formula ──────────────────────────────────────────────────────────────

export function calcMovementSpeed(inputs: SpeedInputs): SpeedResult {
  const {
    speed,
    athletics,
    sneaking,
    height,
    weaponEquipped,
    weaponDrawn,
    heavyArmorWeight,
    heavyArmorSkill,
    lightArmorWeight,
    lightArmorSkill,
    otherWeight,
    moveType,
  } = inputs;

  // 1. Base Speed
  const baseSpeed =
    F_MOVE_CHAR_WALK_MIN +
    (F_MOVE_CHAR_WALK_MAX - F_MOVE_CHAR_WALK_MIN) * (speed / 100);

  // 2. Effective worn weight (applying armor perks)
  const effectiveHeavyArmorWeight = heavyArmorWeight * heavyArmorPerkMult(heavyArmorSkill);
  const effectiveLightArmorWeight = lightArmorWeight * lightArmorPerkMult(lightArmorSkill);
  const rawWornWeight = effectiveHeavyArmorWeight + effectiveLightArmorWeight + otherWeight;
  const effectiveWornWeight = clamp(rawWornWeight, 0, F_MOVE_WEIGHT_MAX);

  // 3. Encumbrance modifier
  const encumEffect = weaponEquipped ? F_MOVE_ENCUM_EFFECT : F_MOVE_ENCUM_EFFECT_NO_WEA;
  const encumbranceModifier = 1 - encumEffect * (effectiveWornWeight / F_MOVE_WEIGHT_MAX);

  // 4. Weapon modifier
  // Sheathed (equipped but not drawn) gives a 10% speed bonus.
  // Drawn or no weapon → no bonus.
  const weaponModifier =
    weaponEquipped && !weaponDrawn ? F_MOVE_NO_WEAPON_MULT : 1.0;

  // 5. Sneak modifier
  const sneakModifier = sneaking ? F_MOVE_SNEAK_MULT : 1.0;

  // 6. Move type modifier
  let moveTypeModifier: number;
  switch (moveType) {
    case 'walk':
      moveTypeModifier = 1;
      break;
    case 'run':
      moveTypeModifier =
        F_MOVE_RUN_MULT + (F_MOVE_RUN_ATHLETICS_MULT * athletics) / 100;
      break;
    case 'swimWalk':
      moveTypeModifier =
        F_MOVE_SWIM_WALK_BASE + (F_MOVE_SWIM_WALK_ATHLETICS_MULT * athletics) / 100;
      break;
    case 'swimRun':
      moveTypeModifier =
        F_MOVE_SWIM_RUN_BASE + (F_MOVE_SWIM_RUN_ATHLETICS_MULT * athletics) / 100;
      break;
  }

  // 7. Height modifier (race + gender Body Data from Construction Set)
  const heightModifier = height;

  // 8. Final speed
  const finalSpeed =
    encumbranceModifier * weaponModifier * baseSpeed * sneakModifier * moveTypeModifier * heightModifier;

  // ── Breakdown ────────────────────────────────────────────────────────────────

  const breakdown: SpeedBreakdownRow[] = [
    {
      label: 'Speed attribute',
      value: speed,
      tooltip: 'Your Speed attribute value.',
    },
    {
      label: 'Base Speed',
      value: baseSpeed,
      tooltip: `90 + (130 − 90) × Speed / 100 = ${baseSpeed.toFixed(4)}`,
      highlight: false,
    },
    {
      label: 'Height Modifier',
      value: heightModifier,
      tooltip: `Race/gender height from Body Data in the Construction Set. Multiplies final speed directly. Source: https://en.uesp.net/wiki/Oblivion:Races`,
    },
    { label: '─── Encumbrance ───', value: '' },
    {
      label: 'Heavy Armor Weight',
      value: heavyArmorWeight,
      tooltip: 'Raw weight of equipped heavy armor.',
    },
    {
      label: 'Heavy Armor perk',
      value: heavyArmorPerkLabel(heavyArmorSkill),
      tooltip: `Heavy Armor skill ${heavyArmorSkill}: ${heavyArmorPerkLabel(heavyArmorSkill)}`,
    },
    {
      label: 'Effective Heavy Weight',
      value: effectiveHeavyArmorWeight,
      tooltip: `${heavyArmorWeight} × ${heavyArmorPerkMult(heavyArmorSkill)} = ${effectiveHeavyArmorWeight.toFixed(4)}`,
    },
    {
      label: 'Light Armor Weight',
      value: lightArmorWeight,
      tooltip: 'Raw weight of equipped light armor.',
    },
    {
      label: 'Light Armor perk',
      value: lightArmorPerkLabel(lightArmorSkill),
      tooltip: `Light Armor skill ${lightArmorSkill}: ${lightArmorPerkLabel(lightArmorSkill)}`,
    },
    {
      label: 'Effective Light Weight',
      value: effectiveLightArmorWeight,
      tooltip: `${lightArmorWeight} × ${lightArmorPerkMult(lightArmorSkill)} = ${effectiveLightArmorWeight.toFixed(4)}`,
    },
    {
      label: 'Other Weight',
      value: otherWeight,
      tooltip: 'Weight of equipped weapons, jewelry, and other items.',
    },
    {
      label: 'Effective Worn Weight',
      value: effectiveWornWeight,
      tooltip: `Sum of effective weights, capped at ${F_MOVE_WEIGHT_MAX}. Raw: ${rawWornWeight.toFixed(4)}`,
    },
    {
      label: 'Encum. Effect',
      value: encumEffect,
      tooltip: weaponEquipped
        ? 'Weapon equipped: fMoveEncumEffect = 0.4'
        : 'No weapon: fMoveEncumEffectNoWea = 0.3',
    },
    {
      label: 'Encumbrance Modifier',
      value: encumbranceModifier,
      tooltip: `1 − ${encumEffect} × ${effectiveWornWeight.toFixed(4)} / ${F_MOVE_WEIGHT_MAX} = ${encumbranceModifier.toFixed(4)}`,
      highlight: false,
    },
    { label: '─── Modifiers ───', value: '' },
    {
      label: 'Weapon Modifier',
      value: weaponModifier,
      tooltip: weaponEquipped
        ? weaponDrawn
          ? 'Weapon drawn: no bonus (×1.0)'
          : 'Weapon sheathed: +10% speed (×1.1)'
        : 'No weapon equipped: no bonus (×1.0)',
    },
    {
      label: 'Sneak Modifier',
      value: sneakModifier,
      tooltip: sneaking ? 'Sneaking: ×0.6' : 'Not sneaking: ×1.0',
    },
    {
      label: 'Move Type Modifier',
      value: moveTypeModifier,
      tooltip: (() => {
        switch (moveType) {
          case 'walk':     return 'Walking: ×1.0 (no modifier)';
          case 'run':      return `Running: 3 + Athletics(${athletics}) / 100 = ${moveTypeModifier.toFixed(4)}`;
          case 'swimWalk': return `Swimming (walk): 0.5 + 0.02 × Athletics(${athletics}) / 100 = ${moveTypeModifier.toFixed(4)}`;
          case 'swimRun':  return `Swimming (run): 0.5 + 0.1 × Athletics(${athletics}) / 100 = ${moveTypeModifier.toFixed(4)}`;
        }
      })(),
    },
    { label: '─── Result ───', value: '' },
    {
      label: 'Final Speed',
      value: finalSpeed,
      tooltip: `Encumbrance(${encumbranceModifier.toFixed(4)}) × Weapon(${weaponModifier}) × BaseSpeed(${baseSpeed.toFixed(4)}) × Sneak(${sneakModifier}) × MoveType(${moveTypeModifier.toFixed(4)}) × Height(${heightModifier})`,
      highlight: true,
    },
  ];

  return {
    baseSpeed,
    heightModifier,
    effectiveHeavyArmorWeight,
    effectiveLightArmorWeight,
    effectiveWornWeight,
    encumbranceModifier,
    weaponModifier,
    sneakModifier,
    moveTypeModifier,
    finalSpeed,
    breakdown,
  };
}
