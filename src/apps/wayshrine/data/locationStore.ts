import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DungeonInhabitant, LocationDLC, LocationStatus, LocationType } from '@/apps/wayshrine/utils/locationTypes';
import { locationDefinitions } from '@/apps/wayshrine/data/locations';

function buildDefaultStatuses(): Record<string, LocationStatus> {
  const statuses: Record<string, LocationStatus> = {};
  for (const loc of locationDefinitions) {
    statuses[loc.id] = loc.initiallyDiscovered ? 'discovered' : 'undiscovered';
  }
  return statuses;
}

type State = {
  locations: Record<string, LocationStatus>;
  completedQuests: Record<string, boolean>;
  foundSkillBooks: Record<string, boolean>;
  investedMerchants: Record<string, boolean>;
  acquiredItems: Record<string, boolean>;
  acquiredPowers: Record<string, boolean>;
  purchasedHouses: Record<string, boolean>;
  purchasedHorses: Record<string, boolean>;
  collectedNirnroots: Record<string, boolean>;
  spokenBeggars: Record<string, boolean>;
  typeFilters: LocationType[];
  statusFilters: LocationStatus[];
  dlcFilters: LocationDLC[];
  inhabitantFilters: DungeonInhabitant[];
  completionScope: LocationDLC[];
  unofficialPatch: boolean;
  version: number;
};

type Actions = {
  setLocationStatus: (id: string, status: LocationStatus) => void;
  toggleQuestCompleted: (questName: string) => void;
  toggleSkillBookFound: (locationId: string, bookTitle: string) => void;
  toggleMerchantInvested: (locationId: string, merchantName: string) => void;
  toggleItemAcquired: (locationId: string, itemName: string) => void;
  togglePowerAcquired: (locationId: string, powerName: string) => void;
  toggleHousePurchased: (locationId: string, houseName: string) => void;
  toggleHorsePurchased: (horseName: string) => void;
  toggleNirnrootCollected: (locationId: string, description: string) => void;
  toggleBeggarSpoken: (locationId: string, beggarName: string) => void;
  toggleTypeFilter: (type: LocationType) => void;
  toggleStatusFilter: (status: LocationStatus) => void;
  toggleDLCFilter: (dlc: LocationDLC) => void;
  toggleInhabitantFilter: (inhabitant: DungeonInhabitant) => void;
  toggleCompletionScope: (dlc: LocationDLC) => void;
  toggleUnofficialPatch: () => void;
  clearFilters: () => void;
  resetToDefaults: () => void;
};

