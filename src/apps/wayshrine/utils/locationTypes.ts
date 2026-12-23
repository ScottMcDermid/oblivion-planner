export type LocationType =
  | 'Ayleid Ruin'
  | 'Birthsign Stone'
  | 'Camp'
  | 'Cave'
  | 'City'
  | 'Daedric Shrine'
  | 'Farm'
  | 'Fort'
  | 'Heaven Stone'
  | 'Inn'
  | 'Landmark'
  | 'Mine'
  | 'Oblivion Gate'
  | 'Ruin'
  | 'Settlement';

export const locationTypes: LocationType[] = [
  'Ayleid Ruin',
  'Birthsign Stone',
  'Camp',
  'Cave',
  'City',
  'Daedric Shrine',
  'Farm',
  'Fort',
  'Heaven Stone',
  'Inn',
  'Landmark',
  'Mine',
  'Oblivion Gate',
  'Ruin',
  'Settlement',
];

export type LocationStatus = 'undiscovered' | 'discovered' | 'cleared';

export const locationStatuses: LocationStatus[] = ['undiscovered', 'discovered', 'cleared'];

export type QuestReference = {
  name: string;
  levelReq?: number;
  leveled?: number;
  dlc?: LocationDLC;
};

export type SkillBookReference = {
  title: string;
  skill: string;
};

export type MerchantReference = {
  name: string;
};

export type UniqueItemReference = {
  name: string;
};

export type HouseReference = {
  name: string;
  price: number;
};

export type HorseReference = {
  name: string;
  price: number;
};

export type GreaterPowerReference = {
  name: string;
  renown: number;
};

export type NirnrootReference = {
  description: string;
};

export type BeggarReference = {
  name: string;
  location: string;
};

export type TrainerTier = 'Novice' | 'Journeyman' | 'Master';

export type TrainerReference = {
  name: string;
  skill: string;
  tier: TrainerTier;
  maxLevel: number;
};

// Quests whose leveled reward thresholds are corrected by the Unofficial Oblivion Patch.
// The data stores UOP-corrected values; these are the vanilla (unpatched) equivalents.
export const vanillaLeveledOverrides: Record<string, number> = {
  'The Ghost Ship of Anvil':   1,
  'Information Gathering':     5,
  "Mystery at Harlun's Watch": 10,
  'Blood of the Divines':      15,
};

export type LocationDLC = 'Base' | 'SI' | 'KotN' | 'Plugins' | 'Remastered';

export const locationDLCs: LocationDLC[] = ['Base', 'SI', 'KotN', 'Plugins', 'Remastered'];

export const locationDLCLabels: Record<LocationDLC, string> = {
  Base: 'Base Game',
  SI: 'Shivering Isles',
  KotN: 'Knights of the Nine',
  Plugins: 'Official Plugins',
  Remastered: 'Oblivion Remastered',
};

export const locationDLCColors: Record<LocationDLC, string> = {
  Base: '#6b7280',
  SI: '#a855f7',
  KotN: '#f59e0b',
  Plugins: '#06b6d4',
  Remastered: '#ef4444',
};

export type DungeonInhabitant =
  | 'Bandits'
  | 'Conjurers'
  | 'Goblins'
  | 'Heretics'
  | 'Marauders'
  | 'Monsters'
  | 'Necromancers'
  | 'Undead'
  | 'Vampires'
  | 'Zealots';

export const dungeonInhabitants: DungeonInhabitant[] = [
  'Bandits',
  'Conjurers',
  'Goblins',
  'Heretics',
  'Marauders',
  'Monsters',
  'Necromancers',
  'Undead',
  'Vampires',
  'Zealots',
];

export const dungeonInhabitantColors: Record<DungeonInhabitant, string> = {
  Bandits:     '#b45309',
  Conjurers:   '#7c3aed',
  Goblins:     '#16a34a',
  Heretics:    '#0e7490',
  Marauders:   '#c2410c',
  Monsters:    '#475569',
  Necromancers:'#4c1d95',
  Undead:      '#1e40af',
  Vampires:    '#9f1239',
  Zealots:     '#be185d',
};

export type LocationDefinition = {
  id: string;
  name: string;
  type: LocationType;
  hold: string;
  dlc?: LocationDLC;
  initiallyDiscovered: boolean;
  inhabitants?: DungeonInhabitant[];
  quests?: QuestReference[];
  skillBooks?: SkillBookReference[];
  merchants?: MerchantReference[];
  uniqueItems?: UniqueItemReference[];
  houses?: HouseReference[];
  horses?: HorseReference[];
  greaterPowers?: GreaterPowerReference[];
  trainers?: TrainerReference[];
  nirnroots?: NirnrootReference[];
  beggars?: BeggarReference[];
  notes?: string;
};
