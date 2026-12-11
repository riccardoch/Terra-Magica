import type { SpellId } from '../spells';
import type { Look } from '../state';
import type { AnimalKey, Ingredient } from '../gfx/animals';

/**
 * Levels are ASCII grids (see docs/DESIGN.md for the legend). They are drawn here with a tiny
 * builder so columns stay aligned; `rows` is the plain ASCII the Level scene reads.
 */

import { Grid, ROWS, TILE } from './grid';
import { placeGreat } from './greats';
import { stretch } from './stretch';
import { river, forest, mountain, cave } from './zones';

export { ROWS, TILE };

/** How the dialogue speaks of a person: she, he, or by name only. */
export type Gender = 'f' | 'm' | 'x';
export interface NpcDef {
  dialog: string; // i18n key of the dialogue
  seed: number; // look of the person
  /** Name and hair are drawn to match it, so look, name and words agree. */
  gender: Gender;
  /** The dialogue speaks of age: grey hair and a sober cut. */
  old?: boolean;
  /** Traits the dialogue talks about (a wheelchair, eyes that look far): they override the random look. */
  look?: Partial<Look>;
}
export interface GateDef {
  need: number;
  kind: 'sludge' | 'trash' | 'door' | 'bridge' | 'wall';
  dialog: string;
  /** What opens it: friends with you (default), or braziers burning in this place. */
  by?: 'fire';
}
/** A discovery (cell `i`): with enough books read, scattered parts become a sustainable solution. */
export interface IdeaDef {
  need: number; // books read, or (in a level with no books) friends with you
  /** lift: a solar fan that blows the air straight up and carries you with it. well: a solar well that cools scorching ground and refills magic. */
  kind: 'lift' | 'well';
}
/** An animal who teaches a spell of this place (cell `T`): first it speaks, then it sings a call to repeat. */
export interface TeacherDef {
  animal: AnimalKey;
  dialog: string;
  spell: SpellId;
  /** The call, as arrow directions to repeat. */
  song: ('left' | 'right' | 'up' | 'down')[];
}
/**
 * What holds an animal back, and so what frees it: oil (the Rain), a ghost net (the Current), the last stump of a
 * felled forest (a Sprout tree to climb), the mud a pump left behind (purifying the pump), smog (the Breeze),
 * thirst (a Root tree), a melting floe (Frost), the waves (a Mangrove), bleached coral (the Lantern).
 */
export type FreeBy = 'rain' | 'current' | 'sprout' | 'pump' | 'breeze' | 'root' | 'frost' | 'mangrove' | 'lantern' | 'brace';
export interface AnimalDef {
  key: AnimalKey;
  by: FreeBy;
}
/** An animal that shows the way (cell `V`): when you come close it goes on to its next stop; at the last one it joins you. */
export interface GuideDef {
  animal: AnimalKey;
  /** The stops, as [column, row] of the cell it stands in. */
  path: [number, number][];
}
/** A potion made in the stone basin (cell `Q`) with ingredients found in the level (cells `I`). */
export interface PotionDef {
  name: string; // i18n key
  riddle: string; // i18n key: the recipe, written as a small riddle
  recipe: Ingredient[]; // in order
  /** cool: scorching ground does not burn. breath: you breathe underwater (or in space). warm: icy water does not chill. swarm: you can call the Swarm. */
  effect: 'cool' | 'breath' | 'warm' | 'swarm';
  seconds: number;
}
export interface LevelDef {
  id: number;
  theme: number; // index in THEMES
  group: 'climate' | 'education' | 'peace' | 'poverty' | 'equality';
  title: string;
  tip: string;
  rows: string[];
  /** Where the feather of light is hidden (column, row of `rows`): a hard place. */
  feather?: [number, number];
  /** Where a wisp of the Shadow whispers its version of the words (column, row of `rows`). */
  whisper?: [number, number];
  npcs: NpcDef[]; // by column order of the N cells
  gates: GateDef[]; // by column order of the G cells
  lumi: string[]; // by column order of the L cells
  ideas?: IdeaDef[]; // by column order of the i cells
  fade?: string; // dialogue when the magic fades (M cell)
  bossIntro?: string;
  /** The great one of the place, where the map names none: its kind, and the cell it stands in (or floats in, under the sea). */
  great?: { kind: string; x: number; y: number; wet: boolean };
  /** Teachers, by column order of the T cells. A level with teachers starts with the Spark only: its powers are learned here. */
  teachers?: TeacherDef[];
  /** Animals in trouble (cells `A`, by column order): freed, they walk with you. */
  animals?: AnimalDef[];
  /** Animals that show the way, by column order of the V cells. */
  guides?: GuideDef[];
  /** Animals met on the journey who are with you from the start. */
  company?: AnimalKey[];
  /** Ingredients, by column order of the I cells. They grow back a while after being picked. */
  ingredients?: Ingredient[];
  potion?: PotionDef;
  /** The sea, as [first column, last column, surface row]: every empty cell from the surface down is water. */
  sea?: [number, number, number];
  /** The sea is icy: without a warming potion the cold drives you out of it. */
  cold?: boolean;
  /** Waves roll in from the open sea, to the left: a Mangrove breaks them. */
  waves?: boolean;
  /** The sea rises to this row once the Lumi dialogue `after` is over (the storm surge). */
  tide?: { row: number; after: string };
  /** Space: low gravity, and these stretches of columns are the void, where you float without air. */
  space?: [number, number][];
  /** Where the Cloud of Junk burns up in the atmosphere (row). */
  burn?: number;
  /** Stretches of deep marsh water, as [first column, last column, surface row]: you can't wade in, Water Lilies float on it. */
  bog?: [number, number, number][];
  /** The deep, as [first column, last column, top row]: darkness that only the Lantern and your own light break. */
  dark?: [number, number, number][];
  /** Rain is rare here: it costs twice as much. */
  dry?: boolean;
  /** Images that only dress the place, as [texture, column, row of the cell they stand in]. */
  props?: [string, number, number][];
  /** Spells learned when a Lumi dialogue ends (key: its i18n key, or 'fade' for the M cell). */
  learn?: Record<string, SpellId>;
  /** Stretches of scorching asphalt or sand, as [first column, last column]: a Sprout tree cools them. */
  heat?: [number, number][];
  /** Stretches where the wind is too strong for the flying carpet (and blows the Brace out), as [first column, last column], and if it blows only high up, the lowest row it reaches. */
  wind?: [number, number, number?][];
  /** Waterfalls, as [column, top row, bottom row]: dark while the world is grey, clear as it heals. */
  falls?: [number, number, number][];
  /** Caves and tunnels, as [first column, last column, top row, bottom row]: a dark rock wall behind them. */
  caves?: [number, number, number, number][];
  /**
   * Passages to other places (cells `1`-`9`, the digit is the key): walking into one takes you to the passage `at`
   * of the level `to`. A level with passages is a place of the one world: it remembers what you did in it.
   */
  doors?: Record<string, { to: number; at?: string; seal?: number }>;
  /** A passage with `seal` is closed by the Shadow until that much of this place (in hundredths) has its colour back, or until you come through it from the other side. */
  /** Stretches that must stay as drawn (a gorge, a pool), as [first column, last column]: the place is never made longer there. */
  fixed?: [number, number][];
  /** Stretches only one way of moving gets past (made by `stretch`): the berries an animal asks for never lie beyond one. */
  trials?: [number, number][];
  /** Where the way out (cell `E`) leads: the next place, entered from its start. Its start has a passage back to this way out. */
  next?: number;
  /** The highest level made playable on the map when this one is done (default: the next one). */
  unlocks?: number;
  /** The journey ends here: after it comes the dawn. */
  last?: boolean;
  /** Objects to find, by column order of the `j` cells (see ITEMS in gfx/animals). */
  items?: string[];
  /** No sky above: the Rain can't fall here, the wind does not blow, and plants grow only near a fire or a light. */
  roof?: boolean;
  /** The tree line (a row): above it the air is too thin and cold for trees. */
  treeline?: number;
}

