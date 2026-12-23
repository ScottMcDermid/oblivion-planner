/**
 * Oblivion race and gender data for movement speed calculations.
 * Height values sourced from https://en.uesp.net/wiki/Oblivion:Races
 *
 * Each race's movement speed is multiplied by its Height attribute (Body Data
 * in the Construction Set). A male High Elf (1.1) moves 10% faster than a
 * male Imperial (1.0) with identical stats.
 */

export type Race =
  | 'Argonian'
  | 'Breton'
  | 'Dark Elf'
  | 'High Elf'
  | 'Imperial'
  | 'Khajiit'
  | 'Nord'
  | 'Orc'
  | 'Redguard'
  | 'Wood Elf';

export type Gender = 'Male' | 'Female';

export const races: Race[] = [
  'Argonian',
  'Breton',
  'Dark Elf',
  'High Elf',
  'Imperial',
  'Khajiit',
  'Nord',
  'Orc',
  'Redguard',
  'Wood Elf',
];

export const genders: Gender[] = ['Male', 'Female'];

/**
 * Height multiplier per race and gender.
 * Applied directly to final movement speed.
 */
export const raceHeights: Record<Race, Record<Gender, number>> = {
  Argonian:  { Male: 1.03, Female: 1.0  },
  Breton:    { Male: 1.0,  Female: 0.95 },
  'Dark Elf':{ Male: 1.0,  Female: 1.0  },
  'High Elf':{ Male: 1.1,  Female: 1.1  },
  Imperial:  { Male: 1.0,  Female: 0.95 },
  Khajiit:   { Male: 1.0,  Female: 1.0  },
  Nord:      { Male: 1.06, Female: 1.06 },
  Orc:       { Male: 1.06, Female: 1.06 },
  Redguard:  { Male: 1.03, Female: 1.0  },
  'Wood Elf':{ Male: 0.9,  Female: 1.0  },
};
