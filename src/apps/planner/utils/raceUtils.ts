import type { AttributesModifier } from '@/apps/planner/utils/attributeUtils';
import type { Gender, LocationOrigin } from '@/apps/planner/utils/genderUtils';
import { SkillsModifier } from '@/apps/planner/utils/skillUtils';

export type RaceModifier = {
  magicka?: number;
  skills: SkillsModifier;
  attributes: { [key in Gender]: AttributesModifier };
};

export const raceModifiers: {
  [key in Race]: RaceModifier;
} = {
  'High Elf': {
    attributes: {
      Male: {
        Strength: -10,
        Intelligence: 10,
        Speed: -10,
      },
      Female: {
        Strength: -10,
        Intelligence: 10,
        Endurance: -10,
      },
    },
    magicka: 100,
    skills: {
      Alchemy: 5,
      Alteration: 10,
      Conjuration: 5,
      Destruction: 10,
      Illusion: 5,
      Mysticism: 10,
    },
  },
  Argonian: {
    attributes: {
      Male: {
        Willpower: -10,
        Agility: 10,
        Speed: 10,
        Endurance: -10,
        Personality: -10,
      },
      Female: {
        Intelligence: 10,
        Endurance: -10,
        Personality: -10,
      },
    },
    skills: {
      Alchemy: 5,
      Athletics: 10,
      Blade: 5,
      'Hand-to-Hand': 5,
      Illusion: 5,
      Mysticism: 5,
      Security: 10,
    },
  },
  'Wood Elf': {
    attributes: {
      Male: {
        Strength: -10,
        Willpower: -10,
        Agility: 10,
        Speed: 10,
        Personality: -10,
      },
      Female: {
        Strength: -10,
        Willpower: -10,
        Agility: 10,
        Speed: 10,
        Endurance: -10,
      },
    },
    skills: {
      Acrobatics: 5,
      Alchemy: 10,
      Alteration: 5,
      'Light Armor': 5,
      Marksman: 10,
      Sneak: 10,
    },
  },
  Breton: {
    attributes: {
      Male: {
        Intelligence: 10,
        Willpower: 10,
        Agility: -10,
        Speed: -10,
        Endurance: -10,
      },
      Female: {
        Strength: -10,
        Intelligence: 10,
        Willpower: 10,
        Agility: -10,
        Endurance: -10,
      },
    },
    magicka: 50,
    skills: {
      Alchemy: 5,
      Alteration: 5,
      Conjuration: 10,
      Illusion: 5,
      Mysticism: 10,
      Restoration: 10,
    },
  },
  'Dark Elf': {
    attributes: {
      Male: {
        Willpower: -10,
        Speed: 10,
        Personality: -10,
      },
      Female: {
        Willpower: -10,
        Speed: 10,
        Endurance: -10,
      },
    },
    skills: {
      Athletics: 5,
      Blade: 10,
      Blunt: 5,
      Destruction: 10,
      'Light Armor': 5,
      Marksman: 5,
      Mysticism: 5,
    },
  },
  Imperial: {
    attributes: {
      Male: {
        Agility: -10,
        Personality: 10,
        Willpower: -10,
      },
      Female: {
        Agility: -10,
        Personality: 10,
        Speed: -10,
      },
    },
    skills: {
      Blade: 5,
      Blunt: 5,
      'Hand-to-Hand': 5,
      'Heavy Armor': 10,
      Mercantile: 10,
      Speechcraft: 10,
    },
  },
  Khajiit: {
    attributes: {
      Male: {
        Willpower: -10,
        Agility: 10,
        Endurance: -10,
      },
      Female: {
        Strength: -10,
        Willpower: -10,
        Agility: 10,
      },
    },
    skills: {
      Acrobatics: 10,
      Athletics: 5,
      Blade: 5,
      'Hand-to-Hand': 10,
      'Light Armor': 5,
      Security: 5,
      Sneak: 5,
    },
  },
  Nord: {
    attributes: {
      Male: {
        Strength: 10,
        Intelligence: -10,
        Willpower: -10,
        Endurance: 10,
        Personality: -10,
      },
      Female: {
        Strength: 10,
        Intelligence: -10,
        Personality: -10,
      },
    },
    skills: {
      Armorer: 5,
      Blade: 10,
      Block: 5,
      Blunt: 10,
      'Heavy Armor': 10,
      Restoration: 5,
    },
  },
  Orc: {
    attributes: {
      Male: {
        Strength: 5,
        Intelligence: -10,
        Willpower: 10,
        Agility: -5,
        Speed: -10,
        Endurance: 10,
        Personality: -10,
      },
      Female: {
        Strength: 5,
        Willpower: 5,
        Agility: -5,
        Speed: -10,
        Endurance: 10,
        Personality: -15,
      },
    },
    skills: {
      Armorer: 10,
      Block: 10,
      Blunt: 10,
      'Hand-to-Hand': 5,
      'Heavy Armor': 10,
    },
  },
  Redguard: {
    attributes: {
      Male: {
        Strength: 10,
        Intelligence: -10,
        Willpower: -10,
        Endurance: 10,
        Personality: -10,
      },
      Female: {
        Intelligence: -10,
        Willpower: -10,
        Endurance: 10,
      },
    },
    skills: {
      Athletics: 10,
      Blade: 10,
      Blunt: 10,
      'Heavy Armor': 5,
      'Light Armor': 5,
      Mercantile: 5,
    },
  },
};

export const locationOriginsByRace: { [key in Race]: LocationOrigin[] } = {
  'High Elf': ['Auridon', 'Summerset Isle'],
  Argonian: ['Arnesia', 'Thornmarsh'],
  'Wood Elf': ['Grahtwood', "Reaper's March"],
  Breton: ['Systres', 'High Rock'],
  'Dark Elf': ['Vvardenfell', 'Mainland'],
  Imperial: ['Nibenay', 'Colovia'],
  Khajiit: ['Anequina', 'Pellitine'],
  Nord: ['Western', 'Eastern'],
  Orc: ['Stronghold', 'Orsinium'],
  Redguard: ['Dragontail Mountains', "Alik'r Desert"],
};

export const locationOriginByRaceAndGender: { [key in Race]: { [key in Gender]: LocationOrigin } } =
  {
    'High Elf': { Male: 'Auridon', Female: 'Summerset Isle' },
    Argonian: { Male: 'Arnesia', Female: 'Thornmarsh' },
    'Wood Elf': { Male: 'Grahtwood', Female: "Reaper's March" },
    Breton: { Male: 'Systres', Female: 'High Rock' },
    'Dark Elf': { Male: 'Vvardenfell', Female: 'Mainland' },
    Imperial: { Male: 'Nibenay', Female: 'Colovia' },
    Khajiit: { Male: 'Anequina', Female: 'Pellitine' },
    Nord: { Male: 'Western', Female: 'Eastern' },
    Orc: { Male: 'Stronghold', Female: 'Orsinium' },
    Redguard: { Male: 'Dragontail Mountains', Female: "Alik'r Desert" },
  };

export type Race =
  | 'High Elf'
  | 'Argonian'
  | 'Wood Elf'
  | 'Breton'
  | 'Dark Elf'
  | 'Imperial'
  | 'Khajiit'
  | 'Nord'
  | 'Orc'
  | 'Redguard';

const races: Race[] = [
  'High Elf',
  'Argonian',
  'Wood Elf',
  'Breton',
  'Dark Elf',
  'Imperial',
  'Khajiit',
  'Nord',
  'Orc',
  'Redguard',
];
export default races;