/* ---------------- Level 3: The drained marsh ---------------- */
// The bank with the stone basin, the heron's reeds, deep water to cross on Water Lilies, the pumps that drain
// the marsh, a pumping platform out of reach, the dam, the last pump.
// Cells: p a pump.
const l3 = new Grid(170, 6)
  // the bank: water mint, pollen
  .ground(0, 22)
  .put(3, 'P')
  .put(5, 'L')
  .put(9, 'I')
  .put(15, 'I', 9)
  .platform(13, 17, 10)
  .put(24, 'T')
  .ground(23, 30)
  // deep water, then the first pump and the flamingo
  .ground(39, 60)
  .put(41, 'C')
  .put(44, 'N')
  .put(50, 'p')
  .put(55, 'A')
  .put(58, '*', 9)
  .platform(56, 59, 10)
  // more deep water, with a tussock in the middle
  .ground(66, 67)
  .put(66, '*', 12)
  .ground(73, 104)
  .put(75, 'L')
  .platform(78, 82, 10)
  .put(80, 'I', 9)
  .put(85, 'Q')
  // the pumping platform: too high for sparks, not for the swarm
  .put(88, 'a')
  .platform(90, 94, 6)
  .put(92, 'p', 5)
  .put(98, 'A')
  .put(101, 'm')
  // the widest water: reeds to climb toward the feather
  .platform(105, 108, 11)
  .island(109, 113, 8)
  .ground(113, 140)
  .put(115, 'C')
  .put(118, 'L')
  .put(122, 'N')
  .put(132, 'G')
  // the last pump
  .ground(141, 169)
  .put(144, 'a')
  .put(148, 'p')
  .put(156, 'm')
  .put(165, 'E');