type LocationStore = State & { actions: Actions };

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      locations: buildDefaultStatuses(),
      completedQuests: {},
      foundSkillBooks: {},
      investedMerchants: {},
      acquiredItems: {},
      acquiredPowers: {},
      purchasedHouses: {},
      purchasedHorses: {},
      collectedNirnroots: {},
      spokenBeggars: {},
      typeFilters: [],
      statusFilters: [],
      dlcFilters: [],
      inhabitantFilters: [],
      completionScope: ['Base', 'SI', 'KotN', 'Plugins', 'Remastered'],
      unofficialPatch: true,
      version: 11,
      actions: {
        setLocationStatus: (id, status) =>
          set((state) => ({
            locations: { ...state.locations, [id]: status },
          })),
        toggleQuestCompleted: (questName) =>
          set((state) => {
            const { [questName]: current, ...rest } = state.completedQuests;
            return { completedQuests: current ? rest : { ...state.completedQuests, [questName]: true } };
          }),
        toggleSkillBookFound: (locationId, bookTitle) =>
          set((state) => {
            const key = `${locationId}:${bookTitle}`;
            const { [key]: current, ...rest } = state.foundSkillBooks;
            return { foundSkillBooks: current ? rest : { ...state.foundSkillBooks, [key]: true } };
          }),
        toggleMerchantInvested: (locationId, merchantName) =>
          set((state) => {
            const key = `${locationId}:${merchantName}`;
            const { [key]: current, ...rest } = state.investedMerchants;
            return { investedMerchants: current ? rest : { ...state.investedMerchants, [key]: true } };
          }),
        toggleItemAcquired: (locationId, itemName) =>
          set((state) => {
            const key = `${locationId}:${itemName}`;
            const { [key]: current, ...rest } = state.acquiredItems;
            return { acquiredItems: current ? rest : { ...state.acquiredItems, [key]: true } };
          }),
        togglePowerAcquired: (locationId, powerName) =>
          set((state) => {
            const key = `${locationId}:${powerName}`;
            const { [key]: current, ...rest } = state.acquiredPowers;
            return { acquiredPowers: current ? rest : { ...state.acquiredPowers, [key]: true } };
          }),
        toggleHousePurchased: (locationId, houseName) =>
          set((state) => {
            const key = `${locationId}:${houseName}`;
            const { [key]: current, ...rest } = state.purchasedHouses;
            return { purchasedHouses: current ? rest : { ...state.purchasedHouses, [key]: true } };
          }),
        toggleHorsePurchased: (horseName) =>
          set((state) => {
            const { [horseName]: current, ...rest } = state.purchasedHorses;
            return { purchasedHorses: current ? rest : { ...state.purchasedHorses, [horseName]: true } };
          }),
        toggleNirnrootCollected: (locationId, description) =>
          set((state) => {
            const key = `${locationId}:${description}`;
            const { [key]: current, ...rest } = state.collectedNirnroots;
            return { collectedNirnroots: current ? rest : { ...state.collectedNirnroots, [key]: true } };
          }),
        toggleBeggarSpoken: (locationId, beggarName) =>
          set((state) => {
            const key = `${locationId}:${beggarName}`;
            const { [key]: current, ...rest } = state.spokenBeggars;
            return { spokenBeggars: current ? rest : { ...state.spokenBeggars, [key]: true } };
          }),
        toggleTypeFilter: (type) =>
          set((state) => ({
            typeFilters: state.typeFilters.includes(type)
              ? state.typeFilters.filter((t) => t !== type)
              : [...state.typeFilters, type],
          })),
        toggleStatusFilter: (status) =>
          set((state) => ({
            statusFilters: state.statusFilters.includes(status)
              ? state.statusFilters.filter((s) => s !== status)
              : [...state.statusFilters, status],
          })),
        toggleDLCFilter: (dlc) =>
          set((state) => ({
            dlcFilters: state.dlcFilters.includes(dlc)
              ? state.dlcFilters.filter((d) => d !== dlc)
              : [...state.dlcFilters, dlc],
          })),
        toggleInhabitantFilter: (inhabitant) =>
          set((state) => ({
            inhabitantFilters: state.inhabitantFilters.includes(inhabitant)
              ? state.inhabitantFilters.filter((i) => i !== inhabitant)
              : [...state.inhabitantFilters, inhabitant],
          })),
        toggleCompletionScope: (dlc) =>
          set((state) => {
            const current = state.completionScope;
            // Prevent removing the last DLC from scope
            if (current.includes(dlc) && current.length === 1) return {};
            return {
              completionScope: current.includes(dlc)
                ? current.filter((d) => d !== dlc)
                : [...current, dlc],
            };
          }),
        toggleUnofficialPatch: () =>
          set((state) => ({ unofficialPatch: !state.unofficialPatch })),
        clearFilters: () =>
          set({ typeFilters: [], statusFilters: [], dlcFilters: [], inhabitantFilters: [] }),
        resetToDefaults: () =>
          set({
            locations: buildDefaultStatuses(),
            completedQuests: {},
            foundSkillBooks: {},
            investedMerchants: {},
            acquiredItems: {},
            acquiredPowers: {},
            purchasedHouses: {},
            purchasedHorses: {},
            collectedNirnroots: {},
            spokenBeggars: {},
          }),
      },
    }),
    {
      name: 'oblivion-wayshrine',
      version: 11,
      migrate: (persisted, version) => {
        const state = persisted as Record<string, unknown>;
        if (version < 2) {
          // Migrate completedQuests from "locationId:questName" keys to just "questName" keys
          const old = (state.completedQuests ?? {}) as Record<string, boolean>;
          const migrated: Record<string, boolean> = {};
          for (const key of Object.keys(old)) {
            const colonIndex = key.indexOf(':');
            const questName = colonIndex >= 0 ? key.slice(colonIndex + 1) : key;
            // Also strip "(Daedric Quest)" suffix from old keys
            const normalized = questName.replace(/ \(Daedric Quest\)$/, '');
            migrated[normalized] = true;
          }
          state.completedQuests = migrated;
          state.version = 2;
        }
        if (version < 3) {
          // Rename "Harlun's Watch Investigation" to "Mystery at Harlun's Watch"
          const quests = (state.completedQuests ?? {}) as Record<string, boolean>;
          if (quests["Harlun's Watch Investigation"]) {
            const { ["Harlun's Watch Investigation"]: _dropped, ...rest } = quests;
            void _dropped;
            state.completedQuests = { ...rest, "Mystery at Harlun's Watch": true };
          }
          state.version = 3;
        }
        if (version < 4) {
          // Rename "Miscarcand (Main Quest)" to "Miscarcand"
          const quests = (state.completedQuests ?? {}) as Record<string, boolean>;
          if (quests['Miscarcand (Main Quest)']) {
            const { ['Miscarcand (Main Quest)']: _dropped, ...rest } = quests;
            void _dropped;
            state.completedQuests = { ...rest, 'Miscarcand': true };
          }
          state.version = 4;
        }
        if (version < 5) {
          // Add completionScope with all DLCs included (preserves existing behavior)
          if (!state.completionScope) {
            state.completionScope = ['Base', 'SI', 'KotN', 'Plugins', 'Remastered'];
          }
          state.version = 5;
        }
        if (version < 6) {
          // Add spokenBeggars tracking
          if (!state.spokenBeggars) {
            state.spokenBeggars = {};
          }
          state.version = 6;
        }
        if (version < 7) {
          // Rename master training quest keys to drop "Master" prefix
          const quests = (state.completedQuests ?? {}) as Record<string, boolean>;
          const renames: Record<string, string> = {
            'Acrobatics Master Training': 'Acrobatics Training',
            'Marksman Master Training': 'Marksman Training',
          };
          let updated = { ...quests };
          for (const [oldKey, newKey] of Object.entries(renames)) {
            if (updated[oldKey]) {
              const { [oldKey]: val, ...rest } = updated;
              updated = { ...rest, [newKey]: val };
            }
          }
          state.completedQuests = updated;
          state.version = 7;
        }
        if (version < 8) {
          // Add unofficialPatch setting (defaults to true)
          if (state.unofficialPatch === undefined) {
            state.unofficialPatch = true;
          }
          state.version = 8;
        }
        if (version < 9) {
          // Add purchasedHorses tracking
          if (!state.purchasedHorses) {
            state.purchasedHorses = {};
          }
          state.version = 9;
        }
        if (version < 10) {
          // Re-key purchasedHorses from "locationId:horseName" to just "horseName"
          const old = (state.purchasedHorses ?? {}) as Record<string, boolean>;
          const migrated: Record<string, boolean> = {};
          for (const key of Object.keys(old)) {
            const colonIndex = key.indexOf(':');
            const horseName = colonIndex >= 0 ? key.slice(colonIndex + 1) : key;
            migrated[horseName] = true;
          }
          state.purchasedHorses = migrated;
          state.version = 10;
        }
        if (version < 11) {
          // Add inhabitantFilters (defaults to empty — no filter active)
          if (!state.inhabitantFilters) {
            state.inhabitantFilters = [];
          }
          state.version = 11;
        }
        return state as LocationStore;
      },
      partialize: (state) => ({
        locations: state.locations,
        completedQuests: state.completedQuests,
        foundSkillBooks: state.foundSkillBooks,
        investedMerchants: state.investedMerchants,
        acquiredItems: state.acquiredItems,
        acquiredPowers: state.acquiredPowers,
        purchasedHouses: state.purchasedHouses,
        purchasedHorses: state.purchasedHorses,
        collectedNirnroots: state.collectedNirnroots,
        spokenBeggars: state.spokenBeggars,
        typeFilters: state.typeFilters,
        statusFilters: state.statusFilters,
        dlcFilters: state.dlcFilters,
        inhabitantFilters: state.inhabitantFilters,
        completionScope: state.completionScope,
        unofficialPatch: state.unofficialPatch,
        version: state.version,
      }),
    },
  ),
);
