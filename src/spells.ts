/**
 * The spells. First the magic of the living Earth (light, rain, plants, bees, wind), then the magic
 * of people: knowledge (Lantern), peace (Transform), fairness (Balance), equality (Together).
 * They are learned one by one as the journey goes on. Names, descriptions and how to cast them are in i18n:
 * sp_<id>_name, sp_<id>_desc, sp_<id>_how.
 */
export type SpellId =
  | 'spark'
  | 'rain'
  | 'sprout'
  | 'liana'
  | 'ninfea'
  | 'breeze'
  | 'root'
  | 'frost'
  | 'mangrove'
  | 'brace'
  | 'current'
  | 'carpet'
  | 'swarm'
  | 'lantern'
  | 'transform'
  | 'balance'
  | 'together'
  | 'voice';

export interface Spell {
  id: SpellId;
  icon: number; // frame in the 'spellIcons' sheet
  color: number;
  cost: number; // magic energy; the carpet costs this much per second
  /** How it is cast, as key-hint parts (see ui.keyHint): action names in braces, '+' and words in between. */
  how: string[];
}

export const SPELLS: Record<SpellId, Spell> = {
  spark: { id: 'spark', icon: 0, color: 0x7ad7ff, cost: 9, how: ['{fire}'] },
  rain: { id: 'rain', icon: 1, color: 0x6ab8ff, cost: 26, how: ['{fire}'] },
  sprout: { id: 'sprout', icon: 2, color: 0x7ee05a, cost: 24, how: ['{fire}'] },
  current: { id: 'current', icon: 10, color: 0x5ad0f0, cost: 16, how: ['{fire}'] },
  liana: { id: 'liana', icon: 11, color: 0x6ad04a, cost: 14, how: ['{fire}'] },
  ninfea: { id: 'ninfea', icon: 12, color: 0xff9ad5, cost: 14, how: ['{fire}'] },
  breeze: { id: 'breeze', icon: 13, color: 0xc8f0ff, cost: 14, how: ['{fire}'] },
  root: { id: 'root', icon: 14, color: 0x9fe07a, cost: 26, how: ['{fire}'] },
  frost: { id: 'frost', icon: 15, color: 0xbfe8ff, cost: 16, how: ['{fire}'] },
  mangrove: { id: 'mangrove', icon: 16, color: 0x5ac07a, cost: 22, how: ['{fire}'] },
  brace: { id: 'brace', icon: 17, color: 0xff9a3a, cost: 16, how: ['{fire}'] },
  carpet: { id: 'carpet', icon: 3, color: 0xff8fc8, cost: 11, how: ['{carpet}'] },
  swarm: { id: 'swarm', icon: 4, color: 0xffd23f, cost: 32, how: ['hold', '{fire}', 'release'] },
  voice: { id: 'voice', icon: 5, color: 0xff9ad5, cost: 0, how: ['{fire}'] },
  lantern: { id: 'lantern', icon: 6, color: 0xffe27a, cost: 18, how: ['{fire}'] },
  transform: { id: 'transform', icon: 7, color: 0x9fffb0, cost: 30, how: ['{fire}'] },
  balance: { id: 'balance', icon: 8, color: 0xffd23f, cost: 30, how: ['{fire}'] },
  together: { id: 'together', icon: 9, color: 0xff8fc8, cost: 20, how: ['{fire}'] },
};

/** Order in the spell bar (number keys 1-9). */
export const SPELL_ORDER: SpellId[] = ['spark', 'rain', 'sprout', 'liana', 'ninfea', 'breeze', 'root', 'frost', 'mangrove', 'brace', 'current', 'carpet', 'swarm', 'lantern', 'transform', 'balance', 'together', 'voice'];

/**
 * Spells that meet: one cast where the other is at work gives something neither does alone. They are not taught:
 * the Grimoire shows them as riddles until you find them. Texts in i18n: combo_<id>_name, _riddle, _desc.
 */
export const COMBOS: { id: string; a: SpellId; b: SpellId }[] = [
  { id: 'giant', a: 'sprout', b: 'rain' },
  { id: 'steam', a: 'brace', b: 'rain' },
  { id: 'thermal', a: 'brace', b: 'breeze' },
  { id: 'seeds', a: 'breeze', b: 'sprout' },
];

/** Seconds X must be held to call the swarm. */
export const SWARM_CHARGE = 0.6;