/* ---------------- Level 4: The city of smoke ---------------- */
// The dock street, the terraced roofs with a garden on top, the canal and its broken footbridge,
// the market square, the owl on the lamppost, the pier the sea has eaten, the container yard, the square of Re Catrame.
const l4 = new Grid(176, 12)
  // the dock street
  .ground(0, 46)
  .put(3, 'P')
  .put(5, 'L')
  .put(13, 'f', 9)
  .put(16, 'I')
  .put(19, 'm')
  .put(21, 'I')
  // the terraced roofs: each house a step higher than the last
  .block(24, 28, 11, 13)
  .block(29, 36, 8, 13)
  .block(37, 40, 11, 13)
  .put(26, '*', 10)
  .put(30, 'I', 7)
  .put(31, 'N', 7)
  .put(34, '*', 7)
  .put(33, 'f', 3)
  .put(37, 'I', 10)
  .put(39, 'Q', 10)
  .put(43, 'm')
  // the canal: a footbridge with missing planks, oil underneath, a stone in the middle
  .ground(47, 62, 16)
  .platform(47, 50, 14)
  .platform(53, 56, 14)
  .platform(59, 62, 14)
  .pool(49, 50, 15)
  .pool(56, 59, 15)
  .put(54, '*', 15)
  // under the middle of the footbridge, the mouth of the drain: the way down to the sewers. It opens under the
  // missing planks (column 52), and column 51 is the step back up: under the planks themselves there is no room to jump
  .fill(52, 55, 16, 17)
  .put(54, '1', 17)
  // the market square
  .ground(63, 87)
  .put(64, 'L')
  .put(68, 'N')
  .platform(71, 75, 11)
  .put(73, '*', 10)
  .put(74, 'm')
  .put(77, 'f', 8)
  .put(80, 'N')
  .put(82, 'C')
  .put(86, 'T')
  // the pier the sea has eaten: a jump and a Breeze
  .island(92, 95, 10)
  .put(93, '*', 9)
  .put(94, '*', 9)
  // the container yard: swifts and bees caught in the smog
  .ground(100, 175)
  .put(101, 'C')
  .put(104, 'A')
  .block(106, 110, 11, 13)
  .block(111, 116, 8, 13)
  .block(117, 119, 11, 13)
  .put(108, '*', 10)
  .put(113, 'N', 7)
  .put(115, 'A', 7)
  .put(122, 'f', 8)
  .put(124, 'm')
  .put(128, 'G')
  // the square of Re Catrame
  .put(132, 'L')
  .put(134, 'C')
  .put(138, '*')
  .put(158, 'B')
  .put(170, 'E')
  // high above the smog: a Breeze from the ground, another from the first cloud of green
  .island(140, 146, 7)
  .put(141, '*', 6)
  .put(143, '*', 6)
  .put(145, '*', 6)
  .island(150, 154, 1)
  .done();

/* ---------------- Level 5: The thirsty land ---------------- */
// The village at the edge of the dry savanna: half-moons dug to hold the rain, the fawn under the last acacia,
// scorching ground where heat waves rise, the well that the whole village builds, the line of trees against the desert.
// Cells: q a heat wave.
const l5 = new Grid(172, 8)
  // the village: aloe and clay, the stone basin
  .ground(0, 30)
  .put(3, 'P')
  .put(5, 'L')
  .put(9, 'I')
  .put(13, 'N')
  .put(17, 'I', 10)
  .platform(15, 19, 11)
  .put(26, 'N')
  // the fawn under the last acacia
  .put(33, 'T')
  .ground(31, 60)
  .put(40, 'q', 10)
  .put(46, 'A')
  .put(52, 'q', 9)
  .put(57, '*', 8)
  .platform(55, 59, 9)
  // the dry riverbed
  .ground(61, 74, 16)
  .put(64, 'm', 15)
  .put(68, 'C', 15)
  .put(72, 'I', 15)
  .ground(75, 110)
  .put(76, 'L')
  .put(79, 'Q')
  .put(82, 'q', 10)
  .put(88, 'N')
  .put(94, 'i')
  .put(100, 'q', 9)
  .put(104, 'A')
  .platform(106, 109, 10)
  .put(107, '*', 9)
  // the wall of dunes: Root trees as steps
  .ground(111, 118, 11)
  .ground(119, 126, 8)
  .put(122, '*', 7)
  .ground(127, 171)
  .put(130, 'C')
  .put(134, 'L')
  .put(140, 'G')
  .put(146, 'q', 10)
  .put(156, 'q', 9)
  .put(166, 'E')
  // above the dunes, for whoever plants a tree on a tree
  .island(122, 126, 2)
  .done();

/* ---------------- Level 6: The weeping ice ---------------- */
// The ice shelf where the beluga sings, the icy sea crossed on Frost, the iceberg with the research hut,
// a wall of ice to swim under, thin ice that breaks, the last floe.
// Cells: x thin ice (it cracks under your feet, and freezes again).
const l6 = new Grid(170, 6)
  // the ice shelf: lichens and berries
  .ground(0, 22, 9)
  .put(3, 'P', 8)
  .put(5, 'L', 8)
  .put(9, 'I', 8)
  .put(15, 'I', 5)
  .platform(13, 17, 6)
  .put(20, 'T', 8)
  // the icy sea: Frost makes a way
  .ground(23, 60, 17)
  .put(32, 'q', 6)
  .put(40, 'A', 9)
  .put(48, 'q', 5)
  .put(52, '*', 7)
  // the iceberg and the hut of the researchers
  .ground(61, 86, 9)
  .put(63, 'C', 8)
  .put(68, 'N', 8)
  .put(74, 'L', 8)
  .put(80, 'I', 8)
  .put(84, 'Q', 8)
  // a wall of ice: under it, only who is warm can swim
  .ground(87, 140, 18)
  .block(98, 102, 3, 15)
  .put(96, '*', 12)
  .put(108, 'q', 6)
  .put(114, 'A', 9)
  // thin ice, stone after stone
  .put(126, 'q', 7)
  .put(120, 'x', 10)
  .put(123, 'x', 10)
  .put(127, 'x', 10)
  .put(131, 'x', 10)
  .put(134, 'x', 10)
  .put(137, 'x', 10)
  // the far shore
  .ground(141, 169, 9)
  .put(143, 'C', 8)
  .put(147, 'L', 8)
  .put(152, 'G', 8)
  .put(160, 'q', 5)
  .put(165, 'E', 8)
  // old ice, step after step, up to the top of the wall
  .platform(89, 91, 6)
  .platform(93, 95, 3)
  .done();

