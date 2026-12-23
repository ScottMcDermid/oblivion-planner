export type ToolGroup = 'Crafting' | 'Character' | 'Exploration';

export interface Tool {
  /** Route segment, e.g. `spells` → `/spells` */
  slug: string;
  /** Short label shown in the navigation */
  label: string;
  /** Full page title */
  title: string;
  description: string;
  group: ToolGroup;
  /** Image under /public used as the nav icon (otherwise `iconKey` is used) */
  iconSrc?: string;
  iconKey?: 'speed' | 'census';
  /** Legacy `<subdomain>.oblivion.tools` host this tool used to live on */
  legacySubdomain: string;
}

export const SITE_URL = 'https://oblivion.tools';
export const SITE_NAME = 'Oblivion Tools';
export const SITE_DESCRIPTION =
  'A collection of tools to enhance your Elder Scrolls IV: Oblivion experience.';
export const REPO_URL = 'https://github.com/ScottMcDermid/oblivion-planner';

export const TOOL_GROUPS: ToolGroup[] = ['Crafting', 'Character', 'Exploration'];

export const TOOLS: Tool[] = [
  {
    slug: 'spells',
    label: 'Spell Altar',
    title: 'Oblivion Spell Altar',
    description:
      "Craft powerful custom spells with ease using this Oblivion Spell Calculator. Whether you're min-maxing your magic or experimenting with creative effects, this tool helps you visualize magicka costs, durations, and effect stacking - all within the constraints of the game's enchanting system.",
    group: 'Crafting',
    iconSrc: '/icons/tools/spell-altar.png',
    legacySubdomain: 'spells',
  },
  {
    slug: 'enchanting',
    label: 'Enchanting',
    title: 'Oblivion Enchantment Altar',
    description:
      'Design custom enchantments for weapons, armor, and clothing in The Elder Scrolls IV: Oblivion. Pick soul gems, sigil stones, and effects to see exact magnitudes, durations, and charge costs.',
    group: 'Crafting',
    iconSrc: '/icons/tools/enchanting.png',
    legacySubdomain: 'enchanting',
  },
  {
    slug: 'alchemy',
    label: 'Alchemy',
    title: 'Oblivion Alchemy Lab',
    description:
      'Plan and calculate potions and poisons in The Elder Scrolls IV: Oblivion. Select ingredients, configure your alchemy skill, and see exact potion results with accurate UESP formulas.',
    group: 'Crafting',
    iconSrc: '/icons/tools/alchemy.png',
    legacySubdomain: 'alchemy',
  },
  {
    slug: 'planner',
    label: 'Planner',
    title: 'Oblivion Planner',
    description:
      'Optimize your Oblivion character from start to finish. Plan skills, attributes, and level-ups to avoid inefficiencies and dominate Tamriel.',
    group: 'Character',
    iconSrc: '/icons/tools/planner.png',
    legacySubdomain: 'plan',
  },
  {
    slug: 'damage',
    label: 'Damage Calc',
    title: 'Oblivion Damage Calculator',
    description:
      'Calculate exact weapon, hand-to-hand, and spell damage in The Elder Scrolls IV: Oblivion using the complete UESP damage formula. Factor in skills, attributes, fatigue, armor rating, sneak attacks, power attacks, and more.',
    group: 'Character',
    iconSrc: '/icons/tools/damage.png',
    legacySubdomain: 'damage',
  },
  {
    slug: 'speed',
    label: 'Speed Calc',
    title: 'Oblivion Speed Calculator',
    description:
      'Calculate precise movement speed in The Elder Scrolls IV: Oblivion. Factor in attributes, skills, encumbrance, and more.',
    group: 'Character',
    iconKey: 'speed',
    legacySubdomain: 'speed',
  },
  {
    slug: 'wayshrine',
    label: 'Wayshrine',
    title: 'Oblivion Wayshrine',
    description:
      'Track your progress through every discoverable location in The Elder Scrolls IV: Oblivion. Mark locations as discovered and cleared on your journey to 100% completion.',
    group: 'Exploration',
    iconSrc: '/icons/tools/wayshrine.png',
    legacySubdomain: 'wayshrine',
  },
  {
    slug: 'census',
    label: 'Census',
    title: 'Oblivion Census',
    description:
      'A reference and tracking tool for NPCs in The Elder Scrolls IV: Oblivion. Browse NPC details including quests, responsibility, routines, unique items, and trainer information.',
    group: 'Exploration',
    iconKey: 'census',
    legacySubdomain: 'census',
  },
];

export const DEFAULT_TOOL_SLUG = 'planner';

export function getTool(slug: string): Tool {
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
