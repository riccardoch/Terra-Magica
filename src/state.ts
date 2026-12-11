import { SPELL_ORDER, type SpellId } from './spells';

export type Lang = 'it' | 'en';

/**
 * The one world: what stays true from one place to the next. Spells and objects are yours for good;
 * `flags` remembers what has been healed, met, opened or heard (keys like "0:e3", see LevelScene.flag).
 */
export interface World {
  spells: SpellId[];
  items: string[];
  /** Places you have set foot in (level ids). */
  seen: number[];
  flags: string[];
  /** Combinations of spells found so far. */
  combos: string[];
  /** The last lantern lit in each place (index of its checkpoint), by level id. */
  cp: Record<number, number>;
  /** People look the same every time you come back. */
  seed: number;
  /** The place you were last in (level id). */
  at?: number;
  /** Animals freed (their kinds): you can take their shape (see forms.ts). */
  forms?: string[];
  /** Animals freed that still wait for their berries of light (how many each has had): then they teach their shape. */
  asks?: Record<string, number>;
  /** Animals freed that wait for their cub, held by a monster nearby, before they come with you. */
  cubs?: string[];
  /** The light gathered by healing: the hero grows with it (see growth.ts). */
  xp?: number;
  /** Gifts left by the great polluters once healed (see GIFTS in growth.ts). */
  gifts?: string[];
  /** How much of each place has been saved, in hundredths, by level id (the most it has been). */
  pct?: Record<number, number>;
  /** Which layout of the places the flags were written for. */
  v?: number;
}

export interface Look {
  preset: number;
  skin: number;
  hairStyle: number;
  hairColor: number;
  outfit: number;
  accessory: number;
  build: number; // 0 slim, 1 sturdy
  aid?: number; // see AIDS in gfx/character (missing in older saves)
  marks?: number; // 0 none, 1 freckles, 2 vitiligo, 3 birthmark (missing in older saves)
}

export interface Save {
  lang: Lang;
  look: Look | null;
  unlocked: number; // index of the highest playable level
  introSeen: boolean;
  finished: boolean;
  name?: string; // shown as the hero's name in dialogues; empty means "Tu" / "You"
  best?: number[]; // best points for each level
  musicOff?: boolean;
  sfxOff?: boolean;
  /** On-screen buttons on a touch screen: auto (when missing) hides them while a controller or keyboard is used. */
  touchUi?: 'auto' | 'on' | 'off';
  rumbleOff?: boolean; // vibration of the phone and of the controller
  difficulty?: number; // 0 easy, 1 normal (when missing), 2 hard
  feathers?: number[]; // the Custodi's words found, by level
  /** The player's own order of the spells: it decides which key or button casts each one (see spellOrder). */
  spellOrder?: SpellId[];
  /** Controller: the spells put on Y and B with the wheel (null: the next one in order). */
  padSpells?: (SpellId | null)[];
  world?: World;
}

/** The world of this save, made the first time it is asked for. */
export function world(): World {
  save.world ??= { spells: [], items: [], seen: [], flags: [], combos: [], cp: {}, seed: 1 + Math.floor(Math.random() * 1e9), v: 4 };
  // more of what pollutes was added to the places: the ones healed before are counted anew
  // (and the places were made longer, with new lanterns: the last one lit is forgotten too)
  // (then came the great ones, the brambles and the drips: pools and monsters are counted anew once more)
  if (save.world.v !== 4) {
    save.world.flags = save.world.flags.filter((f) => !/:[ecp]\d+$/.test(f));
    save.world.cp = {};
    save.world.v = 4;
  }
  return save.world;
}

const KEY = 'stpwm-save-v1';

const defaults: Save = {
  lang: navigator.language?.startsWith('it') ? 'it' : 'en',
  look: null,
  unlocked: 0,
  introSeen: false,
  finished: false,
};

function load(): Save {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    /* storage not available: play without saving */
  }
  return { ...defaults };
}

export const save: Save = load();

export function persist(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {
    /* ignore */
  }
}

export function resetProgress(): void {
  save.unlocked = 0;
  save.introSeen = false;
  save.finished = false;
  save.feathers = [];
  save.world = undefined;
  persist();
}

/** Every spell, in the order the player chose (the usual order where nothing was chosen). */
export function spellOrder(): SpellId[] {
  const mine = (save.spellOrder ?? []).filter((id) => SPELL_ORDER.includes(id));
  return [...mine, ...SPELL_ORDER.filter((id) => !mine.includes(id))];
}

/** How hard the game is: 0 easy, 1 normal, 2 hard. */
export function difficulty(): number {
  return save.difficulty ?? 1;
}