/* ---------------- Level 7: The village of the tides ---------------- */
// The hill where the elder reads the sky, the beach of the kingfisher, the lagoon with its houses on stilts,
// the storm: the sea rises and the waves roll in from the open sea (to the left, with the wind), the outer reef
// where the Eye of the Storm opens.
// Cells: v a dust whirl, O the Eye of the Storm.
const l7 = new Grid(172, 8)
  // the hill
  .ground(0, 24, 9)
  .put(3, 'P', 8)
  .put(5, 'L', 8)
  .put(14, 'N', 8)
  .ground(25, 29, 11)
  .ground(30, 44, 13)
  .put(31, '*', 10)
  .put(40, 'T', 12)
  // the shallow lagoon: a crab on the sandbar
  .ground(45, 171, 17)
  .ground(52, 54, 13)
  .put(53, 'A', 12)
  .ground(58, 59, 13)
  // the houses on stilts
  .platform(62, 65, 10)
  .put(63, 'C', 9)
  .ground(69, 70, 13)
  .platform(73, 76, 10)
  .put(75, 'N', 9)
  .ground(80, 81, 13)
  .platform(84, 87, 10)
  .put(85, 'L', 9)
  .ground(91, 92, 13)
  .platform(95, 98, 10)
  .put(97, 'N', 9)
  .put(96, '*', 7)
  // the outer lagoon: a turtle on the sand, whirls of dust and smoke
  .ground(104, 106, 13)
  .put(105, 'C', 12)
  .put(112, 'v', 6)
  .ground(115, 117, 13)
  .put(116, 'A', 12)
  .put(126, 'v', 5)
  .ground(130, 132, 13)
  // the outer reef, under the Eye
  .platform(138, 142, 9)
  .platform(148, 152, 7)
  .put(150, 'O', 1)
  .platform(157, 161, 9)
  .platform(164, 169, 9)
  .put(167, 'E', 8)
  // above the roofs, ledge after ledge, toward the clouds
  .platform(100, 102, 7)
  .platform(106, 108, 4)
  .platform(112, 114, 1)
  .done();

/* ---------------- Level 9: The reef without colors ---------------- */
// The beach with the stone basin, the reef bleached by the heat, the octopus's garden, the drop into the deep
// (dark, with walls to swim around: only light shows the way), the manta caught in a net, the way back up, the island.
const l9 = new Grid(170, 4)
  // the beach
  .ground(0, 14, 5)
  .put(3, 'P', 4)
  .put(5, 'L', 4)
  .put(8, 'I', 4)
  .put(11, 'Q', 4)
  // the reef: pale corals, heat in the water
  .ground(15, 60, 13)
  .put(20, 'I', 12)
  .put(26, '*', 9)
  .put(30, 'I', 12)
  .put(34, 'T', 12)
  .put(40, 'q', 9)
  .block(44, 46, 11, 12)
  .put(48, 'A', 12)
  .put(52, 'q', 8)
  .put(56, 'C', 12)
  // the deep: under a wall, over a pillar, under a wall
  .ground(61, 110, 19)
  .block(63, 64, 6, 16)
  .put(66, 'L', 12)
  .block(74, 76, 10, 18)
  .put(81, '*', 17)
  .block(86, 88, 6, 15)
  .put(95, 'A', 18)
  .block(100, 102, 11, 18)
  .put(106, '*', 15)
  // the way up toward the light
  .ground(111, 140, 14)
  .put(113, 'C', 13)
  .put(120, 'q', 10)
  .put(128, '*', 12)
  .put(131, 'q', 9)
  // the island
  .ground(141, 169, 5)
  .put(144, 'L', 4)
  .put(150, 'G', 4)
  .put(164, 'E', 4)
  .done();

/* ---------------- Level 10: The city of silence ---------------- */
// An abandoned city, the power plant cold for years: nature has taken everything back. No magic but the Spark,
// almost no danger: the animals who live here now show the way, one after the other.
// Cells: V an animal that guides you, n a grey mist (it whispers, it does not hurt).
const l10 = new Grid(172, 8)
  // the street where the clock stopped
  .ground(0, 171)
  .put(3, 'P')
  .put(5, 'L')
  .put(10, '*')
  // the wolf: up onto the roofs
  .put(22, 'V')
  .block(36, 40, 11, 13)
  .block(44, 58, 8, 13)
  .put(48, '*', 7)
  .put(51, 'n', 4)
  // the horse: through the house that fell
  .put(63, 'V')
  .block(76, 84, 6, 10)
  .put(80, '*', 13)
  .put(82, 'n', 11)
  // the deer: up to the gardens on the terrace
  .put(89, 'V')
  .block(91, 92, 12, 13)
  .block(93, 94, 10, 13)
  .block(96, 110, 9, 13)
  .put(103, '*', 8)
  // the stork: over the river
  .put(108, 'V', 8)
  .platform(114, 115, 8)
  .platform(118, 119, 7)
  .block(122, 128, 9, 13)
  .put(116, 'n', 4)
  // the old gate of the city
  .put(130, 'C')
  .put(133, 'L')
  .put(138, 'n', 10)
  .put(142, 'G')
  // the bell tower, step by step
  .platform(146, 148, 11)
  .platform(151, 153, 8)
  .platform(147, 149, 5)
  .platform(152, 154, 2)
  .put(164, 'E');
// the river: no ground between the terrace and the far bank
for (let x = 111; x <= 121; x++) for (let y = 14; y < ROWS; y++) l10.rows[y + l10.sky][x] = ' ';
const l10rows = l10.done();

/* ---------------- Level 11: The crowded sky ---------------- */
// In orbit around the Earth: rocks floating in the void, where there is no air; dead satellites and junk; the
// friends of the journey all together; the Cloud of Junk, to push down to where the air burns it into stars.
// Cells: r a piece of junk, Z the Cloud of Junk.
const l11 = new Grid(172, 10)
  // the first rock: the stone basin, comet dust and the last firefly
  .ground(0, 20, 12)
  .put(3, 'P', 11)
  .put(5, 'L', 11)
  .put(1, 'I', 11)
  .put(9, 'I', 7)
  .platform(7, 11, 8)
  .put(14, 'I', 11)
  .put(18, 'Q', 11)
  .ground(21, 30, 12)
  .put(25, 'T', 11)
  // a short void, then a rock with junk around it
  .ground(45, 70, 12)
  .put(47, 'C', 11)
  .put(52, '*', 11)
  .put(56, 'r', 7)
  .put(64, 'r', 6)
  .put(68, 'L', 11)
  // the long void: only with the potion of the stars, or all together
  .island(82, 85, 9)
  .put(83, '*', 8)
  .island(92, 95, 5)
  .put(93, '*', 4)
  .ground(101, 120, 11)
  .put(103, 'C', 10)
  .put(108, 'r', 6)
  .put(114, 'r', 5)
  .put(118, 'L', 10)
  // the Cloud of Junk, above the edge of the air
  .island(126, 129, 8)
  .island(140, 143, 10)
  .put(140, 'Z', 0)
  .ground(155, 171, 11)
  .put(158, 'C', 10)
  .put(166, 'E', 10)
  .done();

/* ---------------- Level 8: The sea of plastic ---------------- */
// The beach where the dolphin waits, the shallows with their seaweed, a wall of plastic only the Current moves,
// the deep cave where a monk seal is caught in a ghost net, the way up, the far beach.
// Cells: s a Sacchetto (a plastic bag adrift), D waste piled into a wall.
const l8 = new Grid(150)
  // the beach: samphire and salt on the rocks, the stone basin of spring water
  .ground(0, 12, 7)
  .put(2, 'P', 6)
  .put(4, 'L', 6)
  .put(5, 'I', 6)
  .put(8, 'Q', 6)
  .put(11, 'I', 6)
  .put(14, 'T', 8)
  // the shallows: brown seaweed, sea lettuce, a meadow of posidonia
  .ground(13, 40, 12)
  .put(19, 'I', 11)
  .put(22, '1', 11) // the mouth of the city's sewer, on the sea bed
  .put(24, 's', 10)
  .put(27, 'I', 11)
  .put(31, '*', 10)
  .put(34, 'I', 11)
  .put(38, 's', 9)
  // past the wall of plastic: a turtle caught in a net
  .ground(41, 58, 13)
  .put(47, '*', 11)
  .put(50, 'A', 12)
  .put(54, 's', 10)
  .put(57, 'C', 12)
  // the deep cave: too long to cross on one breath
  .ground(59, 92, 16)
  .block(66, 88, 9, 11)
  .put(60, 'L', 8)
  .put(62, '*', 14)
  .put(70, 's', 14)
  .put(80, 's', 13)
  .put(85, 'A', 15)
  // the way up
  .ground(93, 112, 12)
  .put(102, 's', 10)
  .put(106, '*', 10)
  // the far beach
  .ground(113, 149, 7)
  .put(114, 'L', 6)
  .put(117, 'C', 6)
  .put(122, 'G', 6)
  .put(142, 'E', 6);
for (let y = 3; y <= 12; y++) l8.put(42, 'D', y);

/* ---------------- The sewers under the city of smoke ---------------- */
// Dug out of brick. You come down the drain of the canal, at the left: the upper tunnel with its pools of oil, the
// well, the lower tunnel, and the flooded hall where everything the city throws away slides into the sea.
// The pipe at its bottom comes out on the sea bed of the sea of plastic.
const sewer = new Grid(132, 0, '#')
  .fill(2, 22, 3, 6)
  .put(4, '1', 6)
  .put(6, 'P', 6)
  .put(9, 'L', 6)
  .put(13, 'C', 6)
  // the upper tunnel
  .fill(23, 58, 4, 6)
  .pool(28, 31, 6)
  .put(36, 'm', 6)
  .put(40, '*', 5)
  .pool(45, 48, 6)
  .put(47, '*', 4)
  .put(53, 'm', 6)
  // the well
  .fill(59, 62, 4, 13)
  .platform(61, 62, 9)
  .platform(59, 60, 12)
  // the lower tunnel
  .fill(63, 100, 11, 13)
  .put(66, 'L', 13)
  .put(69, 'C', 13)
  .pool(74, 77, 13)
  .put(76, '*', 11)
  .put(82, 'm', 13)
  .put(86, 's', 12)
  .put(90, 'm', 13)
  .put(96, 'L', 13)
  // the flooded hall: the water stands just under the lip of the tunnel
  .fill(101, 128, 9, 18)
  .put(107, 's', 16)
  .put(112, '*', 17)
  .put(116, 's', 15)
  .put(120, '*', 16)
  .put(122, 's', 17)
  .put(125, '2', 18)
  .done();

export const PLACES: LevelDef[] = [
  {
    id: 0,
    feather: [172, 22],
    whisper: [95, 28],
    theme: 0, // tropical forest
    group: 'climate',
    title: 'l1Title',
    tip: 'l1Tip',
    rows: river,
    // west the forest, behind the falls the cave; past the dam the river runs on to the marsh
    doors: { '1': { to: 1, at: '1', seal: 30 }, '2': { to: 12, at: '1' } },
    sea: [267, 283, 14],
    fixed: [[244, 285]],
    unlocks: 2,
    npcs: [
      { dialog: 'l1_npc0', seed: 11, gender: 'm', old: true },
      { dialog: 'l1_npc1', seed: 23, gender: 'f' },
      { dialog: 'l1_npc2', seed: 37, gender: 'm' },
    ],
    gates: [{ need: 3, kind: 'sludge', dialog: 'l1_gate' }],
    lumi: ['l1_lumi0', 'l1_lumi1', 'rv_falls', 'l1_lumi2', 'rv_gorge'],
    teachers: [{ animal: 'frog', dialog: 'l1_frog', spell: 'rain', song: ['up', 'up', 'down', 'right'] }],
    animals: [
      { key: 'turtle', by: 'rain' },
      { key: 'heron', by: 'rain' },
      { key: 'mole', by: 'rain' },
    ],
    items: ['heart1'],
    falls: [[117, 5, 13]],
    caves: [
      [84, 104, 2, 4],
      [110, 116, 7, 9],
    ],
  },
  {
    id: 1,
    feather: [126, 3],
    whisper: [134, 43],
    theme: 7, // rainforest
    group: 'climate',
    title: 'l2Title',
    tip: 'l2Tip',
    rows: forest,
    // east the river; west, at the height of the canopy, the mountain
    doors: { '1': { to: 0, at: '1' }, '2': { to: 11, at: '1', seal: 30 } },
    unlocks: 2,
    npcs: [
      { dialog: 'l2_npc1', seed: 311, gender: 'm' },
      { dialog: 'l2_npc0', seed: 307, gender: 'f' },
    ],
    gates: [{ need: 3, kind: 'wall', dialog: 'l2_gate' }],
    lumi: ['fo_pass', 'l2_lumi2', 'l2_lumi1', 'l2_lumi0'],
    learn: { l2_lumi0: 'sprout' },
    teachers: [{ animal: 'sloth', dialog: 'l2_sloth', spell: 'liana', song: ['down', 'down', 'up', 'left'] }],
    animals: [
      { key: 'parrot', by: 'sprout' },
      { key: 'orangutan', by: 'sprout' },
    ],
  },
  {
    id: 2,
    feather: [111, 13],
    whisper: [27, 19],
    theme: 8, // marsh
    group: 'climate',
    title: 'l3Title',
    tip: 'l3Tip',
    rows: l3.done(),
    npcs: [
      { dialog: 'l3_npc0', seed: 331, gender: 'm' },
      { dialog: 'l3_npc1', seed: 337, gender: 'f', old: true },
    ],
    gates: [{ need: 3, kind: 'sludge', dialog: 'l3_gate' }],
    lumi: ['l3_lumi0', 'l3_lumi1', 'l3_lumi2'],
    teachers: [{ animal: 'heron', dialog: 'l3_heron', spell: 'ninfea', song: ['up', 'right', 'up', 'right', 'down'] }],
    animals: [
      { key: 'flamingo', by: 'pump' },
      { key: 'beaver', by: 'pump' },
    ],
    bog: [
      [31, 38, 14],
      [61, 65, 14],
      [68, 72, 14],
      [105, 112, 14],
    ],
    ingredients: ['mentaAcqua', 'polline', 'rugiada'],
    potion: { name: 'potionBuzz', riddle: 'riddleBuzz', recipe: ['polline', 'mentaAcqua', 'rugiada'], effect: 'swarm', seconds: 40 },
  },
  {
    id: 3,
    feather: [152, 12],
    whisper: [73, 22],
    theme: 1, // coastal city
    group: 'climate',
    title: 'l4Title',
    tip: 'l4Tip',
    rows: l4,
    doors: { '1': { to: 13, at: '1' } }, // the drain in the canal: down to the sewers
    npcs: [
      { dialog: 'l4_npc0', seed: 41, gender: 'f' },
      { dialog: 'l4_npc1', seed: 53, gender: 'm' },
      { dialog: 'l4_npc3', seed: 67, gender: 'm' },
      { dialog: 'l4_npc2', seed: 79, gender: 'f', old: true },
    ],
    gates: [{ need: 4, kind: 'trash', dialog: 'l4_gate' }],
    lumi: ['l4_lumi0', 'l4_lumi1', 'l4_lumi2'],
    learn: { l4_lumi0: 'sprout' },
    teachers: [{ animal: 'owl', dialog: 'l4_owl', spell: 'breeze', song: ['up', 'left', 'up', 'left', 'down'] }],
    animals: [
      { key: 'bees', by: 'breeze' },
      { key: 'swift', by: 'breeze' },
    ],
    ingredients: ['menta', 'papavero', 'tiglio', 'pioggia'],
    potion: { name: 'potionCool', riddle: 'riddleCool', recipe: ['tiglio', 'menta', 'pioggia'], effect: 'cool', seconds: 30 },
    heat: [
      [8, 12],
      [41, 45],
      [70, 76],
      [120, 126],
      [148, 154],
    ],
  },
  {
    id: 4,
    feather: [124, 9],
    whisper: [107, 17],
    theme: 4, // savanna
    group: 'climate',
    title: 'l5Title',
    tip: 'l5Tip',
    rows: l5,
    npcs: [
      { dialog: 'l5_npc0', seed: 401, gender: 'f' },
      { dialog: 'l5_npc1', seed: 409, gender: 'm', old: true },
      { dialog: 'l5_npc2', seed: 419, gender: 'm' },
    ],
    gates: [{ need: 4, kind: 'wall', dialog: 'l5_gate' }],
    lumi: ['l5_lumi0', 'l5_lumi1', 'l5_lumi2'],
    learn: { l5_lumi1: 'rain' },
    dry: true,
    teachers: [{ animal: 'deer', dialog: 'l5_deer', spell: 'root', song: ['down', 'down', 'right', 'up', 'up'] }],
    animals: [
      { key: 'fennec', by: 'root' },
      { key: 'giraffe', by: 'root' },
    ],
    ideas: [{ need: 3, kind: 'well' }],
    ingredients: ['aloe', 'baobab', 'argilla'],
    potion: { name: 'potionShade', riddle: 'riddleShade', recipe: ['aloe', 'baobab', 'argilla'], effect: 'cool', seconds: 35 },
    heat: [
      [38, 45],
      [84, 91],
      [97, 104],
      [146, 158],
    ],
    props: [
      ['halfmoon', 10, 13],
      ['halfmoon', 23, 13],
      ['halfmoon', 50, 13],
    ],
  },
  {
    id: 5,
    feather: [100, 8],
    whisper: [52, 13],
    theme: 9, // arctic
    group: 'climate',
    title: 'l6Title',
    tip: 'l6Tip',
    rows: l6,
    sea: [23, 140, 10],
    cold: true,
    npcs: [{ dialog: 'l6_npc0', seed: 431, gender: 'f' }],
    gates: [{ need: 3, kind: 'wall', dialog: 'l6_gate' }],
    lumi: ['l6_lumi0', 'l6_lumi1', 'l6_lumi2'],
    teachers: [{ animal: 'beluga', dialog: 'l6_beluga', spell: 'frost', song: ['up', 'down', 'up', 'down', 'right', 'left'] }],
    animals: [
      { key: 'polarbear', by: 'frost' },
      { key: 'arcticfox', by: 'frost' },
    ],
    ingredients: ['licheni', 'bacche', 'pelo'],
    potion: { name: 'potionWarm', riddle: 'riddleWarm', recipe: ['licheni', 'bacche', 'pelo'], effect: 'warm', seconds: 40 },
  },
  {
    id: 6,
    feather: [113, 8],
    whisper: [70, 20],
    theme: 10, // island
    group: 'climate',
    title: 'l7Title',
    tip: 'l7Tip',
    rows: l7,
    sea: [45, 171, 14],
    waves: true,
    tide: { row: 11, after: 'l7_lumi1' },
    npcs: [
      { dialog: 'l7_npc0', seed: 449, gender: 'm', old: true },
      { dialog: 'l7_npc1', seed: 457, gender: 'f' },
      { dialog: 'l7_npc2', seed: 461, gender: 'x' },
    ],
    gates: [],
    lumi: ['l7_lumi0', 'l7_lumi1'],
    teachers: [{ animal: 'kingfisher', dialog: 'l7_kingfisher', spell: 'mangrove', song: ['down', 'right', 'down', 'left', 'up', 'right'] }],
    animals: [
      { key: 'crab', by: 'mangrove' },
      { key: 'turtle', by: 'mangrove' },
    ],
    props: [
      ['stilthouse', 64, 10],
      ['stilthouse', 75, 10],
      ['stilthouse', 86, 10],
      ['stilthouse', 97, 10],
    ],
  },
  {
    id: 7,
    feather: [76, 15],
    whisper: [100, 10],
    theme: 6, // the open sea
    group: 'climate',
    title: 'l8Title',
    tip: 'l8Tip',
    rows: l8.done(),
    doors: { '1': { to: 13, at: '2' } },
    sea: [13, 112, 8],
    npcs: [],
    gates: [{ need: 2, kind: 'trash', dialog: 'l8_gate' }],
    lumi: ['l8_lumi0', 'l8_lumi1', 'l8_lumi2'],
    teachers: [{ animal: 'dolphin', dialog: 'l8_dolphin', spell: 'current', song: ['up', 'right', 'down', 'right', 'up', 'left'] }],
    animals: [
      { key: 'turtle', by: 'current' },
      { key: 'seal', by: 'current' },
    ],
    ingredients: ['salicornia', 'sale', 'alga', 'ulva', 'posidonia'],
    potion: { name: 'potionBreath', riddle: 'riddleBreath', recipe: ['alga', 'posidonia', 'sale', 'salicornia'], effect: 'breath', seconds: 45 },
  },
  {
    id: 8,
    feather: [81, 21],
    whisper: [26, 13],
    theme: 11, // reef
    group: 'climate',
    title: 'l9Title',
    tip: 'l9Tip',
    rows: l9,
    sea: [15, 140, 6],
    dark: [[61, 110, 7]],
    npcs: [],
    gates: [{ need: 2, kind: 'trash', dialog: 'l9_gate' }],
    lumi: ['l9_lumi0', 'l9_lumi1', 'l9_lumi2'],
    learn: { l9_lumi0: 'current' },
    teachers: [{ animal: 'octopus', dialog: 'l9_octopus', spell: 'lantern', song: ['left', 'up', 'right', 'up', 'down', 'left', 'down'] }],
    animals: [
      { key: 'clownfish', by: 'lantern' },
      { key: 'manta', by: 'current' },
    ],
    ingredients: ['sale', 'alga', 'ulva'],
    potion: { name: 'potionBreath', riddle: 'riddleReef', recipe: ['alga', 'ulva', 'sale'], effect: 'breath', seconds: 60 },
    props: [
      ['coral', 18, 12],
      ['coral', 23, 12],
      ['coral', 28, 12],
      ['coral', 37, 12],
      ['coral', 45, 10],
      ['anemone', 48, 12],
      ['coral', 53, 12],
      ['coral', 58, 12],
      ['coral', 116, 13],
      ['coral', 124, 13],
      ['coral', 136, 13],
    ],
  },
  {
    id: 9,
    feather: [153, 9],
    whisper: [70, 21],
    theme: 12, // ruins
    group: 'climate',
    title: 'l10Title',
    tip: 'l10Tip',
    rows: l10rows,
    npcs: [],
    gates: [{ need: 4, kind: 'door', dialog: 'l10_gate' }],
    lumi: ['l10_lumi0', 'l10_lumi1'],
    guides: [
      { animal: 'wolf', path: [[30, 13], [38, 10], [46, 7], [54, 7]] },
      { animal: 'horse', path: [[72, 13], [80, 13], [88, 13]] },
      { animal: 'deer', path: [[92, 11], [94, 9], [100, 8]] },
      { animal: 'stork', path: [[114, 7], [118, 6], [124, 8]] },
    ],
    props: [['clock', 12, 13]],
  },
  {
    id: 10,
    last: true,
    feather: [93, 14],
    whisper: [83, 18],
    theme: 13, // space
    group: 'climate',
    title: 'l11Title',
    tip: 'l11Tip',
    rows: l11,
    space: [
      [31, 44],
      [71, 100],
      [121, 154],
    ],
    burn: 15,
    npcs: [],
    gates: [],
    lumi: ['l11_lumi0', 'l11_lumi1', 'l11_lumi2'],
    teachers: [{ animal: 'owl', dialog: 'l11_owl', spell: 'together', song: ['up', 'up', 'left', 'right', 'down', 'left', 'up', 'right'] }],
    company: ['turtle', 'parrot', 'beaver', 'fennec', 'arcticfox', 'wolf'],
    ingredients: ['respiro', 'cometa', 'lucciola'],
    potion: { name: 'potionStars', riddle: 'riddleStars', recipe: ['cometa', 'lucciola', 'respiro'], effect: 'breath', seconds: 60 },
  },
  {
    id: 11,
    theme: 14, // mountain
    group: 'climate',
    title: 'l12Title',
    tip: 'l12Tip',
    rows: mountain,
    // east the forest pass; on the pasture, the mouth of the cave
    doors: { '1': { to: 1, at: '2' }, '2': { to: 12, at: '2' } },
    unlocks: 0,
    whisper: [76, 17],
    npcs: [{ dialog: 'mt_npc0', seed: 521, gender: 'f', old: true }],
    gates: [],
    lumi: ['mt_summit', 'mt_ice', 'mt_pasture', 'mt_lumi0'],
    teachers: [{ animal: 'eagle', dialog: 'mt_eagle', spell: 'breeze', song: ['up', 'left', 'up', 'left', 'down'] }],
    animals: [
      { key: 'ibex', by: 'brace' },
      { key: 'marmot', by: 'brace' },
    ],
    treeline: -20,
    wind: [[60, 106, -29]],
    caves: [[60, 106, -13, -9]],
  },
  {
    id: 12,
    theme: 15, // cave
    group: 'climate',
    title: 'l13Title',
    tip: 'l13Tip',
    rows: cave,
    // up to the river, behind the falls; past the stone door, up to the mountain pasture
    doors: { '1': { to: 0, at: '2' }, '2': { to: 11, at: '2' } },
    unlocks: 0,
    whisper: [107, 46],
    npcs: [],
    gates: [{ need: 3, kind: 'door', dialog: 'cv_gate', by: 'fire' }],
    lumi: ['cv_deep', 'cv_lake', 'cv_lumi0'],
    teachers: [{ animal: 'salamander', dialog: 'cv_salamander', spell: 'brace', song: ['down', 'up', 'right', 'up', 'left'] }],
    items: ['flint'],
    roof: true,
    dark: [[0, 239, -27]],
    caves: [[0, 239, -34, 19]],
  },
  {
    id: 13,
    theme: 16, // sewer
    group: 'climate',
    title: 'l14Title',
    tip: 'l14Tip',
    rows: sewer,
    // up the drain to the canal of the city; down the pipe, out on the sea bed
    doors: { '1': { to: 3, at: '1' }, '2': { to: 7, at: '1' } },
    unlocks: 0,
    npcs: [],
    gates: [],
    lumi: ['sw_lumi0', 'sw_lumi1', 'sw_lumi2'],
    sea: [101, 128, 14],
    roof: true,
    fixed: [[0, 131]],
    caves: [[0, 131, 0, 19]],
  },
];

/** How many places hide a feather of light. */
/**
 * The ways from one place to the next: east the river runs to the marsh, the city, the island, the sea, the reef and
 * the ice; west, beyond the mountain, the savanna, the silent city and the sky. Every place is a place of the one
 * world: it remembers what you did in it, and you can walk back the way you came (passage `9`, at its start).
 */
export const WAYS_ON: [number, number][] = [[0, 2], [2, 3], [3, 6], [6, 7], [7, 8], [8, 5], [11, 4], [4, 9], [9, 10]];
for (const [a, b] of WAYS_ON) {
  PLACES[a].next = b;
  const to = PLACES[b];
  const y = to.rows.findIndex((r) => r.includes('P'));
  to.rows = to.rows.map((r, i) => (i === y ? '9' + r.slice(1) : r));
  to.doors = { ...to.doors, '9': { to: a, at: 'E' } };
}

/** Every place, made longer (see stretch): five new stretches in the places of the one world, four in the others. */
export const LEVELS: LevelDef[] = PLACES.map((l) => placeGreat(stretch(l, l.doors ? 5 : 4, l.doors ? 24 : 22)));

export const FEATHERS = LEVELS.filter((l) => l.feather).length;
