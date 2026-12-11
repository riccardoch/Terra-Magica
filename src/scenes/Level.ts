import Phaser from 'phaser';
import { LEVELS, FEATHERS, TILE, ROWS, type LevelDef, type NpcDef, type GateDef, type IdeaDef, type Gender, type TeacherDef, type AnimalDef, type FreeBy, type GuideDef } from '../levels/data';
import { THEMES, CARPET_SEATS, CARPET_SEAT, type Theme } from '../gfx/sprites';
import { buildCharacterSheet, npcPalette, randomLook } from '../gfx/character';
import { rng, mix } from '../gfx/pixel';
import { vary, harden } from '../levels/vary';
import { lines, t, speakerName, type Line } from '../i18n';
import { save, persist, world, difficulty, spellOrder } from '../state';
import { pad, releaseAll, lastDevice, touchControls } from '../input';
import { rumbleNow } from '../haptics';
import { stick } from '../gamepad';
import { GIFTS, heroLevel, heroHearts, hasGift, levelPerks } from '../growth';
import { forms, visitors, WAY_OF, FOODS, foodOf, type Way } from '../forms';
import { sfx, music } from '../audio';
import { SPELLS, SWARM_CHARGE, type SpellId } from '../spells';
import { INGREDIENTS, ITEMS, type AnimalKey, type Ingredient } from '../gfx/animals';
import { RES } from '../ui';
import type { UIScene, Portrait } from './UI';

const VIEW_W = 480;
/** Width, in columns, of the stretches a place regains its colour by. */
const SECT = 40;
const VIEW_H = 270;
/** How far the view may sink below the level on a touch screen, to lift the scene clear of the buttons. */
const UNDER = 48;
const ZOOM = 2;
const RUN = 130;
const JUMP = 345;
const GRAVITY = 950;
/** Seconds of breath underwater, without the potion. */
const AIR = 2.5;
/** Names from all over the world, short and easy to read, by how the dialogue speaks of the person. */
const NAMES: Record<Gender, string[]> = {
  f: ['Ada', 'Ana', 'Giada', 'Leila', 'Marta', 'Nadia', 'Rosa', 'Sara', 'Zoe', 'Aiko', 'Bea', 'Dana', 'Elif', 'Farah', 'Hana', 'Mila', 'Pia', 'Suri', 'Uma', 'Vera', 'Yara'],
  m: ['Amir', 'Ben', 'Bruno', 'Dario', 'Giulio', 'Hiro', 'Ivan', 'Kofi', 'Luca', 'Malik', 'Omar', 'Tomás', 'Goran', 'Inti', 'Jamal', 'Nilo', 'Ravi', 'Teo', 'Zeno'],
  x: ['Sam', 'Kai', 'Lin', 'Alex', 'Noa', 'Robin', 'Sasha', 'Eden', 'Chidi', 'Olu'],
};
/** Hair styles (see drawHair) that read as a woman, a man, or either; and the sober ones for older people. */
const HAIR: Record<Gender, number[]> = { f: [2, 3, 4, 6, 7, 8, 11], m: [0, 1, 4, 5, 9, 10], x: [0, 1, 4, 6, 8] };
const OLD_HAIR = [0, 2, 5, 6, 7, 10];
/** The flower in the hair (accessory 4) only on women. */
const FLOWER = 4;
const AFRO = 4;
const CAP = 3;

/**
 * The dialogue with the person's name swapped for the one drawn for this play, in the speaker label and in the
 * text. Who has a title ("Nonno Pino", "Signora Ines") keeps the name, and so does Noor: the story speaks of her elsewhere.
 */
function renamed(ls: Line[], name: string): Line[] {
  const who = ls.find(([sp]) => sp !== 'lumi' && sp !== 'hero')?.[0];
  if (!who || who === 'Noor' || who.includes(' ')) return ls;
  const whole = new RegExp(`(?<!\\p{L})${who}(?!\\p{L})`, 'gu'); // the name as a whole word
  return ls.map(([sp, txt]) => [sp === who ? name : sp, txt.replace(whole, name)] as Line);
}

/** What people wear in each habitat, as [shirt, trousers]. */
const WEAR: Record<Theme['kind'], [number, number][]> = {
  jungle: [[0x5bbf4a, 0x8a7a55], [0xe8d8a8, 0x5a6a3a], [0xff8f5a, 0x6b4a32], [0x3fa9a0, 0x4a5a3a]], // light cotton, greens and khaki
  coast: [[0x3b6a9f, 0x2b3a67], [0xf0e8d8, 0x46619c], [0xffc93c, 0x3a4a5a], [0x7a8a9a, 0x33313f]], // sailors' blues, oilskin yellow
  savanna: [[0xd8603a, 0x6b4a32], [0xffc93c, 0x8a5a32], [0xb04a6a, 0x5a3a2a], [0xe8a84a, 0x7a4a2a]], // ochre, red earth
  desert: [[0xf4ecd8, 0xc8b088], [0x8ad0d8, 0xe8dcc0], [0xe8c890, 0x8a6a4a], [0xf0f0f4, 0x6a8ab0]], // pale linen against the sun
  oldtown: [[0x8a6a5a, 0x3a3440], [0x6a7a5a, 0x4a4038], [0xb09070, 0x4a3a4a], [0x5a6a8a, 0x33313f]], // worn wool
  valley: [[0xff6f61, 0x3b5a8f], [0x5bbf4a, 0x6b4a32], [0xeeeef4, 0x8a5a32], [0xffc93c, 0x46619c]], // farm clothes, bright aprons
  sea: [[0xf0e8d8, 0x3b6a9f], [0x5ad0e0, 0xd8c8a8], [0xffc93c, 0x2b3a67], [0xe8e0d0, 0x5a8aba]], // linen, sea blues
  rainforest: [[0x5bbf4a, 0x6b4a32], [0xe8d8a8, 0x4a5a3a], [0xd8603a, 0x5a4a32], [0x3fa9a0, 0x4a4a3a]], // rangers' khaki and greens
  marsh: [[0x6a8a5a, 0x4a4a3a], [0xe8e0c8, 0x5a6a4a], [0xd8a04a, 0x3a4a5a], [0x7ab0c8, 0x4a5a4a]], // waders' olive, oilskin
  arctic: [[0xd8503a, 0x2b3a67], [0x3b6a9f, 0x33313f], [0xffc93c, 0x4a4a5a], [0xe8e8f0, 0x3a4a6a]], // thick bright parkas
  island: [[0xf0e8d8, 0x5a8aba], [0xffc93c, 0x3a6a5a], [0x5ad0e0, 0x8a6a4a], [0xe86a5a, 0xd8c8a8]], // light cotton, sea and sun
  reef: [[0x5ad0e0, 0x2b3a67], [0xffc93c, 0x3b6a9f], [0xff8f5a, 0x33313f], [0xe8e0d0, 0x5a8aba]],
  ruins: [[0x8a7a6a, 0x4a4038], [0x6a7a5a, 0x3a3440], [0xb09070, 0x4a3a4a], [0x5a6a8a, 0x33313f]],
  space: [[0xe8e8f0, 0x5a6a8a], [0xffc93c, 0x4a4a5a], [0x9ad0ff, 0x3a4a6a], [0xff8fc8, 0x4a3a5a]],
  mountain: [[0xd8503a, 0x4a4a5a], [0x3b6a9f, 0x6b4a32], [0xe8e0c8, 0x5a6a4a], [0xffc93c, 0x3a4a5a]], // wool and windbreakers
  cave: [[0xd8a04a, 0x4a4a3a], [0x7ab0c8, 0x3a3440], [0xe8e0c8, 0x5a4a3a], [0xd8503a, 0x33313f]],
  sewer: [[0xd8a04a, 0x4a4a3a], [0x7ab0c8, 0x3a3440], [0xe8e0c8, 0x5a4a3a], [0xd8503a, 0x33313f]],
};

/** How fast a strong wind drags the hero to the left while in the air. */
const WIND_PUSH = 40;
const BOLT_COST = SPELLS.spark.cost;
const MAX_TREES = 6;
/** Points for each problem solved: bigger problems, more points. */
const PTS = { combo: 150, monster: 50, boss: 500, pool: 150, heat: 200, person: 200, shadow: 250, gate: 300, book: 100, orb: 10, heart: 50, page: 20, transform: 250, balance: 250, together: 150, idea: 250 };
/** By difficulty (easy, normal, hard): magic that comes back by itself each second, and how much of a spell's strength reaches the Shadow's creatures. */
const REGEN = [4, 1.5, 0.8];
const SPELL_HIT = [1, 0.7, 0.5];
/** Berries of light a freed animal asks for before it teaches its shape, and the magic it takes to become it. */
const FOOD_N = 3;
export const FORM_COST = 20;
/** Tiles you can stand on only from above. */
const ONE_WAY = [3, 7, 8];

type EnemyKind =
  | 'melmoso'
  | 'fumarola'
  | 'tarma'
  | 'ombra'
  | 'boss'
  | 'cannon'
  | 'sacchetto'
  | 'ruspa'
  | 'granruspa'
  | 'pompa'
  | 'caldana'
  | 'vortice'
  | 'occhio'
  | 'rottame'
  | 'nuberottami'
  | 'nebbia'
  | 'melmone'
  | 'fumone'
  | 'goccia'
  | 'rovi'
  | 'chiazza'
  | 'idrovora'
  | 'arsura'
  | 'trivella'
  | 'isola'
  | 'pallore'
  | 'silenzio'
  | 'frana'
  | 'groviglio';
/** The great ones among the small: three times the weight in the colour of a place, and two hearts when they touch you. */
const BIG: EnemyKind[] = ['melmone', 'fumone'];
/** Kinds drawn with the picture of another. */
const TEX: Partial<Record<EnemyKind, string>> = { melmone: 'melmoso', fumone: 'fumarola', goccia: 'glob' };
/** The great ones: they wait for you in an arena and keep the exit closed. */
const BOSSES: EnemyKind[] = ['boss', 'granruspa', 'occhio', 'nuberottami', 'chiazza', 'idrovora', 'arsura', 'trivella', 'isola', 'pallore', 'silenzio', 'frana', 'groviglio'];
/** The big ones among the small and the great ones take more healing, the more so the harder the game (easy, normal, hard). */
const STURDY: EnemyKind[] = [...BIG, 'ruspa'];
const TOUGH = [1.25, 1.5, 2];
/** How much sooner a great one is ready for its next blow (easy, normal, hard). */
const BOSS_PACE = [1.1, 1.25, 1.4];
const HP: Record<EnemyKind, number> = {
  melmoso: 2,
  fumarola: 2,
  tarma: 1,
  ombra: 2,
  boss: 40,
  cannon: 1,
  sacchetto: 1,
  ruspa: 4,
  granruspa: 14,
  pompa: 3,
  caldana: 2,
  vortice: 2,
  occhio: 16,
  rottame: 2,
  nuberottami: 40,
  nebbia: 1,
  melmone: 12,
  fumone: 9,
  goccia: 2,
  rovi: 4,
  chiazza: 24,
  idrovora: 16,
  arsura: 18,
  trivella: 18,
  isola: 30,
  pallore: 18,
  silenzio: 18,
  frana: 16,
  groviglio: 18,
};

type GreatAttack = 'fan' | 'ring' | 'rain' | 'wave' | 'summon' | 'court' | 'pull' | 'dash';
/** How a great one lives and fights (see updateGreat). */
interface GreatDef {
  /** hover: it floats and follows you over its ground; stand: planted where it is; hang: fixed under the roof. */
  move: 'hover' | 'stand' | 'hang';
  /** shell: your light reaches it only when it tires; court: only once the small ones around it are healed; open: always. */
  guard: 'shell' | 'court' | 'open';
  attacks: GreatAttack[];
  /** The colour of what it throws. */
  tint: number;
  minion?: EnemyKind;
  /** Hovering: how far its underside floats above its ground, and how low it sinks when worn out. */
  alt: number;
  low: number;
  /** Hovering: the distance it keeps from you, and how fast it drifts. */
  keep: number;
  speed: number;
  /** Its dash is a slam into the ground, where it stays stuck and open. */
  slam?: boolean;
  scale?: number;
}
const GREATS: Partial<Record<EnemyKind, GreatDef>> = {
  chiazza: { move: 'hover', guard: 'open', attacks: ['fan', 'summon', 'wave'], tint: 0x8a5ad0, minion: 'melmoso', alt: -4, low: -4, keep: 80, speed: 14, scale: 1.4 },
  idrovora: { move: 'stand', guard: 'shell', attacks: ['pull', 'fan', 'summon', 'wave'], tint: 0x9a7ad0, minion: 'melmoso', alt: -2, low: -2, keep: 0, speed: 0, scale: 1.35 },
  arsura: { move: 'hover', guard: 'court', attacks: ['rain', 'ring', 'fan'], tint: 0xff8a3a, minion: 'caldana', alt: 36, low: 4, keep: 60, speed: 20, scale: 1.25 },
  trivella: { move: 'stand', guard: 'shell', attacks: ['wave', 'rain', 'fan'], tint: 0xffb04a, alt: -2, low: -2, keep: 0, speed: 0, scale: 1.35 },
  isola: { move: 'hover', guard: 'open', attacks: ['summon', 'fan', 'dash', 'ring'], tint: 0xa8c8e0, minion: 'sacchetto', alt: -20, low: -20, keep: 90, speed: 18, scale: 1.3 },
  pallore: { move: 'hover', guard: 'shell', attacks: ['ring', 'dash', 'fan'], tint: 0xffd8e8, alt: 0, low: 0, keep: 80, speed: 20, scale: 1.2 },
  silenzio: { move: 'hover', guard: 'court', attacks: ['fan', 'rain', 'ring'], tint: 0xb8b4c8, minion: 'nebbia', alt: 12, low: 0, keep: 90, speed: 16, scale: 1.3 },
  frana: { move: 'hover', guard: 'shell', attacks: ['rain', 'dash'], tint: 0xc8a078, alt: 44, low: 0, keep: 40, speed: 26, slam: true, scale: 1.25 },
  groviglio: { move: 'hang', guard: 'shell', attacks: ['rain', 'fan', 'summon'], tint: 0x8a5ad0, minion: 'melmoso', alt: 0, low: 0, keep: 0, speed: 0 },
};

class Enemy extends Phaser.Physics.Arcade.Sprite {
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  dir = -1;
  t = Math.random() * 10;
  homeX: number;
  homeY: number;
  state = 0;
  timer = 1.5;
  constructor(scene: Phaser.Scene, x: number, y: number, kind: EnemyKind) {
    super(scene, x, y, TEX[kind] ?? kind);
    this.kind = kind;
    this.hp = this.maxHp = Math.round(HP[kind] * (BOSSES.includes(kind) || STURDY.includes(kind) ? TOUGH[difficulty()] : 1));
    this.homeX = x;
    this.homeY = y;
  }
  get boss(): boolean {
    return BOSSES.includes(this.kind);
  }
}

interface Npc {
  /** The name drawn for this play: it replaces the one written in the dialogue. */
  name: string;
  s: Phaser.GameObjects.Sprite;
  bubble: Phaser.GameObjects.Image;
  def: NpcDef;
  key: string;
  i: number;
  done: boolean;
}
interface Ally {
  s: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  key: string;
  /** One with you (you joined it): hidden inside your light until you part. */
  merged?: boolean;
  /** An animal from another place that came along: it does not count among the people you gathered here. */
  guest?: boolean;
}
interface Gate {
  img: Phaser.Physics.Arcade.Image | Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  def: GateDef;
  x: number;
  y: number;
  i: number;
  sky?: Phaser.GameObjects.Zone; // invisible wall up to the sky: gates can't be flown over
  open: boolean;
  warnAt: number;
}
interface Idea {
  def: IdeaDef;
  x: number;
  gy: number;
  img: Phaser.GameObjects.Sprite;
  label: Phaser.GameObjects.Text;
  on: boolean;
}
interface Pool {
  img: Phaser.GameObjects.TileSprite;
  x0: number;
  x1: number;
  y: number;
  i: number;
  oil: boolean;
  fx: (Phaser.GameObjects.Image | Phaser.GameObjects.Particles.ParticleEmitter)[];
}
interface Trigger {
  x: number;
  y: number;
  /** Its place among the triggers of its kind: what the world remembers it by. */
  i: number;
  kind: 'L' | 'M' | 'T';
  key: string;
  done: boolean;
  /** T: the animal who teaches, and what. */
  teach?: { def: TeacherDef; s: Phaser.GameObjects.Sprite };
}
/** An animal in trouble, waiting for the help that frees it. */
interface Stuck {
  s: Phaser.GameObjects.Sprite;
  key: AnimalKey;
  by: FreeBy;
  i: number;
  glow: Phaser.GameObjects.Image;
  /** The call for help that bobs over it, and whether the player has been told what it needs. */
  mark: Phaser.GameObjects.Image;
  told?: boolean;
  /** What holds it, drawn over it (a ghost net, smog) or under it (a stump, a floe). */
  cover?: Phaser.GameObjects.Image;
}
/** Words of advice left where they were said: come near and press talk to read them again. */
interface Echo {
  x: number;
  y: number;
  lines: () => Line[];
  img: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
}
/** An animal freed but still hungry: it stays where it was, and comes with you once it has had its food. */
interface Waiting {
  s: Phaser.GameObjects.Sprite;
  key: AnimalKey;
  i: number;
  /** What it asks for, bobbing over its head. */
  want: Phaser.GameObjects.Image;
  /** Its cub, held by a monster: healing the monster brings it back (see askHelp). */
  cub?: Phaser.GameObjects.Sprite;
  holder?: Enemy;
}
/** A Liana hanging from a branch or a ledge: you climb it. */
interface Vine {
  img: Phaser.GameObjects.TileSprite;
  x: number;
  top: number;
  bottom: number;
}
/** Something that floats on the water and holds you: a water-lily leaf or a slab of frost. */
interface Floater {
  img: Phaser.GameObjects.Image;
  zone: Phaser.GameObjects.Zone;
  x: number;
}
/** A giant tree of the rainforest: its crown holds you, until a bulldozer gets to it. */
interface BigTree {
  img: Phaser.GameObjects.Image;
  zone: Phaser.GameObjects.Zone;
  x: number;
  gy: number;
  down: boolean;
}
interface Guide {
  s: Phaser.GameObjects.Sprite;
  glow: Phaser.GameObjects.Image;
  def: GuideDef;
  next: number;
  moving: boolean;
}
interface Wave {
  img: Phaser.GameObjects.Image;
  x: number;
}
interface Cloud {
  img: Phaser.GameObjects.Image;
  rain: Phaser.GameObjects.Particles.ParticleEmitter;
  t: number;
  tick: number;
  r: number; // half width of the rain
}
interface Tree {
  kind: 'sprout' | 'root' | 'mangrove';
  img: Phaser.GameObjects.Image;
  top: Phaser.GameObjects.Zone;
  high?: Phaser.GameObjects.Zone; // the upper crown of a giant tree
  giant?: boolean;
  x: number;
  gy: number;
  tick: number;
}
interface Bee {
  s: Phaser.GameObjects.Sprite;
  target?: Enemy;
  t: number;
  vx: number;
  vy: number;
}
interface Heat {
  fx: Phaser.GameObjects.TileSprite;
  x0: number;
  x1: number;
  row: number;
  cool: boolean;
  /** You are crossing it: it has already burnt you this time. */
  burnt?: boolean;
}
interface Lamp {
  img: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  r: number;
  t: number;
  tick: number;
}
/** People holding hands as a staircase or a bridge (Together). */
interface Formation {
  zones: Phaser.GameObjects.Zone[];
  fx: Phaser.GameObjects.Graphics;
  members: Ally[];
  x: number;
}
/** A passage to another place of the world. */
interface Door {
  key: string;
  x: number;
  y: number;
  /** Not while you still stand in it after coming through. */
  armed: boolean;
  /** Closed by the Shadow until this much of the place is healed: what shows it. */
  seal?: { need: number; parts: Phaser.GameObjects.GameObject[] };
}
/** What the Brace leaves: warmth and light for a few seconds. */
interface Ember {
  img: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  fx: Phaser.GameObjects.Particles.ParticleEmitter;
  x: number;
  y: number;
  t: number;
  tick: number;
}
/** A stone brazier: cold until an ember comes near, then it burns for good and lights the dark. */
interface Brazier {
  img: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  i: number;
  lit: boolean;
}
/** Warm air rising over an ember the Breeze has fanned: it carries you up. */
interface Thermal {
  x: number;
  y: number;
  t: number;
  fx: Phaser.GameObjects.Particles.ParticleEmitter;
}
/** A cloud of steam, where the Rain met an ember: it rises, and holds you. */
interface Steam {
  img: Phaser.Physics.Arcade.Image;
  t: number;
}
interface Checkpoint {
  /** Its place among all the lanterns drawn in the place, kept or not: what the world remembers it by. */
  id: number;
  img: Phaser.GameObjects.Sprite;
  x: number;
  y: number;
  lit: boolean;
  /** You are standing by it: it has already been counted. */
  here?: boolean;
}

export class LevelScene extends Phaser.Scene {
  def!: LevelDef;
  theme!: Theme;
  ui!: UIScene;
  // state read by the UI
  maxHp = 5;
  hp = 5;
  energy = 100;
  magicOn = true;
  books = 0;
  bookTotal = 0;
  allies: Ally[] = [];
  talkTarget?: Npc;
  /** Standing by the stone basin: the talk button makes a potion. */
  nearBasin = false;
  /** Ingredients carried. */
  bag: Partial<Record<Ingredient, number>> = {};
  /** Seconds left of the potion in effect, and how long it lasted when made. */
  potionT = 0;
  potionMax = 1;
  private stuck: Stuck[] = [];
  private waiting: Waiting[] = [];
  /** The sea (or, in space, the void): its stretches of columns in pixels, and the surface line. */
  private sea?: { spans: [number, number][]; y: number; body?: Phaser.GameObjects.Graphics; surf?: Phaser.GameObjects.Graphics };
  swimming = false;
  underwater = false;
  /** In icy water: the cold drives you out as the breath would. */
  chilled = false;
  private climbing?: Vine;
  private vines: Vine[] = [];
  private floaters: Floater[] = [];
  private bigTrees: BigTree[] = [];
  private guides: Guide[] = [];
  private waveList: Wave[] = [];
  private waveT = 0;
  /** The storm is on: the sea rises and waves roll in. */
  private storm = false;
  private bogs: { x0: number; x1: number; y: number }[] = [];
  private muds: { x0: number; x1: number; y: number }[] = [];
  private darks: { x0: number; x1: number; y: number }[] = [];
  private darkRT?: Phaser.GameObjects.RenderTexture;
  private lightImg?: Phaser.GameObjects.Image;
  private cracks!: Phaser.Physics.Arcade.StaticGroup;
  /** Seconds left of the Breeze's lift: you fall slowly, like a leaf. */
  private glideT = 0;
  /** Where you last stood on solid ground: the marsh sends you back there. */
  private safe = { x: 0, y: 0 };
  /** Where the Cloud of Junk burns up in the atmosphere. */
  private burnY = 0;
  /** Seconds of breath left. */
  air = AIR;
  readonly airMax = AIR;
  /** Where you last breathed: if the breath runs out, Lumi brings you back there. */
  private lastAir = { x: 0, y: 0 };
  /** Seconds of the Current's push, faster through the water. */
  private boostT = 0;
  private bubbles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private airBubble?: Phaser.GameObjects.Image;
  private debris!: Phaser.Physics.Arcade.StaticGroup;
  private basin?: { x: number; y: number };
  boss?: Enemy;
  bossAwake = false;
  /** The great one has shown itself (its name has crossed the screen). */
  private bossMet = false;
  private boltT = 2;
  private sceneT = 10;
  private sweepT = 0;
  private airT = 0;
  private landT = 0;
  private sceneFx?: Phaser.GameObjects.Particles.ParticleEmitter;
  private flood?: { g: Phaser.GameObjects.Graphics; y: number; t: number };
  /** The Spark goes up at a slant while this is held (Shift, the stick pushed up, a finger slid up on the button). */
  aimUp = false;
  /** Touch: the direction a finger dragged from a magic button (radians, 0 = right, clockwise). */
  aimAngle?: number;
  private aimDots: Phaser.GameObjects.Image[] = [];
  hives: { x: number; y: number }[] = [];
  private seaY0?: number;
  private tideTarget = { y: 0 };
  bossName = '';
  finished = false;
  known: SpellId[] = [];
  selected: SpellId = 'spark';
  flying = false;
  charge = 0;
  /** The spell wheel: open while the wheel key is held (or after a quick tap, until you confirm). */
  wheel?: { sel: number; held: number; sticky: boolean; moved: boolean };
  /** The shape button is down: a tap toggles, a hold opens the wheel of shapes (`open`). */
  formWheel?: { sel: number; held: number; open: boolean };
  private lastForm?: AnimalKey;
  get heroTexture(): string {
    return this.player.texture.key;
  }
  /** Something here answers to "down" (digging, diving, a vine, a wall): touch shows a button for it. */
  get wantsDown(): boolean {
    return !this.flying && (this.way() === 'dig' || this.swimming || !!this.climbing || this.vines.some((v) => Math.abs(this.player.x - v.x) < 12 && this.player.y > v.top - 30 && this.player.y < v.bottom));
  }

  private worldW = 0;
  private worldH = 0;
  /** Rows of this level: levels can be taller than the screen. */
  private nRows = 0;
  private bright!: Phaser.Cameras.Scene2D.Camera;
  private cm?: Phaser.FX.ColorMatrix;
  private color = 0.12;
  /** The place in stretches of SECT columns: what pollutes in each, and how much of it is healed. Colour comes back stretch by stretch. */
  private secTot: number[] = [];
  private secDone: number[] = [];
  /** How much of this place is saved, in hundredths (shown on screen and on the map). */
  pct = 0;
  private score = 0;
  private scoreTotal = 1;
  /** Points shown to the player: every problem solved is worth more the bigger it is. */
  points = 0;
  private layer!: Phaser.Tilemaps.TilemapLayer;
  private player!: Phaser.Physics.Arcade.Sprite;
  private aura!: Phaser.GameObjects.Image;
  private lumi!: Phaser.GameObjects.Sprite;
  private lumiGlow!: Phaser.GameObjects.Image;
  private enemies!: Phaser.Physics.Arcade.Group;
  private bolts!: Phaser.Physics.Arcade.Group;
  private enemyShots!: Phaser.Physics.Arcade.Group;
  private pickups!: Phaser.Physics.Arcade.Group;
  private gateGroup!: Phaser.Physics.Arcade.StaticGroup;
  private npcs: Npc[] = [];
  private gates: Gate[] = [];
  private ideas: Idea[] = [];
  private pools: Pool[] = [];
  private triggers: Trigger[] = [];
  private echoes: Echo[] = [];
  /** Near words of advice that can be read again (the talk button shows). */
  nearEcho?: Echo;
  private checkpoints: Checkpoint[] = [];
  private bridgeCells: [number, number][] = [];
  private exit?: Phaser.GameObjects.Sprite;
  private exitGlow?: Phaser.GameObjects.Image;
  /** A place of the one world: it has passages to other places, and remembers what you did in it. */
  private zone = false;
  private doors: Door[] = [];
  private keepers: { x: number; y: number; seen: boolean }[] = [];
  private gustT = 6;
  private gustFx?: Phaser.GameObjects.Particles.ParticleEmitter;
  private arriveBy?: string;
  /** Coming out of Lumi's light, at the end of the prologue. */
  private flashIn = false;
  // the storm of the Shadow over the places not yet healed
  private outdoor = true;
  private stormT = 4;
  private stormClouds: Phaser.GameObjects.TileSprite[] = [];
  private stormRain?: Phaser.GameObjects.Particles.ParticleEmitter;
  private skyFlash!: Phaser.GameObjects.Image;
  private skyBolt!: Phaser.GameObjects.Graphics;
  /** What was already healed here on an earlier visit: it counts for the color of the place. */
  private healed = 0;
  /** Friends made here on an earlier visit: they are with you again. */
  private restored: string[] = [];
  private enemyI = 0;
  private poolI = 0;
  private iceGone = 0;
  private embers: Ember[] = [];
  private braziers: Brazier[] = [];
  private thermals: Thermal[] = [];
  private steams: Steam[] = [];
  private steamGroup!: Phaser.Physics.Arcade.Group;
  /** Walls of old ice: the Brace melts them. */
  private ices!: Phaser.Physics.Arcade.StaticGroup;
  private parsing = false;
  private exitActive = true;
  private spawn = { x: 0, y: 0 };
  private sky!: Phaser.GameObjects.Image;
  private far!: Phaser.GameObjects.TileSprite;
  private mid!: Phaser.GameObjects.TileSprite;
  private ash!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private trailFx!: Phaser.GameObjects.Particles.ParticleEmitter;
  private lumiTrail!: Phaser.GameObjects.Particles.ParticleEmitter;
  private puff!: Phaser.GameObjects.Particles.ParticleEmitter;
  private motes!: Phaser.GameObjects.Particles.ParticleEmitter;
  private gloom!: Phaser.GameObjects.Particles.ParticleEmitter;
  // atmosphere: fog banks, light shafts, foreground silhouettes, weather, glowing flora, waterfalls
  private fogBack!: Phaser.GameObjects.TileSprite;
  private skyClouds: Phaser.GameObjects.TileSprite[] = [];
  private halo: Phaser.GameObjects.Image[] = [];
  private fogFront!: Phaser.GameObjects.TileSprite;
  private near!: Phaser.GameObjects.TileSprite;
  private vignette!: Phaser.GameObjects.Image;
  private rays: Phaser.GameObjects.Image[] = [];
  private weather?: Phaser.GameObjects.Particles.ParticleEmitter;
  private blooms: Phaser.GameObjects.Image[] = [];
  private falls: Phaser.GameObjects.TileSprite[] = [];
  private fireflies!: Phaser.GameObjects.Particles.ParticleEmitter;
  private orbiters: Phaser.GameObjects.Image[] = [];
  private airborne = false;
  private talkBubble!: Phaser.GameObjects.Image;
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private prev = { jump: false, fire: false, fire2: false, fire3: false, talk: false, carpet: false, cycle: false, morph: false };
  /** Controller: Y or B is casting the spell on it; the chosen spell (X's) comes back when it is let go. */
  private altCast?: { slot: 1 | 2; back: SpellId; done?: boolean };
  private trail: { x: number; y: number; flip: boolean }[] = [];
  private facing = 1;
  private invuln = 0;
  private fireCd = 0;
  private castT = 0;
  private coyote = 0;
  /** The animal whose shape you have taken (none: your own). */
  form?: AnimalKey;
  private formS?: Phaser.GameObjects.Sprite;
  private flaps = 0;
  private digCd = 0;
  /** Soft earth a digging animal can burrow through, by "column,row". */
  private soft = new Map<string, { img: Phaser.GameObjects.Image; i: number }>();
  /** The second jump in the air (the Ancient Acorn) has been used. */
  private jumped2 = false;
  private jumpBuf = 0;
  private busy = false;
  private camX = 0;
  private camY = 0;
  private shake = 0;
  private shakeFelt = 0; // the shake of the frame before: a rise is a new jolt, felt as a vibration
  private lastToast: Record<string, number> = {};
  private freed = 0;
  private carpet!: Phaser.GameObjects.Sprite;
  private clouds: Cloud[] = [];
  private trees: Tree[] = [];
  private bees: Bee[] = [];
  private heats: Heat[] = [];
  /** Where the wind blows hard: from x to x, and from the top of the world down to y. */
  private winds: [number, number, number][] = [];
  private liftAt = -1000;
  /** Changes at every play: who you meet and where the pollution waits. */
  private runSeed = 1;
  private treeTops!: Phaser.Physics.Arcade.StaticGroup;
  private chargeReady = false;
  private armed = false; // the cast button went down on a spell, and has not come up yet
  private hidden: [number, number][] = []; // pages of light waiting for the Lantern
  private lamps: Lamp[] = [];
  private heap = new Set<string>(); // crates piled up where there is too much ("x,y")
  private needs: { x: number; y: number; img: Phaser.GameObjects.Image; filled: boolean }[] = [];
  private formation?: Formation;
  private hintT = 0;

  constructor() {
    super('Level');
  }

  init(data: { level: number; door?: string; flash?: boolean }): void {
    this.flashIn = !!data.flash;
    this.stormT = 4;
    this.def = LEVELS[data.level ?? 0];
    this.zone = !!this.def.doors;
    this.arriveBy = data.door;
    this.doors = [];
    this.keepers = [];
    this.gustFx = undefined;
    this.gustT = 6;
    this.sceneFx = undefined;
    this.flood = undefined;
    this.sceneT = 10;
    this.sweepT = 0;
    this.healed = 0;
    this.restored = [];
    this.enemyI = 0;
    this.poolI = 0;
    this.iceGone = 0;
    this.embers = [];
    this.braziers = [];
    this.thermals = [];
    this.steams = [];
    this.exit = this.exitGlow = undefined;
    // in the one world people look the same every time you come back
    this.runSeed = this.zone ? world().seed : 1 + Math.floor(Math.random() * 1e9);
    this.theme = THEMES[this.def.theme];
    music.play(this.theme.key);
    this.maxHp = heroHearts();
    this.hp = this.maxHp;
    this.energy = 100;
    this.jumped2 = false;
    this.form = undefined;
    this.formS = undefined;
    this.flaps = 0;
    this.soft = new Map();
    this.magicOn = true;
    this.books = 0;
    this.bookTotal = 0;
    this.allies = [];
    this.npcs = [];
    this.gates = [];
    this.pools = [];
    this.triggers = [];
    this.echoes = [];
    this.nearEcho = undefined;
    this.checkpoints = [];
    this.bridgeCells = [];
    this.trail = [];
    this.talkTarget = undefined;
    this.boss = undefined;
    this.bossAwake = false;
    this.bossMet = false;
    this.finished = false;
    this.busy = false;
    this.score = 0;
    this.scoreTotal = 1;
    this.points = 0;
    this.color = 0.02;
    this.secTot = [];
    this.secDone = [];
    this.pct = world().pct?.[this.def.id] ?? 0;
    this.invuln = 0;
    this.exitActive = true;
    this.lastToast = {};
    this.freed = 0;
    this.facing = 1;
    this.clouds = [];
    this.stuck = [];
    this.waiting = [];
    this.sea = undefined;
    this.swimming = this.underwater = this.chilled = false;
    this.climbing = undefined;
    this.vines = [];
    this.floaters = [];
    this.bigTrees = [];
    this.guides = [];
    this.waveList = [];
    this.waveT = 0;
    this.storm = false;
    this.bogs = [];
    this.muds = [];
    this.darks = [];
    this.darkRT = undefined;
    this.glideT = 0;
    this.burnY = 0;
    this.air = AIR;
    this.boostT = 0;
    this.airBubble = undefined;
    this.basin = undefined;
    this.nearBasin = false;
    this.bag = {};
    this.potionT = 0;
    this.trees = [];
    this.bees = [];
    this.heats = [];
    this.winds = [];
    this.liftAt = -1000;
    this.flying = false;
    this.charge = 0;
    this.chargeReady = false;
    this.hidden = [];
    this.lamps = [];
    this.hives = [];
    this.heap = new Set();
    this.needs = [];
    this.formation = undefined;
    this.wheel = undefined;
    this.formWheel = undefined;
    // what you have learned is yours for good, wherever you go
    this.known = ['spark', ...world().spells.filter((s) => s !== 'spark')];
    this.selected = 'spark';
  }

  // ------------------------------------------------------------------ setup
  create(): void {
    // a place of the one world stays as it is: what you healed there must be found healed
    const rows = harden(
      this.zone ? [...this.def.rows] : vary(this.def.rows, rng(this.runSeed), ['jungle', 'coast', 'valley'].includes(this.theme.kind)),
      rng(this.zone ? this.def.id * 7919 + 13 : this.runSeed + 1),
    );
    // the feather of light and the Shadow's whisper take the place of whatever was in their cell
    const put = (at: [number, number] | undefined, ch: string) => {
      if (at) rows[at[1]] = rows[at[1]].slice(0, at[0]) + ch + rows[at[1]].slice(at[0] + 1);
    };
    put(this.def.feather, 'F');
    put(this.def.whisper, 'W');
    this.nRows = rows.length;
    this.worldW = rows[0].length * TILE;
    this.worldH = this.nRows * TILE;
    this.physics.world.setBounds(0, -200, this.worldW, this.worldH + 400);
    // in orbit everything weighs less: you jump higher and fall slowly
    this.physics.world.gravity.y = this.def.space ? GRAVITY * 0.45 : GRAVITY;
    this.physics.world.setBoundsCollision(true, true, false, false);

    const main = this.cameras.main;
    main.setZoom(ZOOM * RES).setBackgroundColor(0x0b0a1a);
    this.bright = this.cameras.add(0, 0, main.width, main.height).setZoom(ZOOM * RES);
    if (this.renderer.type === Phaser.WEBGL) this.cm = main.postFX.addColorMatrix();
    if (this.flashIn) for (const c of [main, this.bright]) c.fadeIn(1400, 255, 255, 240);
    else {
      main.fadeIn(400, 11, 10, 26);
      this.bright.fadeIn(400, 11, 10, 26);
    }

    // parallax backgrounds (world camera: they get desaturated)
    this.sky = this.world(this.add.image(0, 0, `sky_${this.theme.key}`).setOrigin(0).setDepth(-100));
    this.far = this.world(this.add.tileSprite(0, 0, VIEW_W, VIEW_H, `far_${this.theme.key}`).setOrigin(0).setDepth(-90));
    this.mid = this.world(this.add.tileSprite(0, 0, VIEW_W, VIEW_H, `mid_${this.theme.key}`).setOrigin(0).setDepth(-80));
    this.makeAtmosphere();

    if (!this.textures.exists('rovi')) {
      // dry brambles, all thorns
      const g = this.make.graphics({}, false);
      g.lineStyle(2, 0x3a2a2e, 1);
      for (const [x0, x1, h] of [[1, 6, 12], [4, 12, 14], [9, 15, 11], [13, 8, 9], [2, 14, 7]]) g.lineBetween(x0, 16, x1, 16 - h);
      g.fillStyle(0x9a8a9a, 1);
      for (const [x, y] of [[3, 9], [6, 5], [10, 4], [12, 8], [14, 6], [8, 10], [5, 12], [1, 13], [11, 12]]) g.fillRect(x, y, 2, 1).fillRect(x, y - 1, 1, 1);
      g.generateTexture('rovi', 16, 16);
      g.destroy();
    }
    this.buildTilemap(rows);
    this.decorate(rows);
    this.makeEmitters();
    this.makeWeather();
    this.makeGroups();
    this.parseEntities(rows);
    this.hideHeart();
    // Lumi's advice heard on an earlier visit is still there to read again
    for (const tr of this.triggers) if (tr.kind === 'L' && tr.done) this.addEcho(tr.x, tr.y, () => lines(tr.key));
    if (this.def.sea) this.makeSea(this.def.sea);
    if (this.def.space) this.makeVoid(this.def.space);
    this.makeWater();
    this.makeProps();
    this.arrive();
    this.makePlayer();
    this.restored.forEach((k, i) => this.addAlly(k, this.spawn.x - 12 - i * 10, this.spawn.y));
    // the animals that joined you elsewhere come along, where this land is theirs too
    const local = [...(this.def.animals ?? []).map((a) => a.key as string), ...(this.def.company ?? []), ...(this.def.teachers ?? []).map((tc) => tc.animal as string)];
    visitors(this.def.theme, local).forEach((k, i) => this.addAlly(k, this.spawn.x - 22 - (this.restored.length + i) * 10, this.spawn.y, true));
    this.lastAir = { x: this.spawn.x, y: this.spawn.y };
    this.safe = { x: this.spawn.x, y: this.spawn.y };
    // the animals met on the journey come along
    (this.def.company ?? []).forEach((k, i) => this.addAlly(k, this.spawn.x - 12 - i * 10, this.spawn.y));
    this.makeColliders();

    this.keys = this.input.keyboard!.addKeys(
      'LEFT,RIGHT,UP,DOWN,A,D,W,S,SPACE,SHIFT,X,J,V,B,Z,K,E,C,Q,F,ONE,TWO,THREE,FOUR,FIVE,SIX,SEVEN,EIGHT,NINE,ZERO',
    ) as Record<string, Phaser.Input.Keyboard.Key>;
    releaseAll();

    this.scene.launch('UI', { level: this });
    this.ui = this.scene.get('UI') as UIScene;
    this.events.once('shutdown', () => this.scene.stop('UI'));
    const follow = () => this.updateCamera(false);
    this.events.on('postupdate', follow);
    this.events.once('shutdown', () => this.events.off('postupdate', follow));
    this.updateCamera(true);
    const w = world();
    if (this.def.id === 0 && !w.flags.includes('arrived')) {
      // a journey already under way (saved before this scene existed) does not start over
      if (this.flashIn || !w.xp) this.opening();
      else w.flags.push('arrived');
    }
  }

  /** The first time in the first place: Lumi tells you where you are, and lends you the Spark. */
  private opening(): void {
    this.busy = true;
    this.time.delayedCall(this.flashIn ? 1900 : 900, () => {
      this.physics.pause();
      this.ui.dialog(
        lines('l1_arrive'),
        this.portraitOf(),
        () => {
          world().flags.push('arrived');
          persist();
          this.physics.resume();
          this.busy = false;
        },
        (i) => i === 6 && this.firstSpark(),
      );
    });
  }

  /** The first spark in your hand: the grass at your feet turns green, and stays green. */
  private firstSpark(): void {
    const p = this.player;
    const gy = this.groundBelow(p.x, p.y);
    this.sparks.explode(26, p.x + this.facing * 8, p.y - 4);
    this.shock(p.x, gy - 2, 0x9fffb0, 2.6);
    this.time.delayedCall(160, () => this.shock(p.x, gy - 2, 0xfff2a8, 3.6));
    const halo = this.glowy(this.add.image(p.x, gy - 6, 'glow').setBlendMode('ADD').setTint(0x9fffb0).setScale(0.3).setDepth(2));
    this.tweens.add({ targets: halo, scale: 2.2, alpha: 0.35, duration: 900, ease: 'Sine.out' });
    ([[-16, 0], [-6, 1], [9, 0], [20, 1]] as [number, number][]).forEach(([dx, f], k) => {
      const o = this.glowy(this.add.image(p.x + dx, gy + 1, 'flora', f).setOrigin(0.5, 1).setDepth(3).setScale(0).setTint([0x6fd86a, 0x9fffb0][f]));
      this.tweens.add({ targets: o, scale: 1, duration: 700, ease: 'Back.out', delay: 200 + k * 120 });
    });
    for (const dx of [-24, -10, 14, 28]) this.sprout(p.x + dx, p.y);
    sfx.purify();
  }

  /** What the world remembers of this place: `k` is a short key such as "e3" (the fourth monster) or "g0". */
  private has(k: string): boolean {
    return this.zone && world().flags.includes(`${this.def.id}:${k}`);
  }
  private mark(k: string): void {
    if (!this.zone || this.has(k)) return;
    world().flags.push(`${this.def.id}:${k}`);
    persist();
  }

  /** Where you come in: the passage you walked through, or the last lantern you lit here, or the start. */
  private arrive(): void {
    const w = world();
    if (!w.seen.includes(this.def.id)) w.seen.push(this.def.id);
    w.at = this.def.id;
    if (!this.zone) return persist();
    const door = this.doors.find((d) => d.key === this.arriveBy);
    const cp = this.checkpoints.find((c) => c.id === w.cp[this.def.id]);
    if (this.arriveBy === 'E' && this.exit) {
      // back from the next place: you come in by this place's way out
      this.spawn = { x: this.exit.x - 30, y: this.exit.y + 4 };
    } else if (door) {
      door.armed = false;
      this.spawn = { x: door.x, y: door.y };
    } else if (cp) this.spawn = { x: cp.x, y: cp.y };
    for (const c of this.checkpoints) if (c === cp || this.has(`c${c.id}`)) this.light(c, true);
    persist();
  }

  /** Objects on the world camera are desaturated with the world; "bright" ones always keep their color. */
  private world<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.bright.ignore(o);
    return o;
  }
  /** Moves an object from the world camera to the always-colored camera. */
  private toBright(o: Phaser.GameObjects.GameObject): void {
    o.cameraFilter = 0;
    this.cameras.main.ignore(o);
  }
  private glowy<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.cameras.main.ignore(o);
    return o;
  }

  /** Counts something that pollutes at x in its stretch of the place (`w` its weight), or `heal` of it as healed. */
  private sect(x: number, w: number, healed: boolean, heal = 0): void {
    const s = Math.floor(x / (SECT * TILE));
    const before = (this.secDone[s] ?? 0) < (this.secTot[s] ?? 0);
    this.secTot[s] = (this.secTot[s] ?? 0) + w;
    this.secDone[s] = (this.secDone[s] ?? 0) + (healed ? w : heal);
    if (heal && before && this.secDone[s] >= this.secTot[s]) this.stretchHealed();
  }

  /** The last dark thing of a stretch is healed: light runs over the land, petals rise, the storm draws back. */
  private stretchHealed(): void {
    const p = this.player;
    this.time.delayedCall(350, () => {
      for (let k = 0; k < 3; k++) this.time.delayedCall(k * 170, () => this.shock(p.x, p.y, [0xfff2a8, 0x9fffb0, 0x9ff3ff][k], 2.4 + k));
      const wave = this.glowy(this.add.image(p.x, p.y, 'glow').setBlendMode('ADD').setTint(0xfff2c0).setScale(1).setAlpha(0.7).setDepth(26));
      this.tweens.add({ targets: wave, scale: 14, alpha: 0, duration: 1100, ease: 'Cubic.out', onComplete: () => wave.destroy() });
      const petals = this.glowy(
        this.add.particles(0, 0, 'leafp', {
          emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(this.camX - 20, this.camY + VIEW_H * 0.45, VIEW_W + 40, VIEW_H * 0.5), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
          lifespan: { min: 1800, max: 3200 },
          speedY: { min: -70, max: -30 },
          speedX: { min: -50, max: 10 },
          rotate: { start: 0, end: 360 },
          scale: { min: 0.8, max: 1.4 },
          alpha: { start: 1, end: 0 },
          tint: [0xffb3e1, 0xfff2a8, 0x9fffb0, 0x9ff3ff, 0xffffff],
          emitting: false,
        }),
      ).setDepth(26);
      petals.explode(70);
      this.time.delayedCall(3400, () => petals.destroy());
      for (const c of [this.cameras.main, this.bright]) c.flash(500, 255, 246, 214);
      this.ui.toast(`🌿 ${t('stretchHealed')}`, '#9fffb0');
      sfx.gate();
    });
  }
  /** How healed the land is around x, from 0 to 1: its own stretch, blending into the next ones. */
  private healedAt(x: number, all: number): number {
    const of = (s: number) => (this.secTot[s] ? Math.min(1, (this.secDone[s] ?? 0) / this.secTot[s]) : all);
    const f = x / (SECT * TILE) - 0.5;
    const s = Math.floor(f);
    const k = f - s;
    return of(s) * (1 - k) + of(s + 1) * k;
  }

  private buildTilemap(rows: string[]): void {
    let softI = 0;
    const data = rows.map((r, y) =>
      [...r].map((ch, x) => {
        if (ch === '#') {
          if (y === 0 || rows[y - 1][x] !== '#') return 1;
          return (x * 7 + y * 3) % 5 === 0 ? 5 : 2;
        }
        if (ch === 'd') return this.has(`d${softI++}`) ? -1 : 6;
        if (ch === '=') return 3;
        if (ch === 'H') return 9;
        if (ch === 'w') return 10;
        return -1;
      }),
    );
    const map = this.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const ts = map.addTilesetImage('tiles', `tiles_${this.theme.key}`, TILE, TILE, 0, 0)!;
    this.layer = this.world(map.createLayer(0, ts, 0, 0)!);
    this.layer.setCollision([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    this.layer.forEachTile((tile) => {
      if (ONE_WAY.includes(tile.index)) tile.setCollision(false, false, true, false);
    });
    rows.forEach((r, y) => [...r].forEach((ch, x) => ch === 'H' && this.heap.add(`${x},${y}`)));
    // soft earth: crumbly, paler, with little roots; a digging animal goes through it
    if (!this.textures.exists('soft')) {
      const g = this.make.graphics({}, false);
      g.fillStyle(0x7a5a3a, 1).fillRect(0, 0, 16, 16);
      g.fillStyle(0x9a7a52, 1);
      for (const [x, y] of [[2, 3], [9, 2], [13, 7], [5, 9], [10, 12], [1, 13], [7, 6]]) g.fillRect(x, y, 2, 2);
      g.fillStyle(0x4a3424, 1);
      for (const [x, y] of [[5, 2], [12, 4], [3, 7], [8, 10], [14, 13], [6, 14]]) g.fillRect(x, y, 2, 1);
      g.generateTexture('soft', 16, 16);
      g.destroy();
    }
    let n = 0;
    rows.forEach((r, y) =>
      [...r].forEach((ch, x) => {
        if (ch !== 'd') return;
        const i = n++;
        if (this.layer.getTileAt(x, y)) this.soft.set(`${x},${y}`, { img: this.world(this.add.image(x * TILE, y * TILE, 'soft').setOrigin(0).setDepth(1)), i });
      }),
    );
  }

  /** Fog banks, light shafts, the dark foreground and the vignette. */
  private makeAtmosphere(): void {
    const th = this.theme;
    const fogC = mix(th.sky[0], 0xffffff, 0.35);
    this.blooms = [];
    this.falls = [];
    this.rays = [];
    // a living sky: the sun or the moon breathes light, clouds drift at two depths
    const night = th.kind === 'oldtown';
    const [hx, hy] = night ? [100, 50] : th.kind === 'savanna' ? [150, 150] : [120, 70];
    const haloC = night ? 0xc8d0ff : 0xfff2c0;
    this.halo = [2.6, 5].map((sc, i) => {
      const h = this.world(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(haloC).setScale(sc).setAlpha(i ? 0.22 : 0.5).setDepth(-99));
      h.setData('at', [hx, hy]);
      this.tweens.add({ targets: h, scale: sc * 1.18, alpha: i ? 0.1 : 0.32, duration: 2600 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      return h;
    });
    const cloudC = mix(th.sky[0], 0xffffff, night ? 0.25 : 0.8);
    this.skyClouds = [0.5, 0.8].map((al, i) =>
      this.world(this.add.tileSprite(0, 0, VIEW_W, 80, 'clouds').setOrigin(0).setDepth(-98 + i).setAlpha(al).setTint(cloudC).setScale(1, i ? 1 : 0.8)),
    );
    // the storm of the Shadow hangs over a place until it heals: low black clouds, lightning far away, rain on the wind
    this.outdoor = !this.def.space && !this.def.roof && th.kind !== 'cave' && th.kind !== 'space';
    this.stormClouds = [0, 1].map((i) =>
      this.world(this.add.tileSprite(0, 0, VIEW_W, 80, 'clouds').setOrigin(0).setDepth(-96.5 + i * 0.1).setTint(i ? 0x1d1b26 : 0x2c2a36).setScale(1, 1.3 + i * 0.4).setAlpha(0)),
    );
    this.skyFlash = this.world(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xcfdcff).setScale(9, 4.5).setAlpha(0).setDepth(-96.3));
    // the bolt is light itself: it is not greyed with the rest of the place
    this.skyBolt = this.glowy(this.add.graphics().setDepth(-96.2));
    if (this.outdoor && !['desert', 'savanna', 'arctic', 'coast', 'sea', 'reef'].includes(th.kind))
      this.stormRain = this.world(
        this.add.particles(0, 0, 'streak', {
          emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-20, -12, VIEW_W + 150, 10), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
          lifespan: 900,
          speedY: { min: 300, max: 380 },
          speedX: { min: -150, max: -110 },
          rotate: 20,
          scaleY: 1.6,
          alpha: 0.4,
          tint: 0xaab8d8,
          frequency: 30,
        }),
      ).setDepth(21);
    this.fogBack = this.world(this.add.tileSprite(0, 0, VIEW_W, 40, 'fog').setOrigin(0).setDepth(-75).setAlpha(0.4).setTint(fogC));
    this.fogFront = this.world(this.add.tileSprite(0, 0, VIEW_W, 40, 'fog').setOrigin(0).setDepth(22).setAlpha(0.14).setTint(fogC));
    // light falls through the canopy, the clouds or the smoke
    const n = th.kind === 'oldtown' ? 2 : 3;
    for (let i = 0; i < n; i++) {
      const ray = this.world(this.add.image(0, 0, 'ray').setOrigin(0).setDepth(-70).setBlendMode('ADD'));
      ray.setTint(mix(th.sky[0], 0xfff2c0, 0.5)).setAlpha(0.35);
      ray.setData('px', 60 + i * 170 + (i % 2) * 30);
      ray.setData('ph', i * 1.7);
      this.rays.push(ray);
    }
    this.near = this.world(this.add.tileSprite(0, 0, VIEW_W, VIEW_H, `near_${th.key}`).setOrigin(0).setDepth(45));
    this.vignette = this.glowy(this.add.image(0, 0, 'vignette').setOrigin(0).setDepth(60));
  }

  /** Small plants on the ground, roots and moss under ledges, and flora that glows as the world heals. */
  private decorate(rows: string[]): void {
    const solid = (x: number, y: number) => y >= 0 && y < rows.length && '#H'.includes(rows[y]?.[x] ?? ' ');
    const free = (x: number, y: number) => y >= 0 && ' PLCMEN*mki'.includes(rows[y]?.[x] ?? '#');
    const natural = this.theme.kind !== 'coast' && this.theme.kind !== 'oldtown';
    const glowC = [0x9ff3ff, 0xb48cff, 0x9fffb0, 0xffb3e1, 0xfff2a8];
    const key = `decor_${this.theme.key}`;
    // the ground gets darker with depth, and crystals glow in the deep rock
    const depthOf = (x: number, y: number) => {
      let d = 0;
      while (d < 7 && solid(x, y - d - 1)) d++;
      return d;
    };
    this.layer.forEachTile((tile) => {
      if (![1, 2, 5].includes(tile.index)) return;
      const d = depthOf(tile.x, tile.y);
      if (d >= 2) tile.tint = mix(0xffffff, 0x4a4470, Math.min(1, (d - 1) / 6));
    });
    // pits fade into darkness instead of showing the scenery behind: a hole reads as a hole.
    // The dark goes on under the level, where the view sinks a little on a touch screen (see updateCamera).
    const abyss = this.add.graphics().setDepth(1);
    abyss.fillGradientStyle(0x0a0814, 0x0a0814, 0x0a0814, 0x0a0814, 0, 0, 0.95, 0.95).fillRect(0, this.worldH - 64, this.worldW, 64);
    abyss.fillStyle(0x0a0814, 0.95).fillRect(0, this.worldH, this.worldW, UNDER);
    this.world(abyss);
    let seed = this.def.id * 7919 + 17;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < rows.length; y++)
      for (let x = 0; x < rows[y].length; x++) {
        if (!solid(x, y)) continue;
        const cx = x * TILE + TILE / 2;
        if (rows[y][x] === '#' && depthOf(x, y) >= 2 && rnd() < 0.05) {
          this.addBloom(cx + (rnd() - 0.5) * 6, y * TILE + 8, 3, glowC[Math.floor(rnd() * glowC.length)], 0.5);
          continue;
        }
        if (free(x, y - 1)) {
          const k = rnd();
          if (k < 0.42) {
            const f = [0, 0, 1, 2, 3][Math.floor(rnd() * 5)];
            // grass grows in front of the feet; stones and ferns stay behind
            const img = this.world(this.add.image(cx + (rnd() - 0.5) * 6, y * TILE + 1, key, f).setOrigin(0.5, 1));
            img.setDepth(f <= 1 ? 8 : 2).setFlipX(rnd() < 0.5);
          } else if (k < (natural ? 0.52 : 0.47)) {
            this.addBloom(cx, y * TILE + 1, rnd() < 0.6 ? 0 : 1, glowC[Math.floor(rnd() * glowC.length)], 1);
          }
        }
        if (y + 1 < rows.length && rows[y + 1][x] === ' ' && y > 0) {
          const k = rnd();
          if (k < 0.35) this.world(this.add.image(cx, (y + 1) * TILE - 1, key, rnd() < 0.5 ? 4 : 5).setOrigin(0.5, 0).setDepth(2));
          else if (k < 0.42) this.addBloom(cx, (y + 1) * TILE - 1, 2, glowC[Math.floor(rnd() * glowC.length)], 0);
        }
      }
    for (const [a, b, top, bottom] of this.def.caves ?? []) {
      const x = a * TILE;
      const y = (top + this.nRows - ROWS) * TILE;
      const w = (b - a + 1) * TILE;
      const h = (bottom - top + 1) * TILE;
      this.world(this.add.tileSprite(x, y, w, h, `cavewall_${this.theme.key}`).setOrigin(0).setDepth(-6));
      // the mouths of the cave fade into the open air
      for (const side of [0, 1]) {
        const edge = this.world(this.add.tileSprite(side ? x + w : x - TILE, y, TILE, h, `cavewall_${this.theme.key}`).setOrigin(0).setDepth(-6));
        edge.setAlpha(0.45);
      }
    }
    // waterfalls: they pour from a ledge, with a mist where they land
    const sky = this.nRows - ROWS; // rows in the data count from the top of the usual strip
    for (const [col, top, bottom] of this.def.falls ?? []) {
      const y0 = (top + sky) * TILE;
      const h = (bottom - top + 1) * TILE;
      const fall = this.world(this.add.tileSprite(col * TILE, y0, 24, h, 'falls').setOrigin(0).setDepth(-5).setAlpha(0.9));
      this.falls.push(fall);
      const mist = this.world(
        this.add.particles(col * TILE + 12, y0 + h - 2, 'dot', {
          speedX: { min: -30, max: 30 },
          speedY: { min: -40, max: -10 },
          lifespan: 700,
          scale: { start: 1.5, end: 0 },
          alpha: { start: 0.7, end: 0 },
          tint: [0xffffff, 0xbfe6ff],
          frequency: 50,
        }),
      ).setDepth(-4);
      mist.setData('fall', fall);
    }
  }

  /** A glowing plant: dim while the world is grey, bright and pulsing as the color comes back. */
  private addBloom(x: number, y: number, frame: number, tint: number, originY: number): void {
    const glow = this.glowy(this.add.image(x, y + (originY === 1 ? -5 : originY ? 0 : 7), 'glow').setScale(0.45).setBlendMode('ADD').setTint(tint).setDepth(2));
    const img = this.glowy(this.add.image(x, y, 'flora', frame).setOrigin(0.5, originY).setTint(tint).setDepth(3));
    img.setData('glow', glow);
    img.setData('ph', Math.random() * 6);
    this.blooms.push(img);
  }

  /** Weather of each habitat: leaves, petals, spray, dust or sand. */
  private makeWeather(): void {
    const k = this.theme.kind;
    const zone = (y0: number, h: number) =>
      ({ type: 'random', source: new Phaser.Geom.Rectangle(-20, y0, VIEW_W + 40, h), quantity: 1 }) as Phaser.Types.GameObjects.Particles.EmitZoneData;
    let cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;
    let tex = 'leafp';
    if (k === 'jungle' || k === 'valley') {
      cfg = {
        emitZone: zone(-10, 10),
        lifespan: 7000,
        speedY: { min: 14, max: 28 },
        speedX: { min: -14, max: 10 },
        rotate: { start: 0, end: 360 },
        scale: { min: 0.8, max: 1.3 },
        tint: k === 'jungle' ? [0x5aa04a, 0x8ac04a, 0xc0a040] : [0xffb3e1, 0xffffff, 0xffd0e8],
        frequency: 260,
      };
    } else if (k === 'coast') {
      tex = 'streak';
      cfg = { emitZone: zone(-10, 10), lifespan: 1600, speedY: { min: 170, max: 220 }, speedX: -40, rotate: 12, alpha: 0.35, tint: 0xc8dcff, frequency: 40 };
    } else if (k === 'oldtown') {
      cfg = { emitZone: zone(-10, 10), lifespan: 8000, speedY: { min: 10, max: 20 }, speedX: { min: -8, max: 8 }, rotate: { start: 0, end: 200 }, tint: [0xd8c8a0, 0xffffff], alpha: 0.7, frequency: 500 };
    } else {
      tex = 'dot';
      cfg = { emitZone: zone(0, VIEW_H), lifespan: 2600, speedX: { min: -160, max: -90 }, speedY: { min: -6, max: 10 }, alpha: { start: 0.6, end: 0 }, tint: k === 'desert' ? 0xf0d090 : 0xe0b070, frequency: 70 };
    }
    this.weather = this.world(this.add.particles(0, 0, tex, cfg)).setDepth(21);
  }

  private makeEmitters(): void {
    // ash falling in the polluted world
    this.ash = this.world(
      this.add.particles(0, 0, 'dot', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, -10, VIEW_W, 10), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
        lifespan: 6000,
        speedY: { min: 10, max: 26 },
        speedX: { min: -8, max: 4 },
        alpha: { start: 0.7, end: 0 },
        tint: this.theme.kind === 'desert' || this.theme.kind === 'savanna' ? 0x6a5040 : 0x2a2433,
        frequency: 110,
      }),
    ).setDepth(-50);
    this.sparks = this.glowy(
      this.add.particles(0, 0, 'spark', {
        speed: { min: 30, max: 130 },
        lifespan: { min: 300, max: 700 },
        scale: { start: 1, end: 0 },
        tint: [0x9ff3ff, 0xd8b4ff, 0xfff2a8, 0xffffff],
        blendMode: 'ADD',
        emitting: false,
      }),
    ).setDepth(30);
    // bubbles rising in the sea: from the hero's mouth, from the bottom, behind the Current
    this.bubbles = this.glowy(
      this.add.particles(0, 0, 'dot', {
        speedY: { min: -40, max: -18 },
        speedX: { min: -6, max: 6 },
        lifespan: { min: 600, max: 1300 },
        scale: { start: 0.8, end: 1.6 },
        alpha: { start: 0.7, end: 0 },
        tint: [0xbff0ff, 0xffffff],
        emitting: false,
      }),
    ).setDepth(28);
    this.trailFx = this.glowy(
      this.add.particles(0, 0, 'dot', {
        speed: { min: 2, max: 12 },
        lifespan: 320,
        scale: { start: 1, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0x9ff3ff, 0xb48cff],
        blendMode: 'ADD',
        emitting: false,
      }),
    ).setDepth(29);
    this.lumiTrail = this.glowy(
      this.add.particles(0, 0, 'dot', {
        speed: { min: 2, max: 10 },
        gravityY: 30,
        lifespan: { min: 350, max: 650 },
        scale: { start: 1, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xe8ff6a, 0xfff2a8, 0xffffff],
        blendMode: 'ADD',
        emitting: false,
      }),
    ).setDepth(9.5);
    // specks of living light drifting up through the air: more of them as the color comes back
    this.motes = this.glowy(
      this.add.particles(0, 0, 'dot', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, 0, VIEW_W, VIEW_H + 20), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
        lifespan: { min: 2500, max: 4500 },
        speedY: { min: -22, max: -8 },
        speedX: { min: -6, max: 6 },
        scale: { start: 0.5, end: 1.2 },
        alpha: { values: [0, 0.8, 0.6, 0] },
        tint: [0x9ff3ff, 0xd8b4ff, 0xfff2a8, 0x9fffb0, 0xffb3e1],
        blendMode: 'ADD',
        frequency: 400,
      }),
    ).setDepth(25);
    // fireflies rising from every healed spot
    this.fireflies = this.glowy(
      this.add.particles(0, 0, 'spark', {
        speedY: { min: -60, max: -20 },
        speedX: { min: -30, max: 30 },
        lifespan: { min: 1200, max: 2200 },
        scale: { start: 0.9, end: 0 },
        alpha: { values: [1, 0.4, 1, 0] },
        tint: [0xfff2a8, 0x9fffb0, 0xffd23f],
        blendMode: 'ADD',
        emitting: false,
      }),
    ).setDepth(26);
    // the dark breath of everything polluted: monsters, oil, barriers
    this.gloom = this.world(
      this.add.particles(0, 0, 'dot', {
        speedY: { min: -34, max: -12 },
        speedX: { min: -8, max: 8 },
        lifespan: { min: 600, max: 1200 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 0.75, end: 0 },
        tint: [0x120c1c, 0x2a1c3a, 0x3a2a4a],
        emitting: false,
      }),
    ).setDepth(6);
    this.puff = this.world(
      this.add.particles(0, 0, 'dot', {
        speed: { min: 10, max: 50 },
        lifespan: 450,
        scale: { start: 1.5, end: 0 },
        tint: [0x3a3444, 0x6a6474],
        emitting: false,
      }),
    ).setDepth(28);
  }

  private makeGroups(): void {
    this.enemies = this.physics.add.group();
    this.bolts = this.physics.add.group({ allowGravity: false });
    this.enemyShots = this.physics.add.group();
    this.pickups = this.physics.add.group({ allowGravity: false, immovable: true });
    this.gateGroup = this.physics.add.staticGroup();
    this.treeTops = this.physics.add.staticGroup();
    this.debris = this.physics.add.staticGroup();
    this.cracks = this.physics.add.staticGroup();
    this.ices = this.physics.add.staticGroup();
    this.steamGroup = this.physics.add.group({ allowGravity: false, immovable: true });
  }

  private parseEntities(rows: string[]): void {
    let npcI = 0;
    let gateI = 0;
    let lumiI = 0;
    let ideaI = 0;
    let teachI = 0;
    let animalI = 0;
    let ingI = 0;
    let guideI = 0;
    let itemI = 0;
    this.ideas = [];
    this.parsing = true;
    const w = rows[0].length;
    // lanterns only where the way back would be long: far apart, farther when it is harder, none at the hardest
    const cpGap = [45, 90, Infinity][difficulty()];
    let cpCol = 0;
    let cpId = 0;
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < this.nRows; y++) {
        const ch = rows[y][x];
        const cx = x * TILE + TILE / 2;
        const gy = (y + 1) * TILE; // ground under this cell
        switch (ch) {
          case 'P':
            this.spawn = { x: cx, y: gy - 16 };
            break;
          case 'm':
            this.addEnemy('melmoso', cx, gy - 9);
            break;
          case 'J':
            this.addEnemy('melmone', cx, gy - 9);
            break;
          case 'K':
            this.addEnemy('fumone', cx, y * TILE + 8);
            break;
          case 'y':
            this.addEnemy('goccia', cx, y * TILE + 4);
            break;
          case 'X':
            this.addEnemy('rovi', cx, gy - 8);
            break;
          case 'f':
            this.addEnemy('fumarola', cx, y * TILE + 8);
            break;
          case 't':
            this.addEnemy('tarma', cx, y * TILE + 8);
            break;
          case 'o':
            this.addEnemy('ombra', cx, gy - 16);
            break;
          case 'B':
            this.addEnemy('boss', cx, gy - 30);
            break;
          case 'c':
            this.addEnemy('cannon', cx, gy - 9);
            break;
          case 'h':
            this.hidden.push([x, y]);
            break;
          case '+':
            this.needs.push({ x, y, filled: false, img: this.glowy(this.add.image(cx, y * TILE + 8, 'need').setDepth(2).setAlpha(0.8)) });
            break;
          case 'N':
            this.addNpc(this.def.npcs[npcI], cx, gy, npcI++);
            break;
          case 'G':
            this.addGate(this.def.gates[gateI], cx, gy, gateI++);
            break;
          case 'i': {
            const def = this.def.ideas![ideaI++];
            const img = this.world(this.add.sprite(cx, gy, 'idea', 0).setOrigin(0.5, 1).setScale(1.5).setDepth(3));
            const label = this.glowy(
              this.add
                .text(cx, gy - 66, '', { fontFamily: '"VT323", monospace', fontSize: '14px', color: '#fff2a8', stroke: '#140c24', strokeThickness: 3, resolution: 3 })
                .setOrigin(0.5)
                .setDepth(20),
            );
            this.ideas.push({ def, x: cx, gy, img, label, on: false });
            break;
          }
          case '_':
            this.bridgeCells.push([x, y]);
            break;
          case '~':
            if (x === 0 || rows[y][x - 1] !== '~') {
              let x1 = x;
              while (x1 + 1 < w && rows[y][x1 + 1] === '~') x1++;
              this.addPool(x * TILE, (x1 + 1) * TILE, gy);
            }
            break;
          case '*':
            this.addPickup('orb', cx, y * TILE + 8);
            break;
          case 'k':
            this.addPickup('book', cx, y * TILE + 8);
            break;
          case 's':
            this.addEnemy('sacchetto', cx, y * TILE + 8);
            break;
          case 'R':
            this.addEnemy('ruspa', cx, gy - 24);
            break;
          case 'U':
            this.addEnemy('granruspa', cx, gy - 36);
            break;
          case 'p':
            this.addEnemy('pompa', cx, gy - 14);
            break;
          case 'q':
            this.addEnemy('caldana', cx, y * TILE + 8);
            break;
          case 'v':
            this.addEnemy('vortice', cx, y * TILE + 8);
            break;
          case 'O':
            this.addEnemy('occhio', cx, y * TILE + 8);
            break;
          case 'r':
            this.addEnemy('rottame', cx, y * TILE + 8);
            break;
          case 'Z':
            this.addEnemy('nuberottami', cx, y * TILE + 8);
            break;
          case 'n':
            this.addEnemy('nebbia', cx, y * TILE + 8);
            break;
          case 'Y': {
            // a giant of the rainforest: you can stand on its crown
            const img = this.world(this.add.image(cx, gy + 1, 'bigtree').setOrigin(0.5, 1).setDepth(2));
            const zone = this.add.zone(cx, gy - img.height + 10, 40, 6);
            this.physics.add.existing(zone, true);
            this.treeTops.add(zone);
            this.bigTrees.push({ img, zone, x: cx, gy, down: false });
            break;
          }
          case 'u':
            if (x === 0 || rows[y][x - 1] !== 'u') {
              let x1 = x;
              while (x1 + 1 < w && rows[y][x1 + 1] === 'u') x1++;
              this.addMud(x * TILE, (x1 + 1) * TILE, y * TILE);
            }
            break;
          case 'x': {
            const c = this.cracks.create(cx, y * TILE + 8, 'iceblock', 0) as Phaser.Physics.Arcade.Sprite;
            this.world(c.setDepth(3));
            break;
          }
          case 'V':
            this.addGuide(this.def.guides![guideI++], cx, gy);
            break;
          case 'D': {
            const d = this.debris.create(cx, y * TILE + 8, 'debris') as Phaser.Physics.Arcade.Image;
            this.world(d.setDepth(3));
            break;
          }
          case 'T':
            this.addTeacher(this.def.teachers![teachI], cx, gy, teachI++);
            break;
          case 'A':
            this.addStuck(this.def.animals![animalI], cx, gy, animalI++);
            break;
          case 'I':
            this.addIngredient(this.def.ingredients![ingI++], cx, y * TILE + 8);
            break;
          case 'Q': {
            this.basin = { x: cx, y: gy };
            this.glowy(this.add.image(cx, gy - 8, 'glow').setScale(1.1, 0.6).setBlendMode('ADD').setTint(0x9fe0ff).setAlpha(0.5).setDepth(2));
            this.glowy(this.add.image(cx, gy, 'basin').setOrigin(0.5, 1).setDepth(3));
            break;
          }
          case 'F':
          case 'W':
            this.addWord(ch === 'F', cx, y * TILE + 8);
            break;
          case 'C': {
            const id = cpId++;
            // the one before a great one always stays, short of the hardest
            const g = this.def.great;
            const greats = !!g && cpGap < Infinity && x < g.x && g.x - x <= 8 && x - cpCol > 8;
            // and no other stands in the stretch just before it
            const shadowed = !!g && !greats && x < g.x && g.x - x < 50;
            if (!greats && (shadowed || (x !== cpCol && x - cpCol < cpGap))) break;
            cpCol = x;
            const img = this.world(this.add.sprite(cx, gy - 11, 'lantern', 0).setDepth(3));
            this.checkpoints.push({ id, img, x: cx, y: gy - 16, lit: false });
            break;
          }
          case 'L':
            this.triggers.push({ x: cx, y: gy - 16, i: lumiI, kind: 'L', key: this.def.lumi[lumiI], done: this.has(`L${lumiI}`) });
            lumiI++;
            break;
          case 'M':
            this.triggers.push({ x: cx, y: gy - 16, i: 0, kind: 'M', key: this.def.fade ?? '', done: false });
            break;
          case 'j':
            this.addItem(this.def.items![itemI++], cx, y * TILE + 8);
            break;
          case 'a': {
            // a hive: where the bees live, the Swarm can be called
            this.hives.push({ x: cx, y: gy - 8 });
            this.world(this.add.image(cx, gy - 8, 'hive').setDepth(3));
            for (let n = 0; n < 3; n++) {
              const bee = this.glowy(this.add.sprite(cx, gy - 14, 'bee').play('bee-fly').setDepth(4).setScale(0.8));
              this.tweens.add({ targets: bee, x: cx + (n - 1) * 14, y: gy - 22 - n * 5, duration: 900 + n * 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
            }
            break;
          }
          case 'b': {
            const i = this.braziers.length;
            const img = this.world(this.add.sprite(cx, gy, 'brazier', 0).setOrigin(0.5, 1).setDepth(3));
            const br: Brazier = { img, x: cx, y: gy - 12, i, lit: false };
            this.braziers.push(br);
            if (this.has(`b${i}`)) this.lightBrazier(br, true);
            break;
          }
          case 'z': {
            const i = this.ices.getLength() + this.iceGone;
            if (this.has(`z${i}`)) {
              this.iceGone++;
              break;
            }
            const c = this.ices.create(cx, y * TILE + 8, 'iceblock', 0) as Phaser.Physics.Arcade.Sprite;
            this.glowy(c.setDepth(3).setTint(0xbfe8ff).setData('i', i));
            break;
          }
          case '1':
          case '2':
          case '3':
          case '4':
          case '5':
          case '6':
          case '7':
          case '8':
          case '9':
            this.addDoor(ch, cx, gy);
            break;
          case 'E':
            this.exitGlow = this.glowy(this.add.image(cx, gy - 28, 'glow').setScale(1.6).setBlendMode('ADD').setTint(0xfff2a8).setDepth(2));
            this.exit = this.glowy(this.add.sprite(cx, gy - 20, 'exit').play('exit-loop').setDepth(3));
            this.tweens.add({ targets: this.exitGlow, alpha: 0.5, duration: 900, yoyo: true, repeat: -1 });
            break;
        }
      }
    }
    // the great one of the place, where the map names none: it takes the last number, so the others keep theirs
    const gr = this.def.great;
    if (gr) {
      const gx = gr.x * TILE + 8;
      // one that lives in the sea floats just under the surface, where a swimmer's light can reach it
      let line = gr.wet && this.def.sea ? (this.def.sea[2] + rows.length - ROWS) * TILE + 112 : (gr.y + 1) * TILE;
      if (GREATS[gr.kind as EnemyKind]?.move === 'hang') {
        let ty = gr.y;
        while (ty >= 0 && rows[ty][gr.x] !== '#') ty--;
        line = (ty + 1) * TILE;
      }
      this.addEnemy(gr.kind as EnemyKind, gx, line);
    }
    this.parsing = false;
    for (const [a, b] of this.def.heat ?? []) this.addHeat(a, b, rows);
    for (const [a, b, low] of this.def.wind ?? []) {
      const bottom = low === undefined ? this.worldH : (low + this.nRows - ROWS + 1) * TILE;
      // dust blowing hard: drawn as fast streaks across the zone
      const streaks = this.glowy(
        this.add.particles(0, 0, 'drop', {
          x: { min: a * TILE, max: (b + 1) * TILE },
          y: { min: 0, max: low === undefined ? this.worldH - 6 * TILE : bottom },
          speedX: { min: -320, max: -220 },
          speedY: 30,
          rotate: 75,
          scaleY: 3,
          lifespan: 500,
          frequency: 30,
          alpha: { start: 0.6, end: 0 },
          tint: 0xe8d8b0,
        }),
      ).setDepth(12);
      void streaks;
      this.winds.push([a * TILE, (b + 1) * TILE, bottom]);
    }
    for (const n of this.needs) this.tweens.add({ targets: n.img, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    if (this.boss) {
      this.exitActive = false;
      this.exit?.setVisible(false);
      this.exitGlow?.setVisible(false);
    }
    // what brings the color back
    this.scoreTotal = Math.max(
      1,
      this.enemies.getChildren().reduce((s, e) => s + ((e as Enemy).boss ? 6 : BIG.includes((e as Enemy).kind) ? 3 : (e as Enemy).kind === 'ombra' || (e as Enemy).kind === 'cannon' ? 2 : 1), 0) +
        this.stuck.length * 2 +
        this.wireGroups().length * 2 +
        (this.needs.length ? 4 : 0) +
        this.pools.length * 2 +
        this.npcs.length * 2 +
        this.gates.length * 3 +
        this.ideas.length * 2 +
        this.heats.length * 2,
    );
    this.scoreTotal += this.healed;
    this.score = this.healed;
  }

  private addEnemy(kind: EnemyKind, x: number, y: number): void {
    // one purified on an earlier visit stays what it became
    const i = this.parsing ? this.enemyI++ : -1;
    const weight = BOSSES.includes(kind) ? 6 : BIG.includes(kind) ? 3 : 1;
    if (i >= 0) this.sect(x, weight, this.has(`e${i}`));
    if (i >= 0 && this.has(`e${i}`)) {
      this.healed += weight;
      return;
    }
    const e = new Enemy(this, x, y, kind);
    e.setData('i', i);
    this.add.existing(e);
    this.enemies.add(e);
    this.world(e);
    e.setDepth(5);
    // a smouldering glow, visible even in the grey world
    const emberC =
      ({ ombra: 0x8a5ad0, pompa: 0x8a5ad0, cannon: 0xff4a3a, tarma: 0x8a94c0, sacchetto: 0x8a94c0, rottame: 0x8a94c0, nuberottami: 0x8a94c0, caldana: 0xff8a3a, vortice: 0x8a7a6a, nebbia: 0x9a9ab0, occhio: 0x6a7aa0 } as Partial<Record<EnemyKind, number>>)[kind] ?? 0xff6a2a;
    const ember = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(emberC).setScale(e.boss ? 2.2 : 0.7).setAlpha(0.3).setDepth(4));
    this.tweens.add({ targets: ember, alpha: 0.12, duration: 500 + Math.random() * 400, yoyo: true, repeat: -1 });
    e.once('destroy', () => ember.destroy());
    e.setData('ember', ember);
    const b = e.body as Phaser.Physics.Arcade.Body;
    if (kind === 'melmoso') {
      b.setSize(16, 12).setOffset(3, 6);
      e.play('melmoso-loop');
    } else if (kind === 'melmone') {
      // a great blob of oil, as tall as you
      e.setScale(2.4).setY(y - 12);
      b.setSize(16, 12).setOffset(3, 6);
      e.play('melmoso-loop');
      ember.setScale(1.6);
    } else if (kind === 'fumone') {
      e.setScale(2.2);
      b.setAllowGravity(false).setSize(14, 14).setOffset(4, 3);
      e.play('fumarola-loop');
      ember.setScale(1.5);
    } else if (kind === 'goccia') {
      // oil seeping from the rock above: it drips, and the drops burn
      e.setTint(0x6a3a8a).setScale(1.3);
      b.setAllowGravity(false).setImmovable(true).setSize(10, 8);
      e.timer = 0.5 + Math.random() * 2;
    } else if (kind === 'rovi') {
      b.setAllowGravity(false).setImmovable(true).setSize(14, 10).setOffset(1, 6);
    } else if (kind === 'fumarola') {
      b.setAllowGravity(false).setSize(14, 14).setOffset(4, 3);
      e.play('fumarola-loop');
    } else if (kind === 'tarma') {
      b.setAllowGravity(false).setSize(12, 10).setOffset(4, 2);
      e.play('tarma-loop');
    } else if (kind === 'ombra') {
      b.setSize(10, 22).setOffset(7, 10);
      e.play('ombra-run');
    } else if (kind === 'cannon') {
      b.setAllowGravity(false).setImmovable(true).setSize(22, 16).setOffset(1, 2);
    } else if (kind === 'sacchetto') {
      b.setAllowGravity(false).setSize(12, 12).setOffset(2, 2);
      e.play('sacchetto-loop');
    } else if (kind === 'ruspa') {
      b.setSize(52, 32).setOffset(6, 16);
      e.play('ruspa-loop');
    } else if (kind === 'granruspa') {
      b.setSize(81, 51).setOffset(8, 21);
      e.play('granruspa-loop');
    } else if (kind === 'pompa') {
      b.setImmovable(true).setSize(16, 22).setOffset(4, 6);
      e.play('pompa-loop');
    } else if (kind === 'caldana' || kind === 'vortice' || kind === 'rottame' || kind === 'nebbia') {
      b.setAllowGravity(false).setSize(e.width * 0.7, e.height * 0.7).setOffset(e.width * 0.15, e.height * 0.15);
      e.play(`${kind}-loop`);
    } else if (kind === 'occhio' || kind === 'nuberottami') {
      b.setAllowGravity(false).setImmovable(true).setSize(e.width * 0.7, e.height * 0.6).setOffset(e.width * 0.15, e.height * 0.2);
      if (kind === 'nuberottami') e.play('nuberottami-loop');
      e.setData('y0', y);
    } else if (GREATS[kind]) {
      // `y` is its ground line (the rock above it, for one that hangs)
      const g = GREATS[kind]!;
      e.setScale(g.scale ?? 1);
      b.setAllowGravity(false).setImmovable(true).setSize(e.width * 0.62, e.height * 0.62).setOffset(e.width * 0.19, e.height * 0.22);
      e.setY(g.move === 'hang' ? y + e.displayHeight / 2 - 2 : y - e.displayHeight / 2 - g.alt);
      e.homeY = e.y;
      e.setData({ x0: x, floor: y, sx: e.scaleX, step: 0 });
      e.timer = 1.4;
      ember.setScale(3);
    } else {
      b.setSize(34, 44).setOffset(9, 16);
      e.play('boss-loop');
    }
    if (e.boss) {
      this.boss = e;
      this.bossName = t(`boss_${kind}`);
    }
  }

  private addNpc(def: NpcDef, x: number, gy: number, i: number): void {
    // a different person at every play, dressed for the place; what the dialogue talks about stays
    const r = rng(def.seed * 7919 + this.runSeed);
    const key = `npc_${def.seed}`;
    const look = { ...randomLook(r), ...def.look };
    const wear = WEAR[this.theme.kind];
    const [shirt, pants] = wear[Math.floor(r() * wear.length)];
    // hair and name agree with how the dialogue speaks of the person
    const hair = HAIR[def.gender].filter((h) => !def.old || OLD_HAIR.includes(h));
    look.hairStyle = hair[Math.floor(r() * hair.length)];
    if (def.old) look.hairColor = 5;
    if (look.accessory === FLOWER && def.gender !== 'f') look.accessory = 0;
    if (def.gender === 'f' && look.accessory === CAP) look.accessory = 0; // a cap hides the hair that tells her apart
    if (def.gender === 'f' && look.hairStyle === AFRO) look.accessory = FLOWER; // short round hair alone reads as a man at this size
    if (def.old && look.accessory > 1) look.accessory = 0; // glasses or nothing
    buildCharacterSheet(this, key, look, { ...npcPalette(look), shirt, pants });
    if (this.has(`n${i}`)) {
      this.restored.push(key);
      this.healed += 2;
      return;
    }
    const s = this.world(this.add.sprite(x, gy - 16, key).play(`${key}-idle`).setDepth(4));
    const bubble = this.world(this.add.image(x, gy - 40, 'bubbleDots').setDepth(4));
    this.tweens.add({ targets: bubble, y: gy - 43, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const spare = NAMES[def.gender].filter((nm) => !this.npcs.some((o) => o.name === nm));
    this.npcs.push({ s, bubble, def, key, i, done: false, name: spare[Math.floor(r() * spare.length)] });
  }

  private addGate(def: GateDef, x: number, gy: number, i: number): void {
    if (this.has(`g${i}`)) {
      this.healed += 3;
      return;
    }
    let img: Gate['img'];
    if (def.kind === 'bridge') {
      img = this.world(this.add.image(x, gy - 32, 'gate_bridge').setDepth(3));
    } else {
      img = this.world(this.gateGroup.create(x, gy - 32, `gate_${def.kind}`) as Phaser.Physics.Arcade.Image);
      img.setDepth(3);
      (img.body as Phaser.Physics.Arcade.StaticBody).setSize(28, 64);
    }
    // the barrier goes up to the sky: only people together can open it, not a flying carpet
    let sky: Phaser.GameObjects.Zone | undefined;
    if (def.kind !== 'bridge') {
      // in a place with more than one floor the barrier stops at the rock above it
      let h = 800;
      if (this.zone) {
        const tx = Math.floor(x / TILE);
        for (let ty = Math.floor(gy / TILE) - 5, n = 0; ty >= 0 && n < 50; ty--, n++)
          if (this.layer.getTileAt(tx, ty)?.collides) {
            h = gy - 64 - (ty + 1) * TILE;
            break;
          }
      }
      sky = this.add.zone(x, gy - 64 - h / 2, 28, Math.max(1, h));
      this.physics.add.existing(sky, true);
      this.gateGroup.add(sky);
    }
    const label = this.glowy(
      this.add
        .text(x, gy - 76, '', { fontFamily: '"VT323", monospace', fontSize: '14px', color: '#fff2a8', stroke: '#140c24', strokeThickness: 3, resolution: 3 })
        .setOrigin(0.5)
        .setDepth(20),
    );
    this.gates.push({ img, label, def, x, y: gy, i, sky, open: false, warnAt: 0 });
  }

  private addPool(x0: number, x1: number, gy: number): void {
    const i = this.poolI++;
    this.sect(x0, 2, this.has(`p${i}`));
    if (this.has(`p${i}`)) {
      // washed on an earlier visit: clean water
      this.glowy(this.add.tileSprite(x0, gy - 5, x1 - x0, 8, 'water').setOrigin(0).setDepth(2));
      this.healed += 2;
      return;
    }
    const img = this.world(this.add.tileSprite(x0, gy - 5, x1 - x0, 8, 'oilpool').setOrigin(0).setDepth(2));
    // it looks as dangerous as it is: a sick glow that pulses, toxic bubbles rising and bursting
    const w = x1 - x0;
    const glow = this.glowy(this.add.image(x0 + w / 2, gy - 4, 'glow').setBlendMode('ADD').setTint(0xb04aff).setScale(w / 30, 0.7).setAlpha(0.55).setDepth(3));
    this.tweens.add({ targets: glow, alpha: 0.2, scaleY: 0.45, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const bubbles = this.glowy(
      this.add.particles(x0, gy - 3, 'dot', {
        x: { min: 2, max: w - 2 },
        speedY: { min: -26, max: -10 },
        speedX: { min: -5, max: 5 },
        lifespan: { min: 500, max: 1100 },
        scale: { start: 0.6, end: 2.2 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xb04aff, 0x8ff0e0, 0xd98cff],
        frequency: Math.max(60, 2600 / w),
      }),
    ).setDepth(3);
    this.pools.push({ img, x0, x1, y: gy, i, oil: true, fx: [glow, bubbles] });
  }

  private addHeat(a: number, b: number, rows: string[]): void {
    let row = 0;
    while (row < this.nRows && rows[row][a] !== '#') row++;
    const fx = this.glowy(this.add.tileSprite(a * TILE, row * TILE - 12, (b - a + 1) * TILE, 12, 'heat').setOrigin(0).setDepth(4).setAlpha(0.85));
    this.heats.push({ fx, x0: a * TILE, x1: (b + 1) * TILE, row, cool: false });
  }

  private addPickup(kind: 'orb' | 'book', x: number, y: number): void {
    const p = this.physics.add.image(x, y, kind, kind === 'book' ? this.bookTotal % 4 : undefined);
    this.pickups.add(p);
    p.setData('kind', kind).setDepth(5);
    this.glowy(p);
    const g = this.glowy(this.add.image(x, y, 'glow').setScale(0.6).setBlendMode('ADD').setTint(kind === 'orb' ? 0xb48cff : 0x9ff3ff).setDepth(4));
    p.setData('glow', g);
    this.tweens.add({ targets: [p, g], y: y - 3, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (kind === 'book') this.bookTotal++;
  }

  /**
   * A feather of light (the Custodi's word for this level) or a grey wisp (the Shadow's version of it). A feather
   * already found in another play is still there, fainter, to be read again.
   */
  private addWord(feather: boolean, x: number, y: number): void {
    const p = this.physics.add.image(x, y, feather ? 'feather' : 'glow');
    this.pickups.add(p);
    p.setData('kind', feather ? 'feather' : 'whisper').setDepth(5);
    if (feather) {
      this.glowy(p);
      if (save.feathers?.includes(this.def.id)) p.setAlpha(0.55);
      const g = this.glowy(this.add.image(x, y, 'glow').setScale(0.9).setBlendMode('ADD').setTint(0xfff2c8).setDepth(4));
      p.setData('glow', g);
      this.tweens.add({ targets: g, alpha: 0.45, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: [p, g], y: y - 4, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: p, angle: 12, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else {
      // on the world camera, so it stays grey like everything the Shadow touches
      p.setScale(0.45).setTint(0x6a6680).setAlpha(0.8);
      (p.body as Phaser.Physics.Arcade.Body).setSize(28, 28);
      this.tweens.add({ targets: p, scale: 0.55, alpha: 0.5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  /** An animal who will teach a spell of this place, when you come close. */
  private addTeacher(def: TeacherDef, x: number, gy: number, i: number): void {
    // the beluga waits in the sea, just off the shore, half under the water
    const sea = def.animal === 'beluga';
    const sx = sea ? x + 52 : x;
    const s = this.glowy(this.add.sprite(sx, sea ? gy + 14 : gy - 16, def.animal).play(`${def.animal}-idle`).setDepth(sea ? -1 : 4).setFlipX(true));
    if (sea) this.tweens.add({ targets: s, y: gy + 11, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const g = this.glowy(this.add.image(sx, gy - 10 + (sea ? 24 : 0), 'glow').setScale(0.9).setBlendMode('ADD').setTint(0x9fffb0).setAlpha(0.5).setDepth(3));
    this.tweens.add({ targets: g, alpha: 0.2, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.triggers.push({ x: this.zone ? x : x - 34, y: gy - 16, i, kind: 'T', key: def.dialog, done: this.has(`T${i}`), teach: { def, s } });
    if (sea) return;
    // a keeper of the place: twice the size, a wheel of light turning slowly behind it, sparks rising around it
    s.setScale(2).setY(gy - 32);
    g.setScale(2.2).setY(gy - 26);
    const cy = gy - 30;
    const wheel = this.glowy(this.add.container(sx, cy).setDepth(2));
    for (let k = 0; k < 10; k++)
      wheel.add(this.add.image(0, 0, 'streak').setOrigin(0.5, 1).setScale(k % 2 ? 2.2 : 3.4, k % 2 ? 2.6 : 3.8).setRotation((k * Math.PI) / 5).setBlendMode('ADD').setTint(k % 2 ? 0xfff2a8 : 0x9fffb0).setAlpha(0.16));
    this.tweens.add({ targets: wheel, rotation: Math.PI * 2, duration: 26000, repeat: -1 });
    this.tweens.add({ targets: wheel, scale: 1.12, alpha: 0.75, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.glowy(
      this.add.particles(sx, gy - 4, 'dot', {
        x: { min: -30, max: 30 },
        speedY: { min: -34, max: -14 },
        speedX: { min: -6, max: 6 },
        lifespan: { min: 1400, max: 2400 },
        scale: { start: 1.4, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xfff2a8, 0x9fffb0, 0xffffff],
        blendMode: 'ADD',
        frequency: 140,
      }),
    ).setDepth(5);
    this.keepers.push({ x: sx, y: cy, seen: false });
  }

  /** The first time a keeper comes into sight: its light opens like a flower, and the place holds its breath. */
  private updateKeepers(): void {
    for (const k of this.keepers) {
      if (k.seen || this.busy || Math.abs(this.player.x - k.x) > 130 || Math.abs(this.player.y - k.y) > 90) continue;
      k.seen = true;
      for (let i = 0; i < 4; i++) this.time.delayedCall(i * 160, () => this.shock(k.x, k.y, [0xfff2a8, 0x9fffb0, 0x9ff3ff, 0xffffff][i], 2 + i * 0.8));
      this.fireflies.explode(30, k.x, k.y);
      this.sparks.explode(50, k.x, k.y);
      this.bright.flash(350, 255, 244, 200);
      this.shake = 3;
      sfx.gate();
      const name = this.glowy(
        this.add
          .text(k.x, k.y - 58, t('keeper'), { fontFamily: '"VT323", monospace', fontSize: '18px', color: '#fff2a8', stroke: '#140c24', strokeThickness: 4, resolution: 3 })
          .setOrigin(0.5)
          .setDepth(22)
          .setAlpha(0),
      );
      this.tweens.add({ targets: name, alpha: 1, y: k.y - 66, duration: 600, hold: 2600, yoyo: true, onComplete: () => name.destroy() });
    }
  }

  /**
   * An animal in trouble: grey and still, a sick glow around it, and what holds it drawn with it (a ghost net,
   * smog, the stump of its felled tree, a melting floe) until the right help comes.
   */
  private addStuck(def: AnimalDef, x: number, gy: number, i: number): void {
    const { key, by } = def;
    if (this.has(`a${i}`)) {
      this.healed += 2;
      const w = world();
      // fed already (or, in an older save, joined before animals asked for food): it walks with you
      if (this.has(`af${i}`) || (w.forms?.includes(key) && w.asks?.[key] === undefined)) return void this.restored.push(key);
      this.addWaiting(key, x, gy - 16, i);
      if (w.asks?.[key] !== undefined) this.time.delayedCall(0, () => this.spawnFood(x, key));
      else this.time.delayedCall(0, () => this.askHelp(key, x, i, false));
      return;
    }
    const tint: Record<FreeBy, number> = { rain: 0xb09ad0, current: 0x8a94a8, sprout: 0x8a8a98, pump: 0x9a7a5a, breeze: 0x7a7a80, root: 0xb89a7a, frost: 0xc8d0e0, mangrove: 0x8a98a8, lantern: 0xf4f4fa, brace: 0xb8c8e0 };
    const glowC: Record<FreeBy, number> = { rain: 0xb04aff, current: 0x8a94c0, sprout: 0xd8b070, pump: 0xd88a4a, breeze: 0x8a8a9a, root: 0xff9a4a, frost: 0x9fe0ff, mangrove: 0x9fe0ff, lantern: 0xffffff, brace: 0x9fe0ff };
    // on a stump or on a floe it stands a little higher
    const lift = by === 'sprout' ? 8 : by === 'frost' ? 6 : 0;
    const s = this.world(this.add.sprite(x, gy - 16 - lift, key, 0).setDepth(4).setTint(tint[by]));
    const glow = this.glowy(this.add.image(x, gy - 4 - lift, 'glow').setBlendMode('ADD').setTint(glowC[by]).setScale(0.9, 0.4).setAlpha(0.55).setDepth(3));
    let cover: Phaser.GameObjects.Image | undefined;
    if (by === 'current') cover = this.world(this.add.image(x, gy - 8, 'net').setDepth(5));
    else if (by === 'breeze') {
      cover = this.world(this.add.image(x, gy - 14, 'smog').setDepth(5).setAlpha(0.92));
      this.tweens.add({ targets: cover, scale: 1.08, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else if (by === 'sprout') cover = this.world(this.add.image(x, gy + 1, 'stump').setOrigin(0.5, 1).setDepth(3));
    else if (by === 'frost') {
      cover = this.world(this.add.image(x, gy + 4, 'floe').setOrigin(0.5, 1).setDepth(3));
      this.tweens.add({ targets: [cover, s], y: '+=2', duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    if (by === 'root' || by === 'lantern') this.tweens.add({ targets: s, alpha: 0.7, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    else if (by !== 'frost') this.tweens.add({ targets: s, angle: 6, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // it must be plain that someone here needs help: the glow breathes and a call bobs over its head
    this.tweens.add({ targets: glow, alpha: 0.95, scaleX: 1.15, scaleY: 0.52, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.makeHelpMark();
    const mark = this.glowy(this.add.image(x, s.y - 24, 'helpmark').setDepth(6));
    this.tweens.add({ targets: mark, y: mark.y - 4, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.stuck.push({ s, key, by, i, glow, mark, cover });
  }

  /** The call for help over an animal in trouble: a light speech bubble with a red exclamation mark. */
  private makeHelpMark(): void {
    if (this.textures.exists('helpmark')) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x2a1a3a).fillRect(1, 0, 9, 12).fillRect(0, 1, 11, 10).fillRect(4, 12, 3, 2);
    g.fillStyle(0xfff6d0).fillRect(1, 1, 9, 10).fillRect(5, 11, 1, 2);
    g.fillStyle(0xe0503a).fillRect(4, 2, 3, 5).fillRect(4, 8, 3, 2);
    g.generateTexture('helpmark', 11, 14);
    g.destroy();
  }

  /** The first time you come near an animal in trouble, a line says what holds it and what helps. */
  private updateStuck(): void {
    for (const a of this.stuck) {
      if (a.told || Math.abs(a.s.x - this.player.x) > 80 || Math.abs(a.s.y - this.player.y) > 60) continue;
      a.told = true;
      const spell = a.by === 'pump' ? '' : t(`sp_${a.by}_name`);
      this.ui.toast(`🐾 ${t('stuckSee')} ${t(`stuck_${a.by}`, { s: spell })}`, '#ffe08a');
      break;
    }
  }

  /** Frees the animals held by `by` within `r` of a point (the spot where the help arrived). */
  private freeNear(by: FreeBy[], x: number, y: number, r: number): void {
    for (const a of this.stuck.slice()) if (by.includes(a.by) && Phaser.Math.Distance.Between(a.s.x, a.s.y, x, y) < r) this.freeAnimal(a);
  }

  private freeAnimal(a: Stuck): void {
    this.stuck.splice(this.stuck.indexOf(a), 1);
    this.mark(`a${a.i}`);
    const { x, y } = a.s;
    this.tweens.killTweensOf(a.s);
    a.s.destroy();
    this.tweens.killTweensOf([a.glow, a.mark]);
    a.glow.destroy();
    a.mark.destroy();
    const c = a.cover;
    if (c) {
      this.tweens.killTweensOf(c);
      // a net or the smog drift away to the left, with the current and the wind; a stump or a floe stays a moment, then fades
      const away = a.by === 'current' || a.by === 'breeze';
      this.tweens.add({ targets: c, x: c.x + (away ? -50 : 0), y: c.y - (away ? 20 : 0), alpha: 0, duration: away ? 900 : 1600, onComplete: () => c.destroy() });
    }
    // off its stump or its floe, it stands on the ground
    this.addWaiting(a.key, x, y + (a.by === 'sprout' ? 8 : a.by === 'frost' ? 6 : 0), a.i);
    sfx.ally();
    this.askHelp(a.key as AnimalKey, x, a.i, true);
    this.score += 2;
    this.award(PTS.person, x, y);
    this.ui.toast(t(`freed_${a.key}`), '#9fffb0');
  }

  /** An animal you freed lets you take the shape of its kind. */
  private learnForm(key: AnimalKey, tell: boolean): void {
    const w = world();
    const way = WAY_OF[key];
    if (!way || w.forms?.includes(key)) return;
    const first = !forms().some((k) => WAY_OF[k] === way);
    (w.forms ??= []).push(key);
    persist();
    if (tell && first) this.time.delayedCall(2600, () => this.ui.toast(t('formNew', { a: speakerName(`form_${key}`), how: t(`way_${way}`) }), '#9fffb0'));
  }

  /** A freed animal stands where it was, in its colours again, with what it wants to eat over its head. */
  private addWaiting(key: AnimalKey, x: number, y: number, i: number): void {
    const s = this.world(this.add.sprite(x, y, key).play(`${key}-idle`).setDepth(4));
    const want = this.glowy(this.add.image(x, y - 22, 'food', FOODS.indexOf(foodOf(key))).setDepth(6));
    this.tweens.add({ targets: want, y: want.y - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.waiting.push({ s, key, i, want });
  }

  /**
   * What a freed animal asks before it comes with you: every other one (by its place in the map) has lost its cub
   * to a monster nearby and asks you to bring it back; the others, or where no monster is near, ask for food.
   */
  private askHelp(key: AnimalKey, x: number, i: number, tell: boolean): void {
    const w = world();
    const lost = !!w.cubs?.includes(key);
    if (w.asks?.[key] === undefined && (lost || i % 2 === 1)) {
      const holder = this.cubHolder(x);
      if (holder) {
        if (!lost) {
          (w.cubs ??= []).push(key);
          persist();
        }
        this.holdCub(key, holder);
        if (!tell) return;
        const who = `form_${key}`;
        this.time.delayedCall(1400, () => this.say([[who, t('cubAsk1')], [who, t('cubAsk2')]], () => this.ui.toast(`🐾 ${t('cubFind')}`, '#ffe08a')));
        return;
      }
      // no monster left near it: it asks for food instead
      if (lost) {
        w.cubs = w.cubs!.filter((k) => k !== key);
        persist();
      }
    }
    this.askFood(key, x, tell);
  }

  /** The monster nearest to a spot that can hold a cub: one that walks or floats, not a great one. */
  private cubHolder(x: number): Enemy | undefined {
    const no: EnemyKind[] = ['cannon', 'goccia', 'rovi', 'pompa', 'ombra'];
    let best: Enemy | undefined;
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (!e.active || e.boss || no.includes(e.kind) || e.getData('cub') || Math.abs(e.x - x) > 900) continue;
      if (!best || Math.abs(e.x - x) < Math.abs(best.x - x)) best = e;
    }
    return best;
  }

  /** The cub is caught in the monster, small and grey, a call for help over it; the monster holds on harder. */
  private holdCub(key: AnimalKey, e: Enemy): void {
    const a = [...this.waiting].reverse().find((o) => o.key === key && !o.cub);
    if (!a) return;
    e.setData('cub', key);
    e.maxHp = e.hp = Math.max(4, e.maxHp * 2);
    a.cub = this.world(this.add.sprite(e.x, e.y, key).play(`${key}-idle`).setScale(0.6).setTint(0x9a94a8).setDepth(6));
    a.holder = e;
    this.makeHelpMark();
    a.want.setTexture('helpmark');
  }

  /** The cubs follow the monsters that hold them; once a monster turns back into what it was, its cub runs home. */
  private updateCubs(): void {
    for (const a of this.waiting) {
      const e = a.holder;
      const c = a.cub;
      if (!e || !c) continue;
      if (e.active) {
        c.setPosition(e.x - e.dir * 10, e.y + e.displayHeight / 2 - c.displayHeight / 2);
        continue;
      }
      a.holder = undefined;
      c.clearTint();
      this.sparks.explode(16, c.x, c.y);
      this.ui.toast(`🐾 ${t('cubSaved')}`, '#9fffb0');
      c.setFlipX(a.s.x < c.x);
      this.tweens.add({
        targets: c,
        x: a.s.x - 8,
        y: a.s.y + 4,
        duration: Math.min(2500, 200 + Math.abs(a.s.x - c.x) * 3),
        onComplete: () => {
          c.destroy();
          const w = world();
          w.cubs = (w.cubs ?? []).filter((k) => k !== a.key);
          persist();
          this.helped(a.key, 'cubTeach1');
        },
      });
    }
  }

  /**
   * A freed animal is hungry: it comes with you only once you have brought it its food. The first of each way of
   * moving also teaches you its shape.
   */
  private askFood(key: AnimalKey, x: number, tell: boolean): void {
    const w = world();
    if (w.asks?.[key] !== undefined) return;
    const way = WAY_OF[key];
    const teach = !!way && !forms().some((k) => WAY_OF[k] === way) && !Object.keys(w.asks ?? {}).some((k) => WAY_OF[k as AnimalKey] === way);
    (w.asks ??= {})[key] = 0;
    persist();
    this.spawnFood(x, key);
    if (!tell) return;
    const who = `form_${key}`;
    const food = t(`food_${foodOf(key)}`).toLowerCase();
    const ask: Line[] = teach
      ? [[who, t('formAsk1')], [who, t('formAsk2', { n: String(FOOD_N), food })], ['lumi', t('formAsk3')]]
      : [[who, t('formAsk1')], [who, t('formAskFollow', { n: String(FOOD_N), food })]];
    this.time.delayedCall(1400, () => this.say(ask, () => this.ui.toast(`${t(`food_${foodOf(key)}`)} 0/${FOOD_N}`, '#d8ff6a')));
  }

  /** Berries of light on the ground around a spot, each a good walk from the next. */
  private spawnFood(x0: number, key: AnimalKey): void {
    const tx0 = Math.floor(x0 / TILE);
    const cols = Math.floor(this.worldW / TILE);
    let n = 0;
    // never where another animal's food already lies
    const taken = (this.pickups.getChildren() as Phaser.Physics.Arcade.Image[]).filter((f) => f.getData('kind') === 'food').map((f) => f.x);
    // far spots first, each a good walk from the next; if too few are free, the last ones lie close to the animal
    for (const d of [14, -16, 30, -32, 46, -48, 62, -64, 78, -80, 22, -24, 38, -40, 54, -56, 70, -72, 6, -7, 10, -11, 3, -4]) {
      const tx = tx0 + d;
      if (n >= FOOD_N || tx < 2 || tx >= cols - 2) continue;
      if (this.def.trials?.some(([a, b]) => tx0 < a !== tx < a || tx0 > b !== tx > b)) continue;
      if (taken.some((fx) => Math.abs(fx - tx * TILE) < (Math.abs(d) < 12 ? 2 : 5) * TILE)) continue;
      for (let ty = 3; ty < this.nRows - 1; ty++) {
        if (!this.layer.getTileAt(tx, ty) || this.layer.getTileAt(tx, ty - 1) || this.layer.getTileAt(tx, ty - 2)) continue;
        this.addFood(tx * TILE + TILE / 2, ty * TILE - 9, key);
        taken.push(tx * TILE + TILE / 2);
        n++;
        break;
      }
    }
  }

  private addFood(x: number, y: number, key: AnimalKey): void {
    const p = this.physics.add.image(x, y, 'food', FOODS.indexOf(foodOf(key)));
    this.pickups.add(p);
    p.setData('kind', 'food').setData('for', key).setDepth(5);
    this.glowy(p);
    const g = this.glowy(this.add.image(x, y, 'glow').setScale(0.7).setBlendMode('ADD').setTint(0xd8ff6a).setDepth(4));
    p.setData('glow', g);
    this.tweens.add({ targets: [p, g], y: y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private eatFood(o: Phaser.Physics.Arcade.Image): void {
    const w = world();
    // each animal has its own food; if that one is fed already, it goes to whoever still waits
    const mine = o.getData('for') as AnimalKey | undefined;
    const key = mine && w.asks?.[mine] !== undefined ? mine : (Object.keys(w.asks ?? {})[0] as AnimalKey | undefined);
    this.sparks.explode(10, o.x, o.y);
    sfx.pickup();
    o.destroy();
    if (!key || !w.asks) return;
    const n = ++w.asks[key];
    if (n < FOOD_N) {
      persist();
      this.ui.toast(`${t(`food_${foodOf(key)}`)} ${n}/${FOOD_N}`, '#d8ff6a');
      return;
    }
    delete w.asks[key];
    for (const f of this.pickups.getChildren().slice() as Phaser.Physics.Arcade.Image[])
      if (f.getData('kind') === 'food' && (f.getData('for') === key || !Object.keys(w.asks).length)) {
        (f.getData('glow') as Phaser.GameObjects.Image)?.destroy();
        f.destroy();
      }
    this.helped(key, 'formTeach1');
  }

  /** An animal had what it asked for (its food, its cub): the ones of its kind waiting here come with you; the first of each way of moving teaches it. */
  private helped(key: AnimalKey, thanks: string): void {
    const way = WAY_OF[key];
    const teach = !!way && !forms().some((k) => WAY_OF[k] === way);
    this.learnForm(key, false);
    for (const a of this.waiting.filter((o) => o.key === key && !o.holder)) {
      this.waiting.splice(this.waiting.indexOf(a), 1);
      this.mark(`af${a.i}`);
      this.tweens.killTweensOf(a.want);
      a.want.destroy();
      this.addAlly(key, a.s.x, a.s.y);
      a.s.destroy();
    }
    if (!teach) {
      sfx.ally();
      this.ui.toast(t('animalJoins', { a: speakerName(`form_${key}`) }), '#9fffb0');
      return;
    }
    const who = `form_${key}`;
    const how = t(`way_${WAY_OF[key]}`);
    this.say([[who, t(thanks)], [who, t('formTeach2', { how })], [who, t(`use_${WAY_OF[key]}`)], [who, t('formTeach3')], ['lumi', t('formTeach4')]], () => {
      this.sparks.explode(30, this.player.x, this.player.y);
      this.shock(this.player.x, this.player.y, 0x9fffb0, 1.4);
      sfx.gate();
    });
  }

  /** A few words in the middle of the play: everything waits while they are said. */
  private say(ls: Line[], done?: () => void): void {
    if (this.busy || this.finished) return void this.time.delayedCall(800, () => this.say(ls, done));
    this.busy = true;
    this.physics.pause();
    this.addEcho(this.player.x, this.player.y, () => ls, true);
    this.ui.dialog(ls, this.portraitOf(), () => {
      this.physics.resume();
      this.busy = false;
      done?.();
    });
  }

  private way(): Way | undefined {
    return this.form && WAY_OF[this.form];
  }

  /** The shapes on the wheel: yourself on top, then every shape you know. */
  formChoices(): (AnimalKey | undefined)[] {
    // only the animals walking with you here: you join the very one you saved
    const known = (world().forms ?? []) as AnimalKey[];
    const here = this.allies.map((a) => a.key as AnimalKey).filter((k) => known.includes(k));
    return [undefined, ...new Set(here)];
  }

  /**
   * The shape button. A tap goes straight from yourself to the last shape you wore, and back;
   * held a moment it opens the wheel of shapes: point at one and let go.
   */
  private updateFormWheel(dt: number, heldMorph: boolean): void {
    const all = this.formChoices().slice(1) as AnimalKey[];
    if (!this.formWheel) {
      if (!all.length) return this.toastOnce('formNone', t('formNone'), 2500, '#9fffb0');
      // the wheel opens on what a tap would do, so a slow tap does the same as a quick one
      const tap = this.form ? undefined : all.includes(this.lastForm as AnimalKey) ? this.lastForm : all[0];
      this.formWheel = { sel: Math.max(0, this.formChoices().indexOf(tap)), held: 0, open: false };
      return;
    }
    const w = this.formWheel;
    if (heldMorph) {
      w.held += dt;
      if (!w.open && w.held > 0.22) {
        w.open = true;
        this.setSlowMotion(true);
        sfx.click();
      }
      if (!w.open) return;
      const k = this.keys;
      const jd = (...names: string[]) => names.some((n) => Phaser.Input.Keyboard.JustDown(k[n]));
      const n = all.length + 1;
      if (Math.hypot(stick.x, stick.y) > 0.5) this.aimFormWheel(Math.atan2(stick.y, stick.x));
      else if (jd('RIGHT', 'DOWN', 'D', 'S')) (w.sel = (w.sel + 1) % n), sfx.click();
      else if (jd('LEFT', 'UP', 'A', 'W')) (w.sel = (w.sel + n - 1) % n), sfx.click();
      return;
    }
    this.formWheel = undefined;
    if (w.open) {
      this.setSlowMotion(false);
      const pick = this.formChoices()[w.sel];
      if (pick !== this.form) this.setForm(pick);
    } else this.setForm(this.form ? undefined : all.includes(this.lastForm as AnimalKey) ? this.lastForm : all[0]);
  }

  /** Points the wheel of shapes at the slice in direction `angle` (0 = right, clockwise; yourself is on top). */
  aimFormWheel(angle: number): void {
    if (!this.formWheel?.open) return;
    const n = this.formChoices().length;
    const a = (angle + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
    const sel = Math.round(a / ((Math.PI * 2) / n)) % n;
    if (sel !== this.formWheel.sel) sfx.click();
    this.formWheel.sel = sel;
  }

  /** Takes a shape you know, or your own again. */
  private setForm(next: AnimalKey | undefined): void {
    if (this.flying) this.land();
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    // out of a low tunnel there is no room to stand up as yourself, or as a bigger animal
    if (this.way() === 'dig' && (!next || WAY_OF[next] !== 'dig') && this.layer.getTileAtWorldXY(b.center.x, b.bottom - 20)) {
      this.toastOnce('formNoRoom', t('formNoRoom'), 2500, '#ffb3c1');
      sfx.blocked();
      return;
    }
    if (next) {
      // taking a shape takes magic; coming back to yourself is free
      if (this.energy < FORM_COST) {
        this.toastOnce('energy', t('noEnergy'), 2000, '#d8b4ff');
        sfx.blocked();
        return;
      }
      this.energy -= FORM_COST;
    }
    // the animal you were one with steps out beside you; the one you join now melts into you as light
    for (const a of this.allies) {
      if (!a.merged) continue;
      a.merged = false;
      a.s.setPosition(p.x - this.facing * 14, p.y).setVisible(true);
      a.glow.setVisible(true);
      this.sparks.explode(12, a.s.x, a.s.y);
    }
    const mate = next && this.allies.find((a) => a.key === next);
    if (mate) {
      mate.merged = true;
      this.sparks.explode(14, mate.s.x, mate.s.y);
      mate.s.setVisible(false);
      mate.glow.setVisible(false);
    }
    this.form = next;
    if (next) this.lastForm = next;
    this.flaps = 0;
    this.closeWheel();
    this.climbing = undefined;
    this.formS?.destroy();
    this.formS = undefined;
    if (next) {
      this.formS = this.glowy(this.add.sprite(p.x, p.y, next).setDepth(7));
      this.ui.toast(t('formNow', { a: speakerName(`form_${next}`), how: t(`way_${WAY_OF[next]}`) }), '#9fffb0');
    } else this.ui.toast(t('formBack'), '#9ff3ff');
    if (next && WAY_OF[next] === 'dig') b.setSize(10, 12).setOffset(7, 20);
    else b.setSize(10, 22).setOffset(7, 10);
    p.setVisible(!next);
    this.sparks.explode(26, p.x, p.y);
    this.shock(p.x, p.y, 0x9fffb0, 1.2);
    sfx.ally();
  }

  /** What an animal's shape lets you do, every frame. */
  private updateForm(dt: number, held: { left: boolean; right: boolean; jump: boolean; down: boolean }, onGround: boolean): void {
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    const s = this.formS;
    if (!s || !this.form) return;
    const way = this.way();
    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    const mx = b.center.x; // the middle of the body (the hero's picture is wider on one side)
    if (way === 'dig') {
      this.digCd -= dt;
      const cells: [number, number][] = [];
      if (dir) cells.push([Math.floor((mx + dir * 10) / TILE), Math.floor((b.bottom - 6) / TILE)]);
      if (held.down && onGround) {
        const under: [number, number] = [Math.floor(mx / TILE), Math.floor((b.bottom + 4) / TILE)];
        cells.push(under);
        // over a hole already dug, it slips in
        if (!this.layer.getTileAt(under[0], under[1])) p.x += under[0] * TILE + 8 - mx;
      }
      if (held.jump) cells.push([Math.floor(mx / TILE), Math.floor((b.top - 4) / TILE)]);
      for (const [cx, cy] of cells) {
        const cell = this.soft.get(`${cx},${cy}`);
        if (!cell || this.digCd > 0) continue;
        this.digCd = 0.16;
        this.soft.delete(`${cx},${cy}`);
        this.mark(`d${cell.i}`);
        cell.img.destroy();
        this.layer.removeTileAt(cx, cy);
        this.puff.explode(8, cx * TILE + 8, cy * TILE + 8);
        sfx.hit();
        // digging down or up, it settles in the middle of its hole
        if (cx === Math.floor(mx / TILE)) p.x += cx * TILE + 8 - mx;
      }
    } else if (way === 'fly') {
      if (onGround || this.swimming) this.flaps = 0;
      // gliding down on open wings
      if (held.jump && b.velocity.y > 70) b.velocity.y = 70;
    } else if (way === 'climb') {
      const wall = (b.blocked.left && held.left) || (b.blocked.right && held.right);
      if (wall && !onGround) {
        b.velocity.y = held.jump ? -75 : held.down ? 75 : 0;
        this.jumpBuf = 0;
      }
    }
    s.setPosition(mx, p.y).setFlipX(this.facing < 0).setAlpha(p.alpha);
    // a bird in the air beats its wings
    const fly = !onGround && this.anims.exists(`${this.form}-fly`);
    s.play(fly ? `${this.form}-fly` : Math.abs(b.velocity.x) > 20 || (!onGround && way !== 'dig') ? `${this.form}-run` : `${this.form}-idle`, true);
  }

  /** An animal who shows the way: it waits for you, then goes on to its next stop. */
  private addGuide(def: GuideDef, x: number, gy: number): void {
    const s = this.glowy(this.add.sprite(x, gy - 16, def.animal).play(`${def.animal}-idle`).setDepth(6));
    const glow = this.glowy(this.add.image(x, gy - 10, 'glow').setScale(0.8).setBlendMode('ADD').setTint(0xfff2a8).setAlpha(0.4).setDepth(5));
    this.guides.push({ s, glow, def, next: 0, moving: false });
  }

  /** Thick mud in a hollow: it slows you down, and a bulldozer that drives into it sinks. */
  private addMud(x0: number, x1: number, y: number): void {
    const g = this.world(this.add.graphics().setDepth(8));
    g.fillStyle(0x4a3222, 0.95).fillRect(x0, y + 5, x1 - x0, TILE - 5);
    g.fillStyle(0x6a4a32, 1).fillRect(x0, y + 5, x1 - x0, 2);
    for (let x = x0 + 4; x < x1 - 2; x += 9) g.fillStyle(0x7a5a3a, 1).fillEllipse(x, y + 9 + (x % 3), 4, 2);
    this.muds.push({ x0, x1, y });
  }

  /** The mud hollow under a point: feet inside it, or (for something wider than the hollow) just rolling over it. */
  private mudAt(x: number, feet: number, over = false): { x0: number; x1: number; y: number } | undefined {
    return this.muds.find((m) => x > m.x0 && x < m.x1 && feet > m.y + (over ? -4 : 2) && feet < m.y + TILE + 6);
  }

  private inMud(x: number, feet: number): boolean {
    return !!this.mudAt(x, feet);
  }

  /**
   * Water you can't wade into (the deep marsh) and the dark of the abyss. The marsh is murky while the world is
   * grey; the deep is black, and only light opens it.
   */
  private makeWater(): void {
    const sky = this.nRows - ROWS;
    for (const [a, b, row] of this.def.bog ?? []) {
      const x0 = a * TILE;
      const x1 = (b + 1) * TILE;
      const y = (row + sky) * TILE;
      const g = this.world(this.add.graphics().setDepth(6));
      g.fillGradientStyle(0x4a6a4a, 0x4a6a4a, 0x1a2a22, 0x1a2a22, 0.85, 0.85, 0.95, 0.95).fillRect(x0, y + 2, x1 - x0, this.worldH - y);
      g.fillStyle(0xbfe8c8, 0.55).fillRect(x0, y + 2, x1 - x0, 1);
      // reflections drift on the still water
      for (let x = x0 + 10; x < x1 - 10; x += 26 + ((x * 7) % 19)) g.fillStyle(0xbfe8c8, 0.25).fillRect(x, y + 6 + ((x * 3) % 7), 8, 1);
      this.bogs.push({ x0, x1, y: y + 2 });
    }
    for (const [a, b, row] of this.def.dark ?? []) this.darks.push({ x0: a * TILE, x1: (b + 1) * TILE, y: (row + sky) * TILE });
    if (this.darks.length) {
      this.darkRT = this.glowy(this.add.renderTexture(0, 0, VIEW_W + 16, VIEW_H + 16).setOrigin(0).setDepth(40));
      this.darkRT.texture.setFilter(Phaser.Textures.FilterMode.LINEAR); // the edge of the dark is soft, like the lights
      this.lightImg = this.make.image({ key: 'glow', add: false });
    }
    if (this.def.burn !== undefined) {
      // the edge of the atmosphere: where what falls burns into light
      this.burnY = (this.def.burn + sky) * TILE;
      const band = this.glowy(this.add.graphics().setDepth(-4).setBlendMode('ADD'));
      band.fillGradientStyle(0x4a9aff, 0x4a9aff, 0xff9a4a, 0xff9a4a, 0, 0, 0.35, 0.35).fillRect(0, this.burnY - 40, this.worldW, 40);
      band.fillStyle(0xbfe0ff, 0.6).fillRect(0, this.burnY, this.worldW, 2);
      this.tweens.add({ targets: band, alpha: 0.6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  /** Images that dress the place: houses on stilts, corals, a dug half-moon, a clock stopped at 23:59. */
  private makeProps(): void {
    const sky = this.nRows - ROWS;
    for (const [key, col, row] of this.def.props ?? []) {
      const back = key === 'stilthouse';
      const img = this.world(this.add.image(col * TILE + 8, (row + 1 + sky) * TILE + (back ? 0 : 1), key, key === 'coral' ? col % 3 : undefined).setOrigin(0.5, 1).setDepth(back ? -6 : 2));
      // the reef is grey like everything else; as the world heals, its colors come back
      if (key === 'coral' || key === 'anemone') img.setTint([0xff9ab8, 0xffb36a, 0xc89aff, 0x7ae0c8, 0xffe27a][col % 5]);
      if (back) {
        // the stilts go on down through the water, to the sea bed
        let fr = row + 1 + sky;
        while (fr < this.nRows && !this.layer.getTileAt(col, fr)) fr++;
        const top = (row + 1 + sky) * TILE;
        const h = fr * TILE - top;
        const x0 = col * TILE + 8 - 24;
        const g = this.world(this.add.graphics().setDepth(-6));
        for (const sx of [7, 18, 29, 40]) {
          g.fillStyle(0x8a6a42).fillRect(x0 + sx, top, 3, h);
          g.fillStyle(0xa48458).fillRect(x0 + sx, top, 1, h);
          g.fillStyle(0x5a4630).fillRect(x0 + sx + 2, top, 1, h);
        }
        g.lineStyle(1, 0x6e5434);
        for (let y = top; y + 14 <= top + h; y += 16) {
          g.lineBetween(x0 + 8, y + 14, x0 + 19, y + 2).lineBetween(x0 + 19, y + 14, x0 + 8, y + 2);
          g.lineBetween(x0 + 30, y + 14, x0 + 41, y + 2).lineBetween(x0 + 41, y + 14, x0 + 30, y + 2);
        }
      }
    }
  }

  /** A plant or some water for potions. Picked, it grows back after a while. */
  private addIngredient(ing: Ingredient, x: number, y: number): void {
    const p = this.physics.add.image(x, y, 'ingredients', INGREDIENTS.indexOf(ing)).setScale(1.3);
    this.pickups.add(p);
    p.setData('kind', 'ingredient').setData('ing', ing).setData('y0', y).setDepth(5);
    this.glowy(p);
    const g = this.glowy(this.add.image(x, y, 'glow').setScale(0.6).setBlendMode('ADD').setTint(0x9fffb0).setDepth(4));
    p.setData('glow', g);
    this.tweens.add({ targets: [p, g], y: y - 3, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  /** The stone basin: the recipe is a riddle, the ingredients go in one by one. */
  private openBrew(): void {
    const pd = this.def.potion;
    if (!pd) return;
    this.closeWheel();
    this.busy = true;
    this.physics.pause();
    const have = INGREDIENTS.filter((i) => (this.bag[i] ?? 0) > 0).map((i) => [i, this.bag[i]!] as [Ingredient, number]);
    this.ui.brew(
      pd,
      have,
      (picked) => {
        if (picked.join() !== pd.recipe.join()) {
          sfx.blocked();
          return false;
        }
        for (const i of pd.recipe) this.bag[i] = (this.bag[i] ?? 1) - 1;
        this.potionT = this.potionMax = pd.seconds;
        // the buzzing potion: while it lasts, the bees answer your call
        if (pd.effect === 'swarm' && !this.known.includes('swarm')) {
          this.known.push('swarm');
          this.selected = 'swarm';
        }
        sfx.purify();
        return true;
      },
      () => {
        this.physics.resume();
        this.busy = false;
        if (this.potionT > 0) {
          this.sparks.explode(30, this.player.x, this.player.y - 6);
          this.cameras.main.flash(200, 200, 255, 230, true);
        }
      },
    );
  }

  /** What Lumi says after a whisper of the Shadow: the first time she explains, afterwards a short remark that changes. */
  private whisperLines(): Line[] {
    const w = world();
    if (!w.flags.includes('whisper')) {
      w.flags.push('whisper');
      persist();
      return [
        ['lumi', t('whisperFirst0')],
        ['lumi', t('whisperFirst1')],
      ];
    }
    return [['lumi', t(`whisperNext${this.def.id % 4}`)]];
  }

  /** Reading a word: the game waits while the dialogue is open. */
  private readWord(feather: boolean): void {
    const id = this.def.id;
    const who = ['cervo', 'balena', 'gufo'][id % 3];
    const ls: Line[] = feather
      ? [[who, t(`word${id}`)]]
      : [['ombra', t(`shadow${id}`)], ...this.whisperLines()];
    this.closeWheel();
    this.busy = true;
    this.physics.pause();
    this.ui.dialog(ls, this.portraitOf(), () => {
      this.physics.resume();
      this.busy = false;
      if (!feather) return;
      const found = save.feathers ?? [];
      if (!found.includes(id)) found.push(id);
      save.feathers = found;
      persist();
      this.ui.toast(`🪶 ${t('featherFound')} · ${found.length}/${FEATHERS}`, '#fff2c8');
    });
  }

  private makePlayer(): void {
    this.aura = this.glowy(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0x7ad7ff).setAlpha(0.4).setDepth(6));
    this.player = this.physics.add.sprite(this.spawn.x, this.spawn.y, 'hero').setDepth(7);
    this.glowy(this.player);
    const b = this.player.body as Phaser.Physics.Arcade.Body;
    b.setSize(10, 22).setOffset(7, 10).setMaxVelocity(400, 520).setCollideWorldBounds(true);
    this.player.play('hero-idle');
    // two little lights always circling the hero
    this.orbiters = [0xfff2a8, 0x9ff3ff].map((c) => this.glowy(this.add.image(0, 0, 'spark').setTint(c).setBlendMode('ADD').setDepth(8)));
    this.lumi = this.glowy(this.add.sprite(this.spawn.x - 16, this.spawn.y - 26, 'lumi').play('lumi-fly').setDepth(10));
    this.lumiGlow = this.glowy(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xfff2a8).setAlpha(0.7).setScale(0.9).setDepth(9));
    this.talkBubble = this.glowy(this.add.image(0, 0, 'bubbleTalk').setDepth(20).setVisible(false));
    this.carpet = this.glowy(this.add.sprite(0, 0, 'carpet0', 0).setDepth(6).setVisible(false));
    for (let n = 0; n <= CARPET_SEATS; n++)
      if (!this.anims.exists(`carpet-wave${n}`)) this.anims.create({ key: `carpet-wave${n}`, frames: this.anims.generateFrameNumbers(`carpet${n}`, {}), frameRate: 5, repeat: -1 });
    if (!this.anims.exists('bee-fly')) this.anims.create({ key: 'bee-fly', frames: this.anims.generateFrameNumbers('bee', {}), frameRate: 18, repeat: -1 });
    this.carpet.play('carpet-wave0');
    this.camX = Phaser.Math.Clamp(this.spawn.x - VIEW_W / 2, 0, this.worldW - VIEW_W);
  }

  private makeColliders(): void {
    this.physics.add.collider(this.player, this.layer);
    this.physics.add.collider(this.player, this.debris);
    // thin ice: it cracks under your feet, breaks, and freezes again a little later
    this.physics.add.collider(this.player, this.cracks, (_p, o) => {
      const c = o as Phaser.Physics.Arcade.Sprite;
      const pb = this.player.body as Phaser.Physics.Arcade.Body;
      if (c.getData('t') === undefined && pb.blocked.down && pb.bottom <= (c.body as Phaser.Physics.Arcade.StaticBody).top + 3) {
        c.setData('t', 0.55);
        c.setFrame(1);
        sfx.hit();
      }
    });
    this.physics.add.collider(this.player, this.gateGroup, () => {
      if (this.flying) this.toastOnce('gateSky', t('gateSky'), 3000, '#ffb3c1');
    });
    // tree crowns are one-way platforms: you land on them from above
    this.physics.add.collider(this.player, this.treeTops, undefined, (_p, z) => {
      const pb = this.player.body as Phaser.Physics.Arcade.Body;
      const zb = (z as Phaser.GameObjects.Zone).body as Phaser.Physics.Arcade.StaticBody;
      return !this.flying && pb.velocity.y >= 0 && pb.bottom <= zb.top + 8;
    });
    this.physics.add.collider(this.player, this.ices);
    this.physics.add.collider(this.enemies, this.ices);
    this.physics.add.collider(this.bolts, this.ices, (b) => this.killBolt(b as Phaser.Physics.Arcade.Image, true));
    // a cloud of steam holds you like a tree crown: only from above
    this.physics.add.collider(this.player, this.steamGroup, undefined, (_p, z) => {
      const pb = this.player.body as Phaser.Physics.Arcade.Body;
      const zb = (z as Phaser.Physics.Arcade.Image).body as Phaser.Physics.Arcade.Body;
      return !this.flying && pb.velocity.y >= zb.velocity.y && pb.bottom <= zb.top + 8;
    });
    this.physics.add.collider(this.enemies, this.layer);
    this.physics.add.collider(this.enemies, this.gateGroup);
    this.physics.add.collider(this.bolts, this.layer, (b) => this.killBolt(b as Phaser.Physics.Arcade.Image));
    this.physics.add.collider(this.enemyShots, this.layer, (s) => {
      const o = s as Phaser.Physics.Arcade.Image;
      this.puff.explode(6, o.x, o.y);
      o.destroy();
    });
    this.physics.add.overlap(this.bolts, this.enemies, (b, e) => this.boltHit(b as Phaser.Physics.Arcade.Image, e as Enemy));
    this.physics.add.overlap(this.bolts, this.gateGroup, (b) => {
      this.killBolt(b as Phaser.Physics.Arcade.Image, true);
      this.toastOnce('magicNotEnough', t('magicNotEnough'), 2500, '#ffb3c1');
      sfx.blocked();
    });
    this.physics.add.overlap(this.player, this.enemies, (_p, o) => {
      const e = o as Enemy;
      if (e.kind !== 'nebbia') return this.hurt(e.x, (BIG.includes(e.kind) ? 2 : 1) + (difficulty() === 2 ? 1 : 0));
      // the grey mist does not hurt: it whispers, and the magic grows heavy
      this.energy = Math.max(0, this.energy - 0.6);
      this.toastOnce('mist', t('mistWhisper'), 6000, '#b8b4c8');
    });
    this.physics.add.overlap(this.player, this.enemyShots, (_p, s) => {
      (s as Phaser.GameObjects.Image).destroy();
      this.hurt((s as Phaser.GameObjects.Image).x);
    });
    this.physics.add.overlap(this.player, this.pickups, (_p, o) => this.collect(o as Phaser.Physics.Arcade.Image));
  }

  // ------------------------------------------------------------------ loop
  update(_time: number, delta: number): void {
    const dt = (Math.min(delta, 50) / 1000) * (this.wheel || this.formWheel?.open ? 0.2 : 1);
    const k = this.keys;
    const held = {
      left: k.LEFT.isDown || k.A.isDown || pad.left,
      right: k.RIGHT.isDown || k.D.isDown || pad.right,
      jump: k.UP.isDown || k.W.isDown || k.SPACE.isDown || pad.jump,
      down: k.DOWN.isDown || k.S.isDown || pad.down,
      fire: k.X.isDown || k.J.isDown || pad.fire,
      // the controller's Y and B: the second and third magic buttons
      fire2: k.V.isDown,
      fire3: k.B.isDown,
      talk: k.Z.isDown || k.K.isDown || k.E.isDown || pad.talk,
      carpet: k.C.isDown || pad.carpet,
      cycle: k.Q.isDown || pad.cycle,
      morph: k.F.isDown || pad.morph,
    };
    this.aimUp = k.SHIFT.isDown || pad.aim || stick.y < -0.6;
    // the bees: near a hive the Swarm joins your spells, away from it it leaves them
    if (this.magicOn && !this.busy) {
      const bees = this.swarmHere();
      if (bees) this.toastOnce('beesHere', t('beesHere'), 600000, '#ffe27a');
      else if (this.selected === 'swarm') this.selected = 'spark';
    }
    const pressed = {
      jump: held.jump && !this.prev.jump,
      fire: held.fire && !this.prev.fire,
      released: !held.fire && this.prev.fire,
      fire2: held.fire2 && !this.prev.fire2,
      fire3: held.fire3 && !this.prev.fire3,
      talk: held.talk && !this.prev.talk,
      carpet: held.carpet && !this.prev.carpet,
      cycle: held.cycle && !this.prev.cycle,
      morph: held.morph && !this.prev.morph,
    };
    this.prev = { jump: held.jump, fire: held.fire, fire2: held.fire2, fire3: held.fire3, talk: held.talk, carpet: held.carpet, cycle: held.cycle, morph: held.morph };
    if (!this.busy && !this.wheel && (this.formWheel || pressed.morph)) {
      this.updateFormWheel(Math.min(delta, 50) / 1000, held.morph); // real time, not slowed
      // while the wheel of shapes is open the hero stands still
      if (this.formWheel?.open) {
        for (const key of Object.keys(held) as (keyof typeof held)[]) held[key] = false;
        for (const key of Object.keys(pressed) as (keyof typeof pressed)[]) pressed[key] = false;
      }
    }
    if (this.form) {
      // an animal casts no spells: to use magic, be yourself again
      if (pressed.fire || pressed.fire2 || pressed.fire3 || pressed.carpet || pressed.cycle) this.toastOnce('formNoMagic', t('formNoMagic'), 2500, '#9fffb0');
      held.fire = held.fire2 = held.fire3 = held.carpet = held.cycle = false;
      pressed.fire = pressed.fire2 = pressed.fire3 = pressed.released = pressed.carpet = pressed.cycle = false;
    }
    // number keys pick a spell from the bar
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'ZERO'].forEach((name, i) => {
      if (Phaser.Input.Keyboard.JustDown(k[name])) {
        this.closeWheel();
        this.selectSlot(i);
      }
    });
    // the spell wheel: everything slows down while you choose, and the hero stands still
    if (!this.busy && (this.wheel || pressed.cycle)) {
      const wasOpen = !!this.wheel;
      this.updateWheel(Math.min(delta, 50) / 1000, held.cycle, pressed); // real time, not slowed
      // the key that confirms the choice does not also cast, jump or move
      if (this.wheel || wasOpen) {
        for (const key of Object.keys(held) as (keyof typeof held)[]) held[key] = false;
        for (const key of Object.keys(pressed) as (keyof typeof pressed)[]) pressed[key] = false;
      }
    }
    this.padCast(held, pressed);
    // controller: where the speech bubble shows, A talks instead of jumping
    if (lastDevice === 'gamepad' && pressed.jump && this.talkBubble.visible && !this.busy) {
      pressed.jump = false;
      pressed.talk = true;
    }

    this.updateColor(dt);
    this.updateLumi(dt);
    this.updateDark(this.bright.worldView.x, this.bright.worldView.y);
    if (this.busy) {
      this.player.setVelocityX(0);
      if ((this.player.body as Phaser.Physics.Arcade.Body).blocked.down) this.player.play('hero-idle', true);
      this.updateAura();
      return;
    }
    this.updateEnemies(dt);
    this.updateBolts(dt);
    this.updateSpells(dt);
    this.updateFire(dt);
    this.updatePlayer(dt, held, pressed);
    this.updateAllies(dt);
    this.updateNpcs(pressed.talk);
    this.updateGates();
    this.updateTriggers();
    this.updateIdeas(dt);
    this.updateCheckpoints();
    this.updatePools();
    this.updatePlaces(dt);
    this.updateAura();
    if (this.exit && this.exitActive && Math.abs(this.player.x - this.exit.x) < 12 && Math.abs(this.player.y - this.exit.y) < 30) this.completeLevel();
    this.updateDoors();
  }

  private updatePlayer(
    dt: number,
    held: { left: boolean; right: boolean; jump: boolean; down: boolean; fire: boolean },
    pressed: { jump: boolean; fire: boolean; released: boolean; carpet: boolean; cycle: boolean },
  ): void {
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    const onGround = b.blocked.down;
    this.invuln = Math.max(0, this.invuln - dt);
    this.fireCd -= dt;
    this.castT -= dt;
    this.coyote = onGround ? 0.1 : this.coyote - dt;
    this.jumpBuf = pressed.jump ? 0.13 : this.jumpBuf - dt;
    if (this.magicOn && !this.flying) this.energy = Math.min(100, this.energy + dt * REGEN[difficulty()] * (1 + 0.06 * (heroLevel() - 1)) * (hasGift('drop') ? 1.6 : 1));

    if (pressed.carpet) this.toggleCarpet();

    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
    if (dir !== 0) this.facing = dir;
    const hurtLock = this.invuln > 1.0;
    if (!hurtLock) {
      const accel = onGround ? 16 : this.swimming ? 5 : 9;
      const mud = this.inMud(p.x, b.bottom) ? 0.5 : 1;
      const speed = (this.flying ? RUN * 1.3 : this.swimming ? RUN * (this.boostT > 0 || this.way() === 'swim' ? 1.4 : 0.72) : this.way() === 'swim' ? RUN * 0.6 : RUN) * mud;
      // a strong wind carries whoever is off the ground with it (to the left, like everything it blows); a glide drifts a little that way too
      const gust = !onGround && this.time.now - this.liftAt > 150 && this.inWind() ? WIND_PUSH : this.glideT > 0 ? 25 : 0;
      b.velocity.x += (dir * speed - gust - b.velocity.x) * Math.min(1, dt * accel);
    }
    if (this.flying) {
      // on the carpet: up and down steer, magic drains while flying
      this.energy -= SPELLS.carpet.cost * dt;
      const vy = held.jump ? -120 : held.down ? 120 : Math.sin(this.time.now / 260) * 14;
      b.velocity.y += (vy - b.velocity.y) * Math.min(1, dt * 6);
      if (this.energy <= 0) {
        this.energy = 0;
        this.land();
        this.toastOnce('energy', t('noEnergy'), 2000, '#d8b4ff');
      }
      if (this.inWind()) {
        this.land();
        this.toastOnce('windy', t('windy'), 3500, '#ffd9a0');
      }
      // the people with you ride behind you: the carpet grows to make room for them
      const seats = this.carpetSeats();
      if (this.carpet.anims.currentAnim?.key !== `carpet-wave${seats}`) this.carpet.play(`carpet-wave${seats}`);
      this.carpet.setPosition(p.x - this.facing * seats * CARPET_SEAT * 0.5, p.y + 14).setFlipX(this.facing < 0);
      if (Math.random() < 0.6) this.trailFx.emitParticleAt(p.x - this.facing * (14 + seats * CARPET_SEAT), p.y + 15, 1);
      this.jumpBuf = 0;
    }
    const climbing = this.updateClimb(held, dir, onGround);
    this.updateSwim(dt, held, pressed);
    if (this.glideT > 0) {
      // carried by the Breeze: you come down slowly, like a leaf
      this.glideT -= dt;
      if (onGround || this.swimming || climbing) this.glideT = 0;
      else if (b.velocity.y > 50) b.velocity.y = 50;
    }
    if (this.jumpBuf > 0 && this.coyote > 0 && !this.flying && !climbing) {
      b.velocity.y = -this.jumpV();
      this.coyote = 0;
      this.jumpBuf = 0;
      sfx.jump();
      this.puff.explode(5, p.x, p.y + 15);
      this.trailFx.explode(8, p.x, p.y + 14);
    } else if (this.jumpBuf > 0 && !onGround && this.way() === 'fly' && this.flaps < 5 && !this.swimming) {
      // a beat of wings in mid-air
      b.velocity.y = -235;
      this.flaps++;
      this.jumpBuf = 0;
      sfx.jump();
      this.puff.explode(3, p.x, p.y + 8);
    } else if (this.jumpBuf > 0 && !onGround && !this.jumped2 && !this.flying && !climbing && !this.swimming && !this.form && hasGift('acorn')) {
      // the Ancient Acorn: one more jump in mid-air
      b.velocity.y = -this.jumpV() * 0.88;
      this.jumped2 = true;
      this.jumpBuf = 0;
      sfx.jump();
      this.sparks.explode(8, p.x, p.y + 14);
      this.shock(p.x, p.y + 14, 0xfff2a8, 0.9);
    }
    if (onGround || climbing || this.swimming) this.jumped2 = false;
    // stardust at your feet: when you run, and a little burst when you land
    if (onGround && !this.flying) {
      if (Math.abs(b.velocity.x) > 60 && Math.random() < 0.3) this.trailFx.emitParticleAt(p.x - this.facing * 4, p.y + 15, 1);
      if (this.airborne) this.trailFx.explode(10, p.x, p.y + 15);
    }
    this.airborne = !onGround && !this.flying && !climbing;
    if (!held.jump && b.velocity.y < -140 && this.glideT <= 0) b.velocity.y = -140; // short hop when released early

    // magic: X casts the chosen spell. Held, it gathers strength: Spark and Rain go out stronger, the Swarm is called
    const sel = this.selected;
    const chargeable = this.magicOn && (sel === 'spark' || sel === 'rain' || sel === 'swarm');
    if (pressed.fire) {
      this.armed = true;
      if (!(this.magicOn && sel === 'rain')) this.castPressed(); // the rain waits for the release, to know how strong
    }
    if (held.fire && chargeable && this.armed) {
      this.charge += dt;
      if (this.charge >= this.chargeTime() && !this.chargeReady) {
        this.chargeReady = true;
        this.sparks.explode(12, p.x + this.facing * 8, p.y - 4);
        this.shock(p.x, p.y, SPELLS[sel].color, 1);
        sfx.pickup();
      }
    }
    if (pressed.released) {
      const strong = chargeable && this.charge >= this.chargeTime();
      if (this.armed && this.magicOn) {
        if (sel === 'swarm') {
          if (strong) this.castSwarm();
          else this.toastOnce('holdSwarm', t('holdSwarm'), 2500, '#ffe27a');
        } else if (sel === 'rain') this.castRain(strong);
        else if (sel === 'spark' && strong) this.shoot(true);
      }
      this.charge = 0;
      this.chargeReady = false;
      this.armed = false;
    }

    p.setFlipX(this.facing < 0);
    if (p.anims.isPaused) p.anims.resume();
    // after a real fall the knees give for a moment
    if (onGround) {
      if (this.airT > 0.3) this.landT = 0.12;
      this.airT = 0;
    } else if (!climbing && !this.flying && !this.swimming) this.airT += dt;
    this.landT = Math.max(0, this.landT - dt);
    if (hurtLock) p.play('hero-hurt', true);
    else if (this.castT > 0 || this.chargeReady) p.play('hero-cast', true);
    else if (this.flying) p.play('hero-idle', true);
    else if (climbing) {
      // hand over hand while moving; holding still, the pose is kept
      p.play('hero-climb', true);
      if (!b.velocity.y) p.anims.pause();
    } else if (!onGround) p.play(b.velocity.y < -90 ? 'hero-jump' : b.velocity.y < 90 ? 'hero-apex' : 'hero-fall', true);
    else if (this.landT > 0 && Math.abs(b.velocity.x) < 60) p.play('hero-land', true);
    else if (Math.abs(b.velocity.x) > 20) p.play('hero-run', true);
    else p.play('hero-idle', true);
    p.setAlpha(this.invuln > 0 ? (Math.floor(this.invuln * 20) % 2 ? 0.4 : 1) : 1);
    this.updateForm(dt, held, onGround);

    // trail used by the people who follow you
    const last = this.trail[this.trail.length - 1];
    if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 2.2) {
      this.trail.push({ x: p.x, y: p.y, flip: p.flipX });
      if (this.trail.length > 600) this.trail.shift();
    }

    if (p.y > this.worldH + 30) {
      this.hp--;
      rumbleNow(0.8, 220);
      sfx.hurt();
      this.respawn();
    }
  }

  private updateAura(): void {
    const p = this.player;
    this.aura.setPosition(p.x, p.y - 2);
    const tm = this.time.now / 1000;
    this.orbiters.forEach((o, i) => {
      const a = tm * 3 + i * Math.PI;
      o.setPosition(p.x + Math.cos(a) * 13, p.y - 4 + Math.sin(a) * 5).setDepth(Math.sin(a) > 0 ? 8 : 6);
      o.setVisible(this.magicOn).setScale(0.6 + Math.sin(tm * 9 + i) * 0.25);
    });
    // the aura swells and turns golden while the swarm is being called
    const c = Math.min(1, this.charge / SWARM_CHARGE);
    this.aura.setScale(0.9 + Math.sin(this.time.now / 200) * 0.06 + c * 0.5);
    if (this.magicOn) this.aura.setTint(c > 0.25 ? SPELLS[this.selected].color : 0x7ad7ff);
  }

  private updateLumi(dt: number): void {
    const p = this.player;
    const tx = p.x - this.facing * 18;
    const ty = p.y - 26 + Math.sin(this.time.now / 300) * 3;
    this.lumi.x += (tx - this.lumi.x) * Math.min(1, dt * 4);
    this.lumi.y += (ty - this.lumi.y) * Math.min(1, dt * 4);
    this.lumi.setFlipX(this.facing < 0);
    this.lumiGlow.setPosition(this.lumi.x, this.lumi.y);
    this.updateAim();
    this.updateKeepers();
    // at a stretch only an animal's way of moving gets past, Lumi says so
    const pc = Math.floor(p.x / TILE);
    if (!this.form && this.def.trials?.some(([a, b]) => pc >= a && pc <= b)) this.toastOnce('trial', t('trialHint'), 4500, '#9fffb0');
    // a thread of light behind her when she flies fast
    if (Math.hypot(tx - this.lumi.x, ty - this.lumi.y) > 5 && Math.random() < dt * 28) this.lumiTrail.emitParticleAt(this.lumi.x, this.lumi.y + 2, 1);
  }

  private updateColor(dt: number): void {
    const all = Math.min(1, this.score / (this.scoreTotal * 0.8));
    // colour comes back where you healed: the stretch you stand in counts most, the whole place a little
    const target = this.finished ? 1 : 0.02 + 0.98 * Math.min(1, 0.65 * this.healedAt(this.player.x, all) + 0.35 * all + (all >= 1 ? 1 : 0));
    const pct = Math.max(this.pct, Math.round(Math.min(1, this.score / this.scoreTotal) * 100));
    if (pct !== this.pct) {
      this.pct = pct;
      (world().pct ??= {})[this.def.id] = pct;
      persist();
    }
    this.color += (target - this.color) * Math.min(1, dt * 1.5);
    this.updateStorm(dt);
    this.updateScene(dt);
    this.updateStuck();
    this.updateCubs();
    this.motes.frequency = 420 - this.color * 360;
    // the music: the shadow rises as monsters come near (a boss fills it), the magic grows with the colour
    let near = 0;
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (!e.active) continue;
      const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
      near = Math.max(near, e.boss ? 1.3 - d / 400 : 1 - d / 220);
    }
    music.mix(Math.min(1, near) * (1 - 0.6 * this.color) + 0.15 * (1 - this.color), this.color);
    const now = this.time.now / 1000;
    for (const b of this.blooms) {
      const a = (0.12 + 0.88 * this.color) * (0.75 + 0.25 * Math.sin(now * 2 + (b.getData('ph') as number)));
      b.setAlpha(0.35 + 0.65 * this.color);
      (b.getData('glow') as Phaser.GameObjects.Image).setAlpha(a);
    }
    // waterfalls run dark with oil until the world heals
    const water = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0x3a2e3a),
      Phaser.Display.Color.ValueToColor(0xffffff),
      100,
      Math.round(this.color * 100),
    );
    for (const f of this.falls) {
      f.tilePositionY -= dt * 90;
      f.setTint(Phaser.Display.Color.GetColor(water.r, water.g, water.b));
    }
    if (this.cm) {
      this.cm.reset();
      // grey, dim and washed out where the Shadow is: the colour, the light and the contrast come back together
      this.cm.saturate(this.color - 1);
      this.cm.contrast(-0.4 * (1 - this.color), true);
      this.cm.brightness(0.62 + 0.38 * this.color, true);
    }
  }

  /**
   * What the weather does to a grey place, now and then: a great swell on the sea, streets that flood, ice that
   * drips and breaks off, dust that whirls. Each is also in your way if it catches you (it pushes, slows or stings,
   * and you can always get out of it: higher ground, a step aside). It all stops as the place heals.
   */
  private updateScene(dt: number): void {
    const g = this.outdoor ? Phaser.Math.Clamp(1 - (this.color - 0.14) / 0.55, 0, 1) : 0;
    const kind = this.theme.kind;
    const v = this.cameras.main.worldView;
    if (this.sweepT > 0) {
      this.sweepT -= dt;
      if (this.swimming && !(this.player.body as Phaser.Physics.Arcade.Body).blocked.left) this.player.x -= 230 * dt;
    }
    if (this.flood) {
      // the water comes up over the street and drains away again
      const f = this.flood;
      f.t += dt;
      const y = f.y + 26 - 46 * Math.sin(Math.min(1, f.t / 8) * Math.PI);
      const p = this.player;
      if (p.y + 14 > y + 6 && p.y < f.y + 24 && !this.flying && !this.busy) {
        // knee-deep: the current drags you to the left, and running against it is slow. Higher ground is dry.
        const b = p.body as Phaser.Physics.Arcade.Body;
        if (!b.blocked.left) p.x -= 34 * dt;
        b.velocity.x *= 1 - Math.min(1, dt * 5);
        this.toastOnce('floodHit', t('floodHit'), 5000, '#9fe0ff');
      }
      f.g.clear().fillStyle(0x4a7aa8, 0.5).fillRect(v.x - 8, y, v.width + 16, Math.max(0, f.y + 2 - y));
      for (let x = Math.floor(v.x / 24) * 24; x < v.right; x += 24) f.g.fillStyle(0xcfe8ff, 0.7).fillRect(x + ((f.t * 14) % 24), y, 9, 1);
      if (f.t >= 8) {
        f.g.destroy();
        this.flood = undefined;
      }
    }
    // the ice melts: drops fall all the time, faster the greyer the place
    if (kind === 'arctic' && g > 0.3 && Math.random() < dt * 9 * g) {
      this.sceneFx ??= this.world(
        this.add.particles(0, 0, 'streak', { speedY: { min: 170, max: 250 }, lifespan: 1100, scaleY: 0.7, alpha: { start: 0.85, end: 0 }, tint: 0xcfefff, emitting: false }),
      ).setDepth(20);
      this.sceneFx.emitParticleAt(v.x + Math.random() * v.width, v.y + Math.random() * 70, 1);
    }
    this.sceneT -= dt;
    if (g < 0.3 || this.sceneT > 0 || this.busy || this.finished) return;
    this.sceneT = 13 + Math.random() * 12;
    const sea = this.sea;
    if (sea && sea.y > v.y + 40 && sea.y < v.bottom && sea.spans.some(([a, b]) => b > v.x && a < v.right)) {
      // a great swell rolls in on the wind, from the right
      if (!this.textures.exists('swell')) {
        const gr = this.make.graphics({}, false);
        const top = (x: number) => 54 - 50 * Math.sin((x / 200) * Math.PI) ** 1.6;
        gr.fillStyle(0x3f6f98, 1).beginPath().moveTo(0, 56);
        for (let x = 0; x <= 200; x += 4) gr.lineTo(x, top(x));
        gr.lineTo(200, 56).closePath().fillPath();
        gr.fillStyle(0x2c5278, 1).beginPath().moveTo(90, 56);
        for (let x = 90; x <= 200; x += 4) gr.lineTo(x, top(x) + 10);
        gr.lineTo(200, 56).closePath().fillPath();
        for (let x = 20; x <= 120; x += 4) gr.fillStyle(0xeaf6ff, 0.95).fillRect(x, top(x) - 1, 4, x > 50 && x < 100 ? 3 : 2); // foam on the crest
        gr.generateTexture('swell', 200, 56);
        gr.destroy();
      }
      const img = this.glowy(this.add.image(v.right + 110, sea.y + 3, 'swell').setOrigin(0.5, 1).setDepth(6).setAlpha(0.8).setScale(1, 0.6));
      let hit = false;
      this.tweens.add({
        targets: img,
        x: v.x - 120,
        duration: 4200,
        onUpdate: () => {
          // it throws back whoever is in the water or low on the shore as it passes; from higher up you watch it go by
          const p = this.player;
          if (hit || this.busy || this.flying || Math.abs(p.x - img.x) > 46 || p.y < sea.y - 38 * img.scaleY || p.y > sea.y + 30) return;
          hit = true;
          if (this.climbing) {
            this.climbing = undefined;
            (p.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
          }
          (p.body as Phaser.Physics.Arcade.Body).setVelocity(-300, -190);
          this.sweepT = 0.55; // a swimmer steers its own speed: the water carries it all the same
          this.shake = Math.max(this.shake, 3);
          this.toastOnce('swellHit', t('swellHit'), 5000, '#9fe0ff');
        },
        onComplete: () => img.destroy(),
      });
      this.tweens.add({ targets: img, scaleY: 1.15, duration: 2100, yoyo: true, ease: 'Sine.inOut' });
      sfx.gust();
    } else if ((kind === 'coast' || kind === 'ruins' || kind === 'oldtown') && !this.swimming && !this.flood) {
      // like the sea, the water keeps its colour in a grey place
      this.flood = { g: this.glowy(this.add.graphics().setDepth(8)), y: this.safe.y + 14, t: 0 };
      sfx.gust();
    } else if (kind === 'savanna' || kind === 'desert') {
      // a whirl of dust crosses the plain
      this.sceneFx ??= this.glowy(
        this.add.particles(0, 0, 'dot', { speedX: { min: -70, max: 30 }, speedY: { min: -90, max: -20 }, scale: { min: 1, max: 2.4 }, lifespan: { min: 500, max: 900 }, alpha: { start: 0.7, end: 0 }, tint: [0xc8a070, 0xa88458, 0xe0c090], emitting: false }),
      ).setDepth(8);
      const y0 = this.safe.y + 12;
      const x0 = v.right + 20;
      let hit = false;
      for (let k = 0; k < 90; k++)
        this.time.delayedCall(k * 35, () => {
          const h = Math.random();
          const p = this.player;
          if (!hit && !this.busy && !this.flying && Math.abs(p.x - (x0 - k * 6.5)) < 12 && p.y > y0 - 80 && p.y < y0 + 10) {
            // caught in it: it spins you back and blows some of your magic away. Jump over it, or let it pass above you.
            hit = true;
            (p.body as Phaser.Physics.Arcade.Body).setVelocity(-220, -150);
            this.energy = Math.max(0, this.energy - 20);
            this.toastOnce('dustHit', t('dustHit'), 5000, '#e0c090');
          }
          for (const q of [h, (h * 7) % 1, (h * 13) % 1]) this.sceneFx?.emitParticleAt(x0 - k * 6.5 + Math.sin(k / 3 + q * 6) * (4 + q * 16), y0 - q * 70, 1);
        });
      sfx.gust();
    } else if (kind === 'arctic') {
      // a shard of melting ice breaks off above: drops warn of it, then it falls where you were heading
      const p = this.player;
      const x = p.x + this.facing * 46 + (Math.random() - 0.5) * 30;
      const ground = this.groundBelow(x, v.y + 20);
      for (let k = 0; k < 8; k++) this.time.delayedCall(k * 110, () => this.sceneFx?.emitParticleAt(x + (Math.random() - 0.5) * 6, v.y + 4, 1));
      this.time.delayedCall(950, () => {
        if (this.finished) return;
        const ice = this.world(this.add.triangle(x, this.cameras.main.worldView.y - 14, 0, 0, 10, 0, 5, 22, 0xdff4ff).setDepth(9));
        let hit = false;
        this.tweens.add({
          targets: ice,
          y: ground - 10,
          duration: 620,
          ease: 'Quad.in',
          onUpdate: () => {
            if (hit || Math.abs(p.x - ice.x) > 11 || Math.abs(p.y - ice.y) > 20) return;
            hit = true;
            this.hurt(ice.x, 1);
            this.toastOnce('iceHit', t('iceHit'), 5000, '#cfefff');
          },
          onComplete: () => {
            this.sparks.explode(10, ice.x, ice.y + 8);
            ice.destroy();
          },
        });
      });
    }
  }

  /** The storm is as strong as the place is grey: it thins out, and the thunder moves away, as the colour comes back. */
  private updateStorm(dt: number): void {
    const g = this.outdoor ? Phaser.Math.Clamp(1 - (this.color - 0.14) / 0.55, 0, 1) : 0;
    this.stormClouds.forEach((c, i) => c.setAlpha(g * (i ? 0.92 : 0.8)));
    if (this.stormRain) {
      this.stormRain.emitting = g > 0.3;
      this.stormRain.frequency = 70 - 46 * g;
    }
    this.gustT -= dt;
    if (g > 0.3 && this.gustT <= 0) {
      this.gustT = 9 + Math.random() * 9;
      this.gustFx ??= this.world(
        this.add.particles(0, 0, 'dot', {
          speedX: { min: -520, max: -300 },
          speedY: { min: -40, max: 70 },
          scaleX: { min: 2, max: 9 },
          scaleY: { min: 0.6, max: 1.6 },
          rotate: { min: 0, max: 360 },
          lifespan: { min: 900, max: 1500 },
          alpha: { start: 0.75, end: 0 },
          tint: [0x3a3440, 0x5a5460, 0x2a2630, 0x8a8490],
          emitting: false,
        }),
      ).setDepth(30);
      for (let k = 0; k < 46; k++)
        this.time.delayedCall(k * 28, () => this.gustFx?.emitParticleAt(this.camX + VIEW_W + 10 + Math.random() * 40, this.camY + 10 + Math.random() * (VIEW_H - 40), 1));
      sfx.gust();
    }
    this.stormT -= dt;
    if (g < 0.4 || this.stormT > 0) return;
    this.stormT = (4 + Math.random() * 8) / g;
    // lightning inside the clouds, somewhere over the view, and its thunder a moment later
    const x = this.camX + 40 + Math.random() * (VIEW_W - 80);
    const y0 = this.camY;
    this.skyFlash.setPosition(x, y0 + 30).setAlpha(0.4 + 0.5 * g);
    this.tweens.add({ targets: this.skyFlash, alpha: 0.15, duration: 90, yoyo: true, repeat: 2, hold: 50, onComplete: () => this.skyFlash.setAlpha(0) });
    // the bolt comes out under the clouds: a glow around a white core, flickering twice
    const pts: [number, number][] = [[x, y0 + 8]];
    const end = y0 + 80 + Math.random() * 60;
    while (pts[pts.length - 1][1] < end) {
      const [px, py] = pts[pts.length - 1];
      pts.push([px + (Math.random() - 0.5) * 18, py + 5 + Math.random() * 9]);
    }
    const b = this.skyBolt.clear().setAlpha(1);
    for (const [w, c, a] of [[5, 0xb8c8ff, 0.4], [2, 0xffffff, 1]] as [number, number, number][]) {
      b.lineStyle(w, c, a).beginPath().moveTo(pts[0][0], pts[0][1]);
      for (const [px, py] of pts.slice(1)) b.lineTo(px, py);
      b.strokePath();
    }
    this.tweens.add({ targets: b, alpha: 0.2, duration: 70, delay: 120, yoyo: true, repeat: 1, onComplete: () => b.clear() });
    this.time.delayedCall(350 + Math.random() * 500, () => !this.finished && sfx.thunder(0.3 + 0.35 * g));
  }

  private updateCamera(snap: boolean): void {
    if (!this.player) return;
    // The view helps the player. On a touch screen the buttons cover the bottom corners, so the hero stands
    // higher on the screen and the view looks further ahead; in a long fall it looks down to show the landing.
    const touch = touchControls();
    const vy = (this.player.body as Phaser.Physics.Arcade.Body).velocity.y;
    const down = this.flying ? 0 : Phaser.Math.Clamp((vy - 300) * 0.4, 0, 70);
    const tx = Phaser.Math.Clamp(this.player.x - VIEW_W / 2 + this.facing * (touch ? 64 : 40), 0, this.worldW - VIEW_W);
    const ty = Phaser.Math.Clamp(this.player.y - VIEW_H * (touch ? 0.5 : 0.62) + down, 0, this.worldH - VIEW_H + (touch ? UNDER : 0));
    this.camX = snap ? tx : this.camX + (tx - this.camX) * 0.1;
    this.camY = snap ? ty : this.camY + (ty - this.camY) * 0.1;
    // a new jolt (the ground trembles, a hit, a great one turned back): the phone or the controller feels it
    if (this.shake > this.shakeFelt + 0.5) rumbleNow(Math.min(1, this.shake / 10), 60 + this.shake * 25);
    this.shake = Math.max(0, this.shake - 0.4);
    this.shakeFelt = this.shake;
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;
    const L = Math.round(this.camX + sx);
    const T = Math.round(this.camY + sy);
    const offX = (this.cameras.main.width - VIEW_W) / 2;
    const offY = (this.cameras.main.height - VIEW_H) / 2;
    for (const c of [this.cameras.main, this.bright]) c.setScroll(L - offX, T - offY);
    this.sky.setPosition(L, T);
    const sec = this.time.now / 1000;
    for (const h of this.halo) h.setPosition(L + (h.getData('at') as number[])[0], T + (h.getData('at') as number[])[1]);
    this.skyClouds.forEach((c, i) => (c.setPosition(L, T + 6 + i * 34).tilePositionX = L * (0.05 + i * 0.05) + sec * (3 + i * 5) + i * 170));
    // background layers sit on the horizon line, with a little vertical parallax: as you climb, the horizon sinks
    const climbed = this.worldH - VIEW_H - T;
    const by = Math.round(T - 51 + climbed * 0.5);
    this.far.setPosition(L, by).tilePositionX = L * 0.2;
    this.mid.setPosition(L, by).tilePositionX = L * 0.45;
    this.ash.setPosition(L, T);
    this.motes.setPosition(L, T);
    this.weather?.setPosition(L, T);
    this.stormRain?.setPosition(L, T);
    this.stormClouds.forEach((c, i) => (c.setPosition(L, T - 30 - i * 16).tilePositionX = L * 0.12 + sec * (16 + i * 12) + i * 90));
    // fog drifts on its own and with the view; the foreground slides faster than the world
    const now = this.time.now / 1000;
    this.fogBack.setPosition(L, by + 150).tilePositionX = L * 0.5 + now * 6;
    this.fogFront.setPosition(L, T + VIEW_H - 46).tilePositionX = L * 1.1 + now * 10; // every drifting thing goes the way the wind blows: to the left
    this.near.setPosition(L, T).tilePositionX = L * 1.35;
    this.vignette.setPosition(L, T);
    for (const ray of this.rays) {
      const px = ray.getData('px') as number;
      const x = (((px - L * 0.3) % (VIEW_W + 160)) + VIEW_W + 160) % (VIEW_W + 160) - 80;
      ray.setPosition(L + x, T - 10).setAlpha((0.22 + 0.13 * Math.sin(now * 0.6 + (ray.getData('ph') as number))) * Math.max(0, (this.color - 0.35) / 0.65)); // sunbeams come back only as the world heals
    }
  }

  // ------------------------------------------------------------------ spells
  /** Spells in the bar, in order. When the magic is gone only the voice is left. */
  usableSpells(): SpellId[] {
    const swarm = this.swarmHere();
    return this.magicOn ? spellOrder().filter((id) => (id === 'swarm' ? swarm : this.known.includes(id))) : ['voice'];
  }

  /**
   * The Swarm belongs to the places where bees live: it can be called only near a hive. Where the bees must first
   * be woken (the buzzing potion of the marsh), also only while the potion lasts.
   */
  private swarmHere(): boolean {
    if (this.def.potion?.effect === 'swarm' && !this.known.includes('swarm')) return false;
    const p = this.player;
    return !!p && this.hives.some((h) => Math.abs(h.x - p.x) < 190 && Math.abs(h.y - p.y) < 130);
  }

  /** A spell chosen on purpose (a tap in the bar, the wheel): on touch it goes on the big magic button. */
  picked?: SpellId;

  /** Touch: a tap on a spell in the bar chooses it at once. */
  pickSpell(id: SpellId): void {
    this.chooseSpell(id);
    if (this.selected === id) this.picked = id;
  }

  chooseSpell(id: SpellId): void {
    if (this.busy || !this.usableSpells().includes(id)) return;
    this.closeWheel();
    this.selected = id;
    this.charge = 0;
    this.chargeReady = false;
  }

  /** Controller: the spell on Y (1) or B (2). Put there with the wheel; otherwise the next ones in order after X's. */
  padSpell(slot: 1 | 2): SpellId | undefined {
    const list = this.usableSpells();
    const mine = (i: 1 | 2): SpellId | undefined => {
      const id = save.padSpells?.[i - 1];
      return id && list.includes(id) && id !== this.selected ? id : undefined;
    };
    const y = mine(1) ?? list.find((id) => id !== this.selected && id !== mine(2));
    if (slot === 1) return y;
    const b = mine(2);
    return b && b !== y ? b : list.find((id) => id !== this.selected && id !== y);
  }

  /** The controller button a spell is on, if any. */
  padButtonOf(id: SpellId): string {
    if (id === this.selected) return 'X';
    return id === this.padSpell(1) ? 'Y' : id === this.padSpell(2) ? 'B' : '';
  }

  /** Controller: puts the spell aimed on the wheel on Y or B; where it was on another button, the two change places. */
  private assignPad(slot: 1 | 2): void {
    const id = this.wheel && this.usableSpells()[this.wheel.sel];
    if (!id) return;
    const now = [this.padSpell(1) ?? null, this.padSpell(2) ?? null];
    const next = [...now];
    const other = slot === 1 ? 1 : 0;
    if (now[other] === id) next[other] = now[slot - 1];
    if (this.selected === id && now[slot - 1]) this.selected = now[slot - 1]!;
    next[slot - 1] = id;
    save.padSpells = next;
    persist();
    this.sparks.explode(10, this.player.x, this.player.y - 6);
    sfx.pickup();
    this.closeWheel();
  }

  /**
   * Controller: Y and B cast the spells on them the way X casts the chosen one (held, released, charged): while
   * one is down its spell stands in for the chosen one, which comes back the frame after it is let go.
   */
  private padCast(
    held: { fire: boolean; fire2: boolean; fire3: boolean },
    pressed: { fire: boolean; released: boolean; fire2: boolean; fire3: boolean },
  ): void {
    if (this.altCast?.done) {
      if (this.usableSpells().includes(this.altCast.back)) this.selected = this.altCast.back;
      this.altCast = undefined;
      this.charge = 0;
      this.chargeReady = false;
    }
    if (this.wheel || this.busy) return;
    if (!this.altCast && !held.fire && (pressed.fire2 || pressed.fire3)) {
      const slot = pressed.fire2 ? 1 : 2;
      const id = this.padSpell(slot);
      if (!id) return;
      this.altCast = { slot, back: this.selected };
      this.selected = id;
      this.charge = 0;
      this.chargeReady = false;
    }
    const a = this.altCast;
    if (!a) return;
    const down = a.slot === 1 ? held.fire2 : held.fire3;
    pressed.fire = a.slot === 1 ? pressed.fire2 : pressed.fire3;
    pressed.released = !down;
    held.fire = down;
    if (!down) a.done = true;
  }

  /** Keyboard: each number key casts its spell right away (and makes it the chosen one for X). */
  private selectSlot(i: number): void {
    const list = this.usableSpells();
    if (i >= list.length || this.busy) return;
    this.selected = list[i];
    if (this.selected === 'swarm') {
      if (this.magicOn) this.castSwarm();
    } else this.castPressed();
  }

  private updateWheel(
    dt: number,
    cycleHeld: boolean,
    pressed: { fire: boolean; fire2: boolean; fire3: boolean; cycle: boolean; jump: boolean },
  ): void {
    const list = this.usableSpells();
    if (!this.wheel) {
      if (list.length < 2) return;
      this.wheel = { sel: Math.max(0, list.indexOf(this.selected)), held: 0, sticky: false, moved: false };
      this.setSlowMotion(true);
      sfx.click();
      return;
    }
    const w = this.wheel;
    // aim: the gamepad stick points at a slice, arrows step from one to the next
    const k = this.keys;
    const jd = (...names: string[]) => names.some((n) => Phaser.Input.Keyboard.JustDown(k[n]));
    if (Math.hypot(stick.x, stick.y) > 0.5) this.aimWheel(Math.atan2(stick.y, stick.x));
    else if (jd('RIGHT', 'DOWN', 'D', 'S')) this.stepWheel(1);
    else if (jd('LEFT', 'UP', 'A', 'W')) this.stepWheel(-1);
    // controller: X, Y or B puts the aimed spell on that button, held wheel or not
    if (pressed.fire2 || pressed.fire3) return this.assignPad(pressed.fire2 ? 1 : 2);
    if (pressed.fire && !w.sticky) return this.closeWheel(true);
    if (cycleHeld && !w.sticky) {
      w.held += dt;
      return;
    }
    if (!w.sticky) {
      // a quick tap leaves the wheel open: choose calmly, then confirm
      if (w.held < 0.25 && !w.moved) w.sticky = true;
      else this.closeWheel(true);
      return;
    }
    if (pressed.fire || pressed.cycle || pressed.jump) this.closeWheel(true);
  }

  /** Points the wheel at the slice in direction `angle` (radians, 0 = right, clockwise; the first slice is on top). */
  aimWheel(angle: number): void {
    if (!this.wheel) return;
    const n = this.usableSpells().length;
    const a = (angle + Math.PI / 2 + Math.PI * 2) % (Math.PI * 2);
    const sel = Math.round(a / ((Math.PI * 2) / n)) % n;
    if (sel !== this.wheel.sel) sfx.click();
    this.wheel.sel = sel;
    this.wheel.moved = true;
  }

  private stepWheel(d: number): void {
    if (!this.wheel) return;
    const n = this.usableSpells().length;
    this.wheel.sel = (this.wheel.sel + d + n) % n;
    this.wheel.moved = true;
    sfx.click();
  }

  /** Closes the wheel; with `choose`, the aimed spell becomes the one X casts. */
  closeWheel(choose = false): void {
    if (!this.wheel) return;
    const list = this.usableSpells();
    if (choose && list[this.wheel.sel]) {
      this.selected = this.picked = list[this.wheel.sel];
      this.sparks.explode(10, this.player.x, this.player.y - 6);
      sfx.pickup();
    }
    this.wheel = undefined;
    this.formWheel = undefined;
    this.setSlowMotion(false);
  }

  private setSlowMotion(on: boolean): void {
    const f = on ? 0.2 : 1;
    this.time.timeScale = f;
    this.tweens.timeScale = f;
    this.physics.world.timeScale = 1 / f; // arcade: bigger is slower
    this.anims.globalTimeScale = f;
  }

  /** People with you make the magic stronger: +20% each, up to double. */
  /** How long the cast button is held for the great form of a spell: the Storm Plume halves it. */
  private chargeTime(): number {
    return SWARM_CHARGE * (hasGift('plume') ? 0.5 : 1);
  }
  power(): number {
    return this.magicOn ? 1 + 0.2 * Math.min(this.allies.length, 5) : 1;
  }

  /** When you cast, the people with you lend their light: a beam from each of them to you. */
  private chorus(): void {
    if (!this.allies.length || !this.magicOn) return;
    const p = this.player;
    const g = this.glowy(this.add.graphics().setDepth(9).setBlendMode('ADD'));
    for (const a of this.allies) {
      g.lineStyle(3, 0xfff2a8, 0.35).lineBetween(a.s.x, a.s.y - 4, p.x, p.y - 4);
      g.lineStyle(1, 0xffffff, 0.9).lineBetween(a.s.x, a.s.y - 4, p.x, p.y - 4);
      this.sparks.explode(3, a.s.x, a.s.y - 4);
      a.s.play(`${a.key}-cast`, true);
    }
    this.tweens.add({ targets: g, alpha: 0, duration: 350, onComplete: () => g.destroy() });
    this.toastOnce('powerTogether', t('powerTogether'), 60000, '#fff2a8');
  }

  /** A circle of light opens under the feet and sparks fly up: every spell is a little show. */
  /**
   * Corrente: a wave runs ahead of the hero. It washes walls of plastic away (seagrass grows where they stood),
   * pulls ghost nets off the animals, turns the Sacchetti back into clean water, and pushes you faster for a moment.
   */
  private castCurrent(): void {
    if (this.fireCd > 0 || !this.spend(SPELLS.current.cost)) return;
    this.fireCd = 0.45;
    this.castT = 0.3;
    this.boostT = 1.2;
    const p = this.player;
    const dir = this.facing;
    const reach = 150;
    const { x: px, y: py } = p;
    this.castFx(SPELLS.current.color);
    sfx.magic();
    const wave = this.glowy(this.add.image(px + dir * 10, py, 'glow').setBlendMode('ADD').setTint(0x7ae0ff).setScale(1.2, 0.6).setAlpha(0.9).setDepth(8));
    this.tweens.add({ targets: wave, x: px + dir * reach, scaleX: 2.6, alpha: 0, duration: 520, ease: 'Quad.out', onComplete: () => wave.destroy() });
    for (let i = 0; i < 14; i++) this.time.delayedCall(i * 30, () => this.bubbles.emitParticleAt(px + dir * i * 10, py + (Math.random() - 0.5) * 24, 2));
    const inReach = (x: number, y: number) => (x - px) * dir > -10 && (x - px) * dir < reach && Math.abs(y - py) < 48;
    let washed = 0;
    for (const o of this.debris.getChildren().slice()) {
      const d = o as Phaser.Physics.Arcade.Image;
      if (!inReach(d.x, d.y)) continue;
      // the whole wall goes, not just the piece in front: the current takes the column with it
      for (const o2 of this.debris.getChildren().slice()) {
        const d2 = o2 as Phaser.Physics.Arcade.Image;
        if (Math.abs(d2.x - d.x) < 2 && (d2.body as Phaser.Physics.Arcade.StaticBody).enable) washed += this.washDebris(d2, Math.abs(d2.x - px), dir);
      }
    }
    if (washed) {
      sfx.purify();
      this.award(PTS.pool, px + dir * 60, py - 20);
    }
    for (const a of this.stuck.slice()) if (a.by === 'current' && inReach(a.s.x, a.s.y)) this.freeAnimal(a);
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (e.active && e.kind !== 'cannon' && e.kind !== 'ombra' && inReach(e.x, e.y)) this.damage(e, 2, false);
    }
  }

  /** One piece of a plastic wall swept away; at the bottom of the wall, seagrass grows. Returns 1. */
  private washDebris(d: Phaser.Physics.Arcade.Image, dist: number, dir: number): number {
    (d.body as Phaser.Physics.Arcade.StaticBody).enable = false;
    this.time.delayedCall(dist * 2.5, () => {
      this.bubbles.emitParticleAt(d.x, d.y, 4);
      this.tweens.add({ targets: d, x: d.x + dir * 30, y: d.y - 10, alpha: 0, angle: dir * 40, duration: 700, onComplete: () => d.destroy() });
      const below = this.layer.getTileAtWorldXY(d.x, d.y + TILE);
      if (below && below.index > 0) {
        const g = this.glowy(this.add.image(d.x, d.y + 8, 'seagrass').setOrigin(0.5, 1).setDepth(3).setScale(1, 0));
        this.tweens.add({ targets: g, scaleY: 1, duration: 900, ease: 'Back.out', delay: 300 });
      }
    });
    return 1;
  }

  /**
   * The sea: deeper and darker going down, light falling slanted from the upper left, bubbles rising from the
   * bottom, a bright line where the air begins. An icy sea is paler and greyer.
   */
  private makeSea([a, b, row]: [number, number, number]): void {
    const x0 = a * TILE;
    const x1 = (b + 1) * TILE;
    const y = (row + this.nRows - ROWS) * TILE;
    // the water keeps its color even while the world is grey, and veils the sea bed and what lies on it
    const body = this.glowy(this.add.graphics().setDepth(-5));
    const surf = this.glowy(this.add.graphics().setDepth(6));
    this.sea = { spans: [[x0, x1]], y, body, surf };
    this.drawSea();
    this.tweens.add({ targets: surf, y: 1, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let x = x0 + 60; x < x1; x += 150 + Math.random() * 90) {
      const ray = this.glowy(this.add.image(x, y, 'glow').setOrigin(0.5, 0).setBlendMode('ADD').setTint(0x9fe0ff).setScale(0.35, 3.2).setAngle(-14).setAlpha(0.14).setDepth(-4));
      this.tweens.add({ targets: ray, alpha: 0.04, duration: 1800 + Math.random() * 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.glowy(
      this.add.particles(0, 0, 'dot', {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(x0, this.worldH - 80, x1 - x0, 40), quantity: 1 } as Phaser.Types.GameObjects.Particles.EmitZoneData,
        speedY: { min: -30, max: -14 },
        speedX: { min: -4, max: 4 },
        lifespan: { min: 2500, max: 5000 },
        scale: { start: 0.6, end: 1.2 },
        alpha: { start: 0.5, end: 0 },
        tint: 0xbff0ff,
        frequency: 90,
        deathZone: { type: 'onLeave', source: new Phaser.Geom.Rectangle(x0, y + 2, x1 - x0, this.worldH) } as Phaser.Types.GameObjects.Particles.DeathZoneObject,
      }),
    ).setDepth(-3);
    this.airBubble = this.glowy(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xbff0ff).setScale(0.55).setAlpha(0).setDepth(9));
  }

  private drawSea(): void {
    const sea = this.sea;
    if (!sea?.body || !sea.surf) return;
    const [x0, x1] = sea.spans[0];
    const [c0, c1] = this.def.cold ? [0x7ab0d8, 0x1a3a5a] : [0x3a9ad8, 0x0a3a6a];
    sea.body.clear().fillGradientStyle(c0, c0, c1, c1, 0.32, 0.32, 0.62, 0.62).fillRect(x0, sea.y, x1 - x0, this.worldH - sea.y);
    sea.surf.clear().fillStyle(0xbff0ff, 0.7).fillRect(x0, sea.y, x1 - x0, 1);
    sea.surf.fillStyle(0x7ad0f0, 0.35).fillRect(x0, sea.y + 1, x1 - x0, 2);
  }

  /** The storm surge: the sea climbs, slowly, up to the row the level says. */
  private startTide(): void {
    const sea = this.sea;
    const tide = this.def.tide;
    if (!sea || !tide) return;
    this.storm = true;
    this.waveT = 1;
    this.seaY0 = sea.y;
    const to = (tide.row + this.nRows - ROWS) * TILE;
    this.tideTarget = { y: sea.y };
    this.tweens.add({ targets: this.tideTarget, y: to, duration: 42000, ease: 'Sine.inOut', onUpdate: () => {
      if (!this.storm) return;
      sea.y = this.tideTarget.y;
      this.drawSea();
    } });
  }

  /** Waves roll in from the open sea, to the left; a mangrove breaks them. They push you back, they don't hurt. */
  private updateWaves(dt: number): void {
    const sea = this.sea;
    if (!sea || !this.def.waves || !this.storm) return;
    const [x0, x1] = sea.spans[0];
    this.waveT -= dt;
    if (this.waveT <= 0) {
      this.waveT = 3.4;
      const img = this.glowy(this.add.image(x1 - 8, sea.y - 6, 'glow').setBlendMode('ADD').setTint(0xe8f8ff).setScale(0.35, 0.9).setAlpha(0.85).setDepth(7));
      this.waveList.push({ img, x: x1 - 8 });
    }
    const p = this.player;
    for (const w of this.waveList.slice()) {
      w.x -= 150 * dt;
      w.img.setPosition(w.x, sea.y - 6);
      if (Math.random() < 0.6) this.bubbles.emitParticleAt(w.x + Math.random() * 8, sea.y - 4, 1);
      const breaker = this.trees.find((tr) => tr.kind === 'mangrove' && Math.abs(tr.x - w.x) < 10);
      if (breaker || w.x < x0) {
        if (breaker) {
          this.bubbles.explode(14, w.x, sea.y - 6);
          this.toastOnce('waveBroken', t('waveBroken'), 30000, '#9fffb0');
        }
        this.waveList.splice(this.waveList.indexOf(w), 1);
        this.tweens.add({ targets: w.img, alpha: 0, scaleY: 0.2, duration: 300, onComplete: () => w.img.destroy() });
        continue;
      }
      if (Math.abs(p.x - w.x) < 14 && p.y > sea.y - 44 && p.y < sea.y + 24 && !this.busy) {
        if (this.climbing) {
          this.climbing = undefined;
          (p.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
        }
        (p.body as Phaser.Physics.Arcade.Body).setVelocity(-300, -170);
        this.toastOnce('wave', t('waveHit'), 6000, '#9fe0ff');
        sfx.hit();
      }
    }
  }

  /** In orbit: between the rocks is the void, where you float and there is no air. A faint shimmer marks its edges. */
  private makeVoid(spans: [number, number][]): void {
    this.sea = { spans: spans.map(([a, b]) => [a * TILE, (b + 1) * TILE] as [number, number]), y: -1e5 };
    for (const [x0, x1] of this.sea.spans) {
      const g = this.glowy(this.add.graphics().setDepth(-5));
      g.fillStyle(0x8a7aff, 0.07).fillRect(x0, 0, x1 - x0, this.worldH);
      g.fillStyle(0xc8b8ff, 0.3).fillRect(x0, 0, 1, this.worldH).fillRect(x1 - 1, 0, 1, this.worldH);
      this.tweens.add({ targets: g, alpha: 0.5, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.airBubble = this.glowy(this.add.image(0, 0, 'glow').setBlendMode('ADD').setTint(0xd8c8ff).setScale(0.6).setAlpha(0).setDepth(9));
  }

  /** In the water (or the void): floating, swimming in every direction, breath (or warmth) running out. */
  private updateSwim(dt: number, held: { jump: boolean; down: boolean }, pressed: { jump: boolean }): void {
    const sea = this.sea;
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    const space = !!this.def.space;
    const breathing = this.potionT > 0 && this.def.potion?.effect === 'breath';
    this.boostT -= dt;
    this.swimming = !!sea && !this.flying && !this.climbing && sea.spans.some(([a, c]) => p.x > a && p.x < c) && p.y > sea.y - 4;
    // in the void there is no surface: all of it is without air
    this.underwater = this.swimming && (space || p.y > sea!.y + 8);
    b.setGravityY(this.swimming ? -(this.physics.world.gravity.y - 70) : 0);
    if (!sea) return;
    if (this.swimming) {
      const surf = sea.y;
      const atTop = !space && p.y < surf + 12;
      // still, you float slowly up and rest at the surface with your head out; to stay down, hold down. In space you hover.
      const vy = space ? (held.jump ? -100 : held.down ? 100 : 0) : held.down ? (this.way() === 'swim' || breathing ? 110 : 55) : atTop ? (surf + 4 - p.y) * 4 : held.jump ? -110 : -32;
      if (pressed.jump && atTop) {
        // from the surface a jump leaps out of the water, onto the shore
        b.velocity.y = -this.jumpV() * 0.9;
        this.bubbles.explode(8, p.x, surf);
        sfx.jump();
      } else b.velocity.y += (vy - b.velocity.y) * Math.min(1, dt * 5);
      this.jumpBuf = 0;
      this.coyote = 0;
      if (this.underwater && Math.random() < dt * 2.5) (space ? this.trailFx : this.bubbles).emitParticleAt(p.x + this.facing * 5, p.y - 8, 1);
    }
    const warm = this.potionT > 0 && this.def.potion?.effect === 'warm';
    this.chilled = !!this.def.cold && this.swimming && !warm;
    this.airBubble?.setPosition(p.x + this.facing * 2, p.y - 7).setAlpha(breathing && this.underwater ? 0.4 + Math.sin(this.time.now / 200) * 0.1 : 0);
    if ((this.underwater && !breathing && this.way() !== 'swim') || this.chilled) {
      const was = this.air;
      this.air -= this.chilled && !this.underwater ? dt * 0.625 : dt;
      const why = this.chilled ? 'cold' : space ? 'space' : 'air';
      if (was > 1.5 && this.air <= 1.5) this.ui.toast(t(`${why}Low`), '#9fe0ff');
      if (this.air <= 0) {
        // no harm: Lumi carries you back to where you last breathed (or stood on dry ground)
        this.air = AIR;
        this.sparks.explode(16, p.x, p.y);
        p.setPosition(this.lastAir.x, this.lastAir.y);
        b.setVelocity(0, 0);
        this.sparks.explode(16, p.x, p.y);
        this.ui.toast(t(`${why}Out`), '#9fe0ff');
      }
    } else {
      this.air = Math.min(AIR, this.air + dt * 1.2);
      if (!this.underwater && (b.blocked.down || (this.swimming && !this.def.cold && p.y < sea.y + 10))) this.lastAir = { x: p.x, y: p.y };
    }
  }

  /** How hard a jump pushes: in orbit a little less, since you fall so slowly. */
  private jumpV(): number {
    const way = this.way();
    return (this.def.space ? JUMP * 0.75 : JUMP) * (way === 'leap' ? 1.3 : way === 'dig' || way === 'swim' ? 0.8 : 1);
  }

  private castFx(color: number): void {
    const p = this.player;
    const r = this.glowy(this.add.image(p.x, p.y + 15, 'rune').setTint(color).setBlendMode('ADD').setDepth(6).setScale(0.3).setAlpha(1));
    this.tweens.add({ targets: r, scale: 1.5, alpha: 0, angle: 0, duration: 550, ease: 'Cubic.out', onComplete: () => r.destroy() });
    const g = this.glowy(this.add.image(p.x, p.y, 'glow').setTint(color).setBlendMode('ADD').setDepth(6).setScale(0.4));
    this.tweens.add({ targets: g, scale: 1.8, alpha: 0, duration: 400, onComplete: () => g.destroy() });
    for (let i = 0; i < 6; i++) this.fireflies.emitParticleAt(p.x + (Math.random() - 0.5) * 30, p.y + 12, 1);
    this.shock(p.x, p.y + 4, color, 1.4);
    // a pillar of light rises from the ground, and sparks fly out in a circle
    const pillar = this.glowy(this.add.image(p.x, p.y + 16, 'streak').setOrigin(0.5, 1).setScale(14, 2).setTint(color).setBlendMode('ADD').setAlpha(0.7).setDepth(6));
    this.tweens.add({ targets: pillar, scaleY: 22, scaleX: 2, alpha: 0, duration: 450, ease: 'Cubic.out', onComplete: () => pillar.destroy() });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sp = this.glowy(this.add.image(p.x, p.y, 'spark').setTint(color).setBlendMode('ADD').setDepth(6));
      this.tweens.add({ targets: sp, x: p.x + Math.cos(a) * 34, y: p.y + Math.sin(a) * 34, alpha: 0, angle: 180, duration: 420, ease: 'Cubic.out', onComplete: () => sp.destroy() });
    }
  }

  /** A ring of light that spreads out and fades. */
  private shock(x: number, y: number, color: number, size = 1): void {
    const r = this.glowy(this.add.image(x, y, 'ring').setTint(color).setBlendMode('ADD').setScale(0.2).setDepth(6));
    this.tweens.add({ targets: r, scale: size * 1.6, alpha: 0, duration: 480, ease: 'Cubic.out', onComplete: () => r.destroy() });
  }

  private spend(cost: number): boolean {
    if (this.energy < cost) {
      this.toastOnce('energy', t('noEnergy'), 2000, '#d8b4ff');
      sfx.blocked();
      return false;
    }
    this.energy -= cost;
    return true;
  }

  private castPressed(): void {
    if (!this.magicOn) {
      if (this.fireCd <= 0) this.shoot();
      return;
    }
    switch (this.selected) {
      case 'rain':
        return this.castRain();
      case 'sprout':
      case 'root':
      case 'mangrove':
        return this.castTree(this.selected);
      case 'liana':
        return this.castLiana();
      case 'ninfea':
        return this.castNinfea();
      case 'breeze':
        return this.castBreeze();
      case 'frost':
        return this.castFrost();
      case 'brace':
        return this.castBrace();
      case 'current':
        return this.castCurrent();
      case 'carpet':
        return this.toggleCarpet();
      case 'swarm':
        return; // it needs the long press
      case 'lantern':
        return this.castLantern();
      case 'transform':
        return this.castTransform();
      case 'balance':
        return this.castBalance();
      case 'together':
        return this.castTogether();
      default:
        if (this.fireCd <= 0) this.shoot();
    }
  }

  /** Pioggia: a cloud of clean water ahead of the hero. */
  private castRain(strong = false): void {
    if (this.fireCd > 0) return;
    if (this.def.roof) {
      this.toastOnce('rainRoof', t('rainRoof'), 3000, '#d8b4ff');
      sfx.blocked();
      return;
    }
    // where it hardly ever rains, calling the rain costs twice as much
    if (!this.spend(SPELLS.rain.cost * (strong ? 1.5 : 1) * (this.def.dry ? 2 : 1))) return;
    if (!strong) this.toastOnce('holdStrong', t('holdStrong'), 600000, '#fff2a8');
    this.fireCd = 0.4;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.rain.color);
    const pw = this.power() * (strong ? 1.6 : 1); // held: a storm, wider and longer
    const p = this.player;
    const x = p.x + this.facing * 44;
    const y = Math.max(p.y - 78, this.camY + 22);
    // drops stop at the ground under the cloud
    const tx = Math.floor(x / TILE);
    let gr = Math.floor(y / TILE) + 1;
    while (gr < this.nRows && !this.layer.getTileAt(tx, gr)) gr++;
    const fall = Math.max(20, gr * TILE - (y + 6));
    const img = this.glowy(this.add.image(x, y, 'cloud').setDepth(12).setScale(0.2).setAlpha(0));
    this.tweens.add({ targets: img, scale: pw, alpha: 1, duration: 350, ease: 'Back.out' });
    const rain = this.glowy(
      this.add.particles(x, y + 6, 'drop', {
        x: { min: -18 * pw, max: 18 * pw },
        speedY: 260,
        lifespan: (fall / 260) * 1000,
        frequency: 22 / pw,
        alpha: { start: 0.95, end: 0.4 },
      }),
    ).setDepth(11);
    this.clouds.push({ img, rain, t: 2.6 * pw, tick: 0.2, r: 26 * pw });
    sfx.purify();
  }

  /**
   * A tree grows in front of the hero. Germoglio: a young tree that cleans the air and shades the asphalt.
   * Radice: a hardy dry-land tree whose roots hold the water, so the parched earth turns green around it.
   * Mangrovia: a mangrove rooted in the shallow sea, that breaks the waves.
   */
  private castTree(kind: Tree['kind']): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const tx = Math.floor((p.x + this.facing * 18) / TILE);
    const feet = Math.floor((p.y + 10) / TILE);
    let row = -1;
    // a mangrove takes root on the sea bed, a little below you if you are swimming
    for (let ty = feet; ty < Math.min(this.nRows, feet + (kind === 'mangrove' ? 9 : 4)); ty++) {
      const tile = this.layer.getTileAt(tx, ty);
      if (tile && ![3, 4, 7, 8, 10].includes(tile.index)) {
        row = ty;
        break;
      }
    }
    const x = tx * TILE + TILE / 2;
    const gy = row * TILE;
    const sea = this.sea;
    const wet = !!sea && !this.def.space && sea.spans.some(([a, c]) => x > a && x < c) && gy > sea.y;
    if (row < 0 || this.layer.getTileAt(tx, row - 1) || this.trees.some((tr) => Math.abs(tr.x - x) < 28)) {
      this.toastOnce('noGround', t('noGround'), 2000, '#d8b4ff');
      return;
    }
    if (kind === 'mangrove' && (!wet || gy - sea!.y > 6 * TILE)) {
      this.toastOnce('noShallow', t('noShallow'), 3000, '#d8b4ff');
      return;
    }
    // above the tree line the air is too thin and cold; under the rock a plant needs a fire or a light near it
    if (this.def.treeline !== undefined && row - (this.nRows - ROWS) < this.def.treeline) {
      this.toastOnce('treeline', t('treeline'), 3000, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (this.def.roof && !this.lightNear(x, gy - 16, 110)) {
      this.toastOnce('sproutDark', t('sproutDark'), 3000, '#d8b4ff');
      sfx.blocked();
      return;
    }
    const spell = SPELLS[kind];
    if (!this.spend(spell.cost)) return;
    this.fireCd = 0.4;
    this.castT = 0.35;
    this.chorus();
    this.castFx(spell.color);
    this.growTree(kind, tx, row);
  }

  /** The tree itself, on the ground of the cell (tx, row). */
  private growTree(kind: Tree['kind'], tx: number, row: number): void {
    const x = tx * TILE + TILE / 2;
    const gy = row * TILE;
    const sea = this.sea;
    const wet = !!sea && !this.def.space && sea.spans.some(([a, c]) => x > a && x < c) && gy > sea.y;
    const reach = (kind === 'root' ? 4 : 2) + Math.floor((this.power() - 1) * 5); // more people, a wider meadow
    if (this.trees.length >= MAX_TREES) {
      const old = this.trees.shift()!;
      old.top.destroy();
      old.high?.destroy();
      this.tweens.add({ targets: old.img, alpha: 0, duration: 400, onComplete: () => old.img.destroy() });
    }
    const key = { sprout: 'tree', root: 'roottree', mangrove: 'mangrove' }[kind];
    // a mangrove grows tall on its stilt roots: its crown stays above the water, even at high tide
    const size = kind === 'mangrove' ? 2 : 1;
    const img = this.glowy(this.add.image(x, gy, key).setOrigin(0.5, 1).setDepth(3).setScale(0.1, 0));
    this.tweens.add({ targets: img, scaleX: size, scaleY: size, duration: 700, ease: 'Back.out' });
    const top = this.add.zone(x, gy - img.height * size + (kind === 'sprout' ? 4 : 8 * size), 40 * size, 6);
    this.physics.add.existing(top, true);
    this.treeTops.add(top);
    this.trees.push({ kind, img, top, x, gy, tick: 0.5 });
    // concrete and parched earth around the roots turn into grass
    for (let cx = tx - reach; cx <= tx + reach; cx++) {
      const tile = this.layer.getTileAt(cx, row);
      if (tile && (tile.index === 1 || tile.index === 2 || tile.index === 5) && !this.layer.getTileAt(cx, row - 1)) this.layer.putTileAt(6, cx, row);
    }
    if (!wet) for (let i = 0; i < 2 + reach; i++) this.sprout(x + (i - (1 + reach) / 2) * 10, gy - 4);
    this.sparks.explode(24, x, gy - 20);
    if (wet) this.bubbles.explode(16, x, gy - 8);
    sfx.purify();
    for (const h of this.heats) if (!h.cool && x > h.x0 - 12 - reach * 6 && x < h.x1 + 12 + reach * 6) this.coolHeat(h);
    this.freeNear([kind], x, gy - 16, kind === 'sprout' ? 64 : 84);
    if (kind === 'root') this.toastOnce('rootWater', t('rootWater'), 30000, '#9fffb0');
  }

  /** Germoglio + Pioggia: the tree doubles in height and gets a second, higher crown. */
  private growGiant(tr: Tree): void {
    tr.giant = true;
    this.tweens.add({ targets: tr.img, scaleX: 1.6, scaleY: 2.1, duration: 1200, ease: 'Back.out' });
    const high = this.add.zone(tr.x, tr.gy - 100, 56, 6);
    this.physics.add.existing(high, true);
    this.treeTops.add(high);
    tr.high = high;
    for (let i = 0; i < 6; i++) this.time.delayedCall(i * 150, () => this.sparks.explode(10, tr.x + (Math.random() - 0.5) * 40, tr.gy - 40 - i * 14));
    this.score += 2;
    this.award(PTS.combo, tr.x, tr.gy - 110);
    this.ui.toast(t('comboGiant'), '#9fffb0');
    this.discover('giant');
    sfx.gate();
  }

  /** Liana: a vine drops from the branch, the crown or the ledge above you, and you can climb it. */
  private castLiana(): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const head = p.y - 18;
    const r0 = Math.floor(head / TILE);
    const solid = (cx: number, cy: number) => !!this.layer.getTileAt(cx, cy)?.collides;
    // in front of you, where there is air at your height; against a wall, right where you stand
    let tx = Math.floor((p.x + this.facing * 14) / TILE);
    if (solid(tx, r0) || solid(tx, Math.floor(p.y / TILE))) tx = Math.floor(p.x / TILE);
    const x = tx * TILE + TILE / 2;
    let top = -Infinity;
    for (let ty = r0 - 1; ty >= Math.max(0, r0 - 13); ty--)
      if (this.layer.getTileAt(tx, ty)?.collides) {
        top = (ty + 1) * TILE;
        break;
      }
    for (const o of this.treeTops.getChildren()) {
      const z = o as Phaser.GameObjects.Zone;
      if (Math.abs(z.x - x) < z.width / 2 && z.y < head && z.y > head - 13 * TILE && z.y + 3 > top) top = z.y + 3;
    }
    // it hangs down to the first solid thing under it, never through the rock
    let by = Math.floor(top / TILE);
    while (by < this.nRows && !solid(tx, by) && by * TILE < top + 14 * TILE) by++;
    const bottom = Math.min(this.worldH, by * TILE);
    // nothing to hang it from, or no room for it to hang
    if (top === -Infinity || bottom - top < 2 * TILE) {
      this.toastOnce('noBranch', t('noBranch'), 2500, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.liana.cost)) return;
    this.fireCd = 0.4;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.liana.color);
    if (this.vines.length >= 3) {
      const old = this.vines.shift()!;
      this.tweens.add({ targets: old.img, alpha: 0, duration: 300, onComplete: () => old.img.destroy() });
    }
    const img = this.glowy(this.add.tileSprite(x, top, 8, bottom - top, 'vine').setOrigin(0.5, 0).setDepth(4).setScale(1, 0));
    this.tweens.add({ targets: img, scaleY: 1, duration: 500, ease: 'Quad.out' });
    this.vines.push({ img, x, top, bottom });
    this.sparks.explode(10, x, top + 4);
    sfx.purify();
  }

  /** Climbing a Liana: up and down, sideways to let go, and over the top onto the branch. Returns true while climbing. */
  private updateClimb(held: { jump: boolean; down: boolean }, dir: number, onGround: boolean): boolean {
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    const on = (v: Vine) => Math.abs(p.x - v.x) < 9 && p.y > v.top - 6 && p.y - 10 < v.bottom;
    if (!this.climbing) {
      const v = this.vines.find(on);
      if (!v || this.flying || !(held.jump || (held.down && !onGround))) return false;
      this.climbing = v;
      b.setAllowGravity(false);
    }
    const v = this.climbing;
    const sideways = dir !== 0 && !held.jump && !held.down;
    if (!this.vines.includes(v) || !on(v) || sideways || (onGround && held.down)) {
      this.climbing = undefined;
      b.setAllowGravity(true);
      if (sideways) b.setVelocity(dir * RUN * 0.8, -170);
      return false;
    }
    if (held.jump && p.y - 14 < v.top) {
      // at the top: a hop over, onto the branch
      this.climbing = undefined;
      b.setAllowGravity(true);
      b.setVelocity(this.facing * 70, -this.jumpV() * 0.72);
      return false;
    }
    b.velocity.x = (v.x - p.x) * 10;
    b.velocity.y = held.jump ? -95 : held.down ? 95 : 0;
    this.jumpBuf = 0;
    this.coyote = 0;
    return true;
  }

  /** The surface of water you can lay something on, near height y: the marsh, the sea, a clean pool. */
  private waterAt(x: number, y: number): number | undefined {
    const near = (sy: number) => sy > y - 48 && sy < y + 140;
    for (const g of this.bogs) if (x > g.x0 && x < g.x1 && near(g.y)) return g.y;
    const sea = this.sea;
    if (sea && !this.def.space && sea.spans.some(([a, c]) => x > a && x < c) && near(sea.y) && !this.layer.getTileAtWorldXY(x, sea.y + 2)) return sea.y;
    for (const pool of this.pools) if (!pool.oil && x > pool.x0 && x < pool.x1 && near(pool.y - 6)) return pool.y - 6;
    return undefined;
  }

  /** Something that floats and holds you: a water-lily leaf or a slab of frost. */
  private addFloater(key: string, x: number, y: number, w: number): void {
    if (this.floaters.length >= 40) {
      const old = this.floaters.shift()!;
      old.zone.destroy();
      this.tweens.add({ targets: old.img, alpha: 0, duration: 300, onComplete: () => old.img.destroy() });
    }
    const img = this.glowy(this.add.image(x, y + 1, key).setDepth(6.5).setScale(0));
    this.tweens.add({ targets: img, scale: 1, duration: 300, ease: 'Back.out' });
    if (key === 'lilypad') this.tweens.add({ targets: img, y: y + 2, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut', delay: 300 });
    const zone = this.add.zone(x, y - 1, w, 6);
    this.physics.add.existing(zone, true);
    this.treeTops.add(zone);
    this.floaters.push({ img, zone, x });
    this.sparks.explode(5, x, y);
  }

  /** Ninfea: water-lily leaves open on the water ahead, wide enough to stand on. */
  private castNinfea(): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const spots: [number, number][] = [];
    for (let i = 0; i < 3; i++) {
      const x = p.x + this.facing * (30 + i * 34);
      const y = this.waterAt(x, p.y);
      if (y !== undefined && !this.floaters.some((f) => Math.abs(f.x - x) < 14 && Math.abs(f.zone.y - y) < 8)) spots.push([x, y]);
    }
    if (!spots.length) {
      this.toastOnce('noWater', t('noWater'), 2500, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.ninfea.cost)) return;
    this.fireCd = 0.4;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.ninfea.color);
    spots.forEach(([x, y], i) => this.time.delayedCall(i * 120, () => this.addFloater('lilypad', x, y, 22)));
    sfx.purify();
  }

  /** Brina: the water ahead freezes into a path of ice; heat waves cool down into snow; the floes hold again. */
  private castFrost(): void {
    if (this.fireCd > 0 || !this.spend(SPELLS.frost.cost)) return;
    this.fireCd = 0.45;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.frost.color);
    const p = this.player;
    const f = this.facing;
    for (let k = 1; k <= 7; k++) {
      const x = Math.floor((p.x + f * k * 16) / TILE) * TILE + 8;
      const y = this.waterAt(x, p.y);
      if (y === undefined || this.floaters.some((o) => Math.abs(o.x - x) < 4 && Math.abs(o.zone.y - y) < 8)) continue;
      this.time.delayedCall(k * 60, () => this.addFloater('icesheet', x, y, 16));
    }
    // a breath of icy air
    for (let i = 0; i < 16; i++) this.time.delayedCall(i * 20, () => this.fireflies.emitParticleAt(p.x + f * (10 + i * 8), p.y - 6 + (Math.random() - 0.5) * 30, 1));
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (e.active && (e.kind === 'caldana' || e.kind === 'fumarola') && (e.x - p.x) * f > -20 && (e.x - p.x) * f < 140 && Math.abs(e.y - p.y) < 60) this.damage(e, 3, false);
    }
    for (const h of this.heats) if (!h.cool && p.x + f * 60 > h.x0 - 40 && p.x + f * 60 < h.x1 + 40) this.coolHeat(h);
    this.freeNear(['frost'], p.x + f * 60, p.y, 120);
    sfx.purify();
  }

  /** Brezza: a gust to the left, like every wind here. It lifts you like a leaf, blows smog away and sets trapped birds free. */
  private castBreeze(): void {
    if (this.fireCd > 0) return;
    if (this.def.roof) {
      this.toastOnce('breezeRoof', t('breezeRoof'), 3000, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.breeze.cost)) return;
    this.fireCd = 0.55;
    this.castT = 0.3;
    this.chorus();
    this.castFx(SPELLS.breeze.color);
    sfx.magic();
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    if (!this.swimming && !this.climbing) {
      b.velocity.y = Math.min(b.velocity.y, -330);
      this.glideT = 1.8;
    }
    for (let i = 0; i < 18; i++)
      this.time.delayedCall(i * 25, () => {
        const sx = p.x + 40 + Math.random() * 100;
        const st = this.glowy(this.add.image(sx, p.y - 50 + Math.random() * 90, i % 3 ? 'streak' : 'leafp').setTint(0xe8f8ff).setAlpha(0.75).setBlendMode('ADD').setDepth(12).setAngle(i % 3 ? 90 : 0));
        this.tweens.add({ targets: st, x: sx - 260, alpha: 0, duration: 520, ease: 'Quad.out', onComplete: () => st.destroy() });
      });
    const inGust = (x: number, y: number) => x > p.x - 250 && x < p.x + 70 && Math.abs(y - p.y) < 100;
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (!e.active || !inGust(e.x, e.y)) continue;
      if (e.kind === 'fumarola' || e.kind === 'vortice' || e.kind === 'nebbia' || e.kind === 'caldana') this.damage(e, 2, false);
      else if (!e.boss && e.kind !== 'cannon' && e.kind !== 'pompa') e.setVelocityX(-180);
    }
    this.freeNear(['breeze'], p.x - 80, p.y, 180);
    // combination: the Breeze on an ember makes a column of warm air
    for (const em of this.embers.slice()) if (Math.abs(em.x - p.x) < 80 && Math.abs(em.y - p.y) < 70) this.makeThermal(em);
    // combination: the Breeze through a Sprout tree carries its seeds away, to the left
    for (const tr of this.trees) if (tr.kind === 'sprout' && Math.abs(tr.x - p.x) < 80 && Math.abs(tr.gy - p.y) < 110) this.flySeeds(tr);
  }

  // ------------------------------------------------------------------ fire
  /** The hero stands where the wind blows hard. */
  private inWind(): boolean {
    const p = this.player;
    return this.winds.some(([a, c, y]) => p.x > a && p.x < c && p.y < y);
  }

  /** A fire or a light near a point: an ember, a burning brazier, a Lantern. */
  private lightNear(x: number, y: number, r: number): boolean {
    const near = (ox: number, oy: number) => Phaser.Math.Distance.Between(x, y, ox, oy) < r;
    return this.embers.some((e) => near(e.x, e.y)) || this.braziers.some((b) => b.lit && near(b.x, b.y)) || this.lamps.some((l) => near(l.img.x, l.img.y));
  }

  /** Brace: an ember on the ground ahead. Warmth and light, never harm: it melts old ice, lights the braziers, frees who is numb with cold. */
  private castBrace(): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const no = (id: string) => {
      this.toastOnce(id, t(id), 3000, '#d8b4ff');
      sfx.blocked();
    };
    if (!world().items.includes('flint')) return no('needFlint');
    if (this.swimming || this.underwater) return no('braceWater');
    if (this.inWind()) return no('braceWind');
    const x = p.x + this.facing * 22;
    const ground = this.groundBelow(x, p.y - 8);
    if (ground <= p.y - 8 || ground - p.y > 5 * TILE || this.waterAt(x, p.y) !== undefined) return no('braceNoGround');
    if (!this.spend(SPELLS.brace.cost)) return;
    this.fireCd = 0.5;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.brace.color);
    sfx.magic();
    if (this.embers.length >= 2) this.endEmber(this.embers[0]);
    const y = ground - 5;
    const glow = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xff9a3a).setScale(0.3).setAlpha(0.9).setDepth(5));
    this.tweens.add({ targets: glow, scale: 1.2, duration: 300, ease: 'Back.out' });
    const img = this.glowy(this.add.image(x, y, 'spark').setTint(0xffe0a0).setBlendMode('ADD').setScale(1.4).setDepth(6));
    this.tweens.add({ targets: img, scale: 1, alpha: 0.7, duration: 260, yoyo: true, repeat: -1 });
    const fx = this.glowy(
      this.add.particles(x, y, 'dot', {
        speedX: { min: -22, max: 6 }, // the sparks lean to the left, with the wind
        speedY: { min: -60, max: -24 },
        lifespan: { min: 400, max: 900 },
        scale: { start: 1.2, end: 0 },
        alpha: { start: 0.9, end: 0 },
        tint: [0xffc83a, 0xff7a2a, 0xfff0a0],
        blendMode: 'ADD',
        frequency: 55,
      }),
    ).setDepth(6);
    this.embers.push({ img, glow, fx, x, y, t: 7, tick: 0 });
    // under a rain cloud it turns to steam at once
    for (const c of this.clouds) if (Math.abs(c.img.x - x) < c.r + 6 && y > c.img.y) this.makeSteam(this.embers[this.embers.length - 1]);
  }

  private endEmber(em: Ember): void {
    const i = this.embers.indexOf(em);
    if (i < 0) return;
    this.embers.splice(i, 1);
    em.fx.stop();
    this.tweens.killTweensOf([em.img, em.glow]);
    this.tweens.add({ targets: [em.img, em.glow], alpha: 0, duration: 400, onComplete: () => (em.img.destroy(), em.glow.destroy()) });
    this.time.delayedCall(1000, () => em.fx.destroy());
  }

  private lightBrazier(br: Brazier, quiet = false): void {
    if (br.lit) return;
    br.lit = true;
    this.mark(`b${br.i}`);
    br.img.play('brazier-burn');
    this.toBright(br.img);
    const g = this.glowy(this.add.image(br.x, br.y - 6, 'glow').setBlendMode('ADD').setTint(0xffb050).setScale(1.5).setAlpha(0.7).setDepth(2));
    this.tweens.add({ targets: g, alpha: 0.45, scale: 1.3, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (quiet) {
      this.healed += 1;
      return;
    }
    this.sparks.explode(24, br.x, br.y - 8);
    this.score += 1;
    this.award(PTS.orb * 5, br.x, br.y - 20);
    sfx.pickup();
    const lit = this.braziers.filter((b) => b.lit).length;
    this.ui.toast(t('brazierLit', { n: lit, of: this.braziers.length }), '#ffc070');
  }

  /** Old ice melts near an ember, and the wall beside it follows. */
  private melt(c: Phaser.Physics.Arcade.Sprite): void {
    if (c.getData('melting')) return;
    c.setData('melting', true);
    this.mark(`z${c.getData('i')}`);
    this.tweens.add({
      targets: c,
      alpha: 0,
      scaleY: 0.3,
      y: c.y + 6,
      duration: 500,
      onComplete: () => {
        const { x, y } = c;
        this.ices.remove(c, true, true);
        this.sprout(x, y);
      },
    });
    this.sparks.explode(6, c.x, c.y);
    this.time.delayedCall(160, () => {
      for (const o of this.ices.getChildren().slice()) {
        const n = o as Phaser.Physics.Arcade.Sprite;
        if (n.active && !n.getData('melting') && Math.abs(n.x - c.x) + Math.abs(n.y - c.y) <= TILE) this.melt(n);
      }
    });
    this.toastOnce('iceMelts', t('iceMelts'), 20000, '#9fe0ff');
    sfx.purify();
  }

  private updateFire(dt: number): void {
    const p = this.player;
    const body = p.body as Phaser.Physics.Arcade.Body;
    for (const em of this.embers.slice()) {
      em.t -= dt;
      em.tick -= dt;
      if (em.tick <= 0) {
        em.tick = 0.2;
        for (const br of this.braziers) if (!br.lit && Math.abs(br.x - em.x) < 44 && Math.abs(br.y - em.y) < 44) this.lightBrazier(br);
        for (const o of this.ices.getChildren().slice()) {
          const c = o as Phaser.Physics.Arcade.Sprite;
          if (Math.abs(c.x - em.x) < 40 && Math.abs(c.y - em.y) < 52) this.melt(c);
        }
        this.freeNear(['brace'], em.x, em.y, 70);
      }
      if (em.t <= 0) this.endEmber(em);
    }
    for (const th of this.thermals.slice()) {
      th.t -= dt;
      // the column of warm air: 13 tiles high, it carries the hero up
      if (Math.abs(p.x - th.x) < 18 && p.y < th.y + 8 && p.y > th.y - 13 * TILE) {
        body.setVelocityY(Math.max(body.velocity.y - 2600 * dt, -180));
        this.liftAt = this.time.now;
        this.glideT = Math.max(this.glideT, 0.6);
      }
      if (th.t <= 0) {
        this.thermals.splice(this.thermals.indexOf(th), 1);
        th.fx.stop();
        this.time.delayedCall(1500, () => th.fx.destroy());
      }
    }
    for (const s of this.steams.slice()) {
      s.t -= dt;
      const sb = s.img.body as Phaser.Physics.Arcade.Body;
      // it rises for a while, then hangs, thins and is gone
      if (s.t < 2.2) sb.setVelocityY(0);
      if (s.t < 1) s.img.setAlpha(Math.max(0, s.t) * 0.85);
      if (s.t <= 0) {
        this.steams.splice(this.steams.indexOf(s), 1);
        s.img.destroy();
      }
    }
  }

  /** Brace + Breeze. */
  private makeThermal(em: Ember): void {
    if (this.thermals.some((th) => Math.abs(th.x - em.x) < 20)) return;
    const fx = this.glowy(
      this.add.particles(em.x, em.y, 'streak', {
        x: { min: -12, max: 12 },
        speedY: { min: -230, max: -150 },
        lifespan: 900,
        scaleX: 0.5,
        scaleY: { start: 1.2, end: 0.3 },
        alpha: { start: 0.5, end: 0 },
        tint: [0xffd8a0, 0xffffff, 0xffb070],
        blendMode: 'ADD',
        frequency: 40,
      }),
    ).setDepth(12);
    this.thermals.push({ x: em.x, y: em.y, t: 7, fx });
    em.t = Math.max(em.t, 7);
    this.discover('thermal');
  }

  /** Brace + Rain. */
  private makeSteam(em: Ember): void {
    const { x, y } = em;
    this.endEmber(em);
    const img = this.steamGroup.create(x, y - 4, 'cloud') as Phaser.Physics.Arcade.Image;
    this.glowy(img);
    img.setDepth(5).setAlpha(0).setScale(0.3).setTint(0xf4f8ff);
    this.tweens.add({ targets: img, alpha: 0.85, scale: 0.9, duration: 500, ease: 'Back.out' });
    const b = img.body as Phaser.Physics.Arcade.Body;
    b.setAllowGravity(false).setImmovable(true);
    b.setSize(img.width * 0.8, 6).setOffset(img.width * 0.1, img.height * 0.35);
    b.setVelocityY(-34);
    b.checkCollision.down = b.checkCollision.left = b.checkCollision.right = false;
    this.steams.push({ img, t: 7.5 });
    this.puff.explode(14, x, y);
    this.discover('steam');
  }

  /** Breeze + Sprout: the seeds fly to the left with the wind, past the first gap, and a tree grows where they land. */
  private flySeeds(tr: Tree): void {
    const tx0 = Math.floor(tr.x / TILE);
    const row0 = Math.floor(tr.gy / TILE);
    // the ground of a column, looking a few cells above and below the tree's own (1000: none in sight)
    const groundRow = (tx: number): number => {
      for (let ty = row0 - 5; ty <= Math.min(this.nRows - 1, row0 + 9); ty++) {
        const tile = this.layer.getTileAt(tx, ty);
        if (tile && ![3, 4, 7, 8, 10].includes(tile.index) && !this.layer.getTileAt(tx, ty - 1)) return ty;
      }
      return 1000;
    };
    // the seeds drift over where the ground falls away, and come down on the first thing that rises out of it:
    // a pillar in the middle of a chasm, or its far side
    let gap = false;
    let land: [number, number] | undefined;
    for (let tx = tx0 - 2; tx >= Math.max(1, tx0 - 16) && !land; tx--) {
      const row = groundRow(tx);
      if (row > row0 + 2) gap = true;
      else if (gap) land = [tx, row];
      if (gap && !land && row < 1000 && row < groundRow(tx + 1) - 1) land = [tx, row];
    }
    if (!land || this.trees.some((o) => Math.abs(o.x - (land![0] * TILE + 8)) < 28)) return;
    if (this.def.treeline !== undefined && land[1] - (this.nRows - ROWS) < this.def.treeline) return;
    const [lx, ly] = land;
    for (let i = 0; i < 7; i++) {
      const s = this.glowy(this.add.image(tr.x, tr.gy - 50, 'leafp').setTint(0xd8ffb0).setDepth(12));
      this.tweens.add({ targets: s, x: lx * TILE + 8, duration: 900 + i * 60, ease: 'Sine.inOut' });
      this.tweens.add({ targets: s, y: ly * TILE - 6, duration: 900 + i * 60, ease: 'Quad.in', onComplete: () => s.destroy() });
    }
    this.time.delayedCall(1000, () => {
      this.growTree('sprout', lx, ly);
      this.discover('seeds');
    });
  }

  /** A combination found for the first time: it goes into the Grimoire. */
  private discover(id: string): void {
    const w = world();
    if (w.combos.includes(id)) return;
    w.combos.push(id);
    persist();
    this.award(PTS.combo, this.player.x, this.player.y - 40);
    this.cameras.main.flash(250, 255, 240, 200, true);
    this.time.delayedCall(900, () => this.ui.toast(t('comboNew', { name: t(`combo_${id}_name`) }), '#fff2a8'));
    sfx.gate();
  }

  /** A giant tree goes down under a bulldozer: its crown is gone, a stump is left. */
  private fellTree(tr: BigTree, dir: number): void {
    tr.down = true;
    tr.zone.destroy();
    this.shake = 6;
    sfx.blocked();
    this.tweens.add({ targets: tr.img, angle: dir * 86, duration: 1100, ease: 'Quad.in', onComplete: () => {
      this.puff.explode(24, tr.x + dir * 60, tr.gy - 6);
      this.tweens.add({ targets: tr.img, alpha: 0, duration: 700, onComplete: () => tr.img.destroy() });
    } });
    this.world(this.add.image(tr.x, tr.gy + 1, 'stump').setOrigin(0.5, 1).setDepth(2));
    this.toastOnce('felled', t('treeFelled'), 9000, '#ffb3a0');
  }

  /** A gust of the storm: it blows to the left and pushes you back. */
  private gust(): void {
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    if (!this.climbing) b.velocity.x -= 220;
    for (let i = 0; i < 12; i++) {
      const sx = p.x + 120 + Math.random() * 80;
      const st = this.glowy(this.add.image(sx, p.y - 60 + Math.random() * 100, 'streak').setTint(0xc8d8ff).setAlpha(0.6).setDepth(12).setAngle(90));
      this.tweens.add({ targets: st, x: sx - 320, alpha: 0, duration: 600, delay: i * 30, onComplete: () => st.destroy() });
    }
    this.toastOnce('gust', t('gust'), 15000, '#c8e0ff');
  }

  /** The places that live: thin ice, deep marsh, guiding animals, waves. */
  private updatePlaces(dt: number): void {
    const p = this.player;
    const b = p.body as Phaser.Physics.Arcade.Body;
    // solid ground under your feet: the marsh sends you back here
    if (b.blocked.down && !this.swimming && this.layer.getTileAtWorldXY(p.x, p.y + 18)) this.safe = { x: p.x, y: p.y };
    for (const g of this.bogs)
      if (p.x > g.x0 && p.x < g.x1 && p.y + 10 > g.y + 6) {
        this.sparks.explode(16, p.x, p.y);
        p.setPosition(this.safe.x, this.safe.y);
        b.setVelocity(0, 0);
        this.sparks.explode(16, p.x, p.y);
        this.toastOnce('bogBack', t('bogBack'), 3000, '#9fe0ff');
        break;
      }
    for (const o of this.cracks.getChildren()) {
      const c = o as Phaser.Physics.Arcade.Sprite;
      const body = c.body as Phaser.Physics.Arcade.StaticBody;
      const tt = c.getData('t') as number | undefined;
      if (tt !== undefined && body.enable) {
        c.setData('t', tt - dt);
        c.setAngle((Math.random() - 0.5) * 6);
        if (tt - dt <= 0) {
          body.enable = false;
          c.setAlpha(0.12).setAngle(0);
          this.fireflies.explode(6, c.x, c.y);
          this.puff.explode(6, c.x, c.y);
          c.setData('back', 5);
        }
      }
      const back = c.getData('back') as number | undefined;
      if (back !== undefined) {
        c.setData('back', back - dt);
        if (back - dt <= 0 && !(Math.abs(p.x - c.x) < 14 && Math.abs(p.y - c.y) < 24)) {
          body.enable = true;
          c.setAlpha(1).setFrame(0);
          c.data.remove(['t', 'back']);
        }
      }
    }
    const sky = this.nRows - ROWS;
    for (const g of this.guides.slice()) {
      g.glow.setPosition(g.s.x, g.s.y + 6);
      if (g.moving || Math.abs(p.x - g.s.x) > 56 || Math.abs(p.y - g.s.y) > 64) continue;
      const a = g.def.animal;
      if (g.next >= g.def.path.length) {
        // the last stop: it comes with you
        this.guides.splice(this.guides.indexOf(g), 1);
        this.addAlly(a, g.s.x, g.s.y);
        g.s.destroy();
        g.glow.destroy();
        this.score += 2;
        this.award(PTS.person, p.x, p.y - 20);
        this.ui.toast(t(`guide_${a}`), '#fff2a8');
        sfx.ally();
        continue;
      }
      const [col, row] = g.def.path[g.next++];
      const tx = col * TILE + 8;
      const ty = (row + 1 + sky) * TILE - 16;
      const fx = g.s.x;
      const fy = g.s.y;
      const d = Math.hypot(tx - fx, ty - fy);
      const bird = ['stork', 'parrot', 'owl', 'kingfisher', 'swift'].includes(a);
      const hops = Math.max(1, Math.round(Math.abs(tx - fx) / 40));
      g.moving = true;
      g.s.play(`${a}-run`).setFlipX(tx < fx);
      sfx.note(74 + (g.next % 3) * 3);
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: Math.max(600, (d / 70) * 1000),
        ease: 'Sine.inOut',
        onUpdate: (tw) => {
          const k = tw.getValue() ?? 1;
          const lift = bird ? Math.sin(Math.PI * k) * 30 : Math.abs(Math.sin(Math.PI * k * hops)) * 6 + Math.sin(Math.PI * k) * (ty < fy ? 26 : 8);
          g.s.setPosition(fx + (tx - fx) * k, fy + (ty - fy) * k - lift);
          if (Math.random() < 0.2) this.trailFx.emitParticleAt(g.s.x, g.s.y + 12, 1);
        },
        onComplete: () => {
          g.moving = false;
          g.s.play(`${a}-idle`).setFlipX(false);
        },
      });
    }
    this.updateWaves(dt);
  }

  /** The dark of the deep: black, with holes of light around you, Lumi, your lanterns and the animals with you. */
  private updateDark(L: number, T: number): void {
    const rt = this.darkRT;
    const li = this.lightImg;
    if (!rt || !li) return;
    const m = 8;
    const any = this.darks.some((d) => d.x1 > L - m && d.x0 < L + VIEW_W + m && d.y < T + VIEW_H + m);
    rt.setVisible(any);
    if (!any) return;
    rt.setPosition(L - m, T - m);
    rt.clear();
    for (const d of this.darks) {
      const x0 = Math.max(d.x0, L - m);
      const x1 = Math.min(d.x1, L + VIEW_W + m);
      if (x1 <= x0) continue;
      // the dark thickens going down
      for (const [dy, al] of [[-32, 0.25], [-16, 0.55]] as [number, number][]) rt.fill(0x02030a, al, x0 - L + m, d.y + dy - T + m, x1 - x0, 16);
      const y0 = Math.max(d.y, T - m);
      // a cave is dim rather than black: you must still read the ledges you jump to
      rt.fill(0x02030a, this.def.roof ? 0.62 : 0.9, x0 - L + m, y0 - T + m, x1 - x0, T + VIEW_H + m - y0);
    }
    const wide = this.def.roof ? 2 : 1;
    const light = (x: number, y: number, r: number) => {
      li.setScale(r / 28);
      rt.erase(li, x - L + m, y - T + m);
    };
    const p = this.player;
    light(p.x, p.y, 64 * wide);
    light(this.lumi.x, this.lumi.y, 40 * wide);
    for (const a of this.allies) light(a.s.x, a.s.y, 26);
    for (const l of this.lamps) light(l.img.x, l.img.y, l.r * 1.1);
    for (const e of this.embers) light(e.x, e.y, 62);
    for (const b of this.braziers) if (b.lit) light(b.x, b.y, 104);
    if (this.boss?.active) light(this.boss.x, this.boss.y, Math.max(80, this.boss.displayWidth * 1.1));
  }

  /** Tappeto volante: on and off. */
  private toggleCarpet(): void {
    if (!this.known.includes('carpet') || !this.magicOn) return;
    if (this.flying) return this.land();
    if (this.inWind()) {
      this.toastOnce('windy', t('windy'), 3500, '#ffd9a0');
      sfx.blocked();
      return;
    }
    if (this.energy < 15) {
      this.toastOnce('carpetLow', t('carpetLow'), 2000, '#d8b4ff');
      sfx.blocked();
      return;
    }
    this.flying = true;
    const b = this.player.body as Phaser.Physics.Arcade.Body;
    b.setAllowGravity(false);
    b.velocity.y = -140;
    this.carpet.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.carpet, alpha: 1, duration: 200 });
    this.sparks.explode(16, this.player.x, this.player.y + 14);
    this.castFx(SPELLS.carpet.color);
    sfx.magic();
  }

  private carpetSeats(): number {
    return Math.min(this.allies.length, CARPET_SEATS);
  }

  private land(): void {
    if (!this.flying) return;
    this.flying = false;
    // the riders get off in a line behind you, then follow your steps again
    const p = this.player;
    this.trail = [];
    for (let k = (this.allies.length + 1) * 12; k >= 0; k--) this.trail.push({ x: p.x - this.facing * k * 1.1, y: p.y, flip: this.facing < 0 });
    (this.player.body as Phaser.Physics.Arcade.Body).setAllowGravity(true);
    this.tweens.add({ targets: this.carpet, alpha: 0, duration: 250, onComplete: () => this.carpet.setVisible(false) });
  }

  /** Sciame: light bees that reach the monsters, turn them back into nature and pollinate flowers. */
  private castSwarm(): void {
    if (!this.swarmHere()) {
      this.toastOnce('noBees', t('noBees'), 3000, '#ffe27a');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.swarm.cost)) return;
    this.castT = 0.4;
    this.chorus();
    this.castFx(SPELLS.swarm.color);
    const p = this.player;
    const n = Math.round(6 * this.power());
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const s = this.glowy(this.add.sprite(p.x + Math.cos(a) * 10, p.y - 6 + Math.sin(a) * 8, 'bee').play('bee-fly').setDepth(13));
      this.bees.push({ s, t: 0, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120 - 40 });
    }
    this.sparks.explode(20, p.x, p.y - 6);
    sfx.ally();
  }

  /** Lanterna: a light that lets you read the world. Hidden pages appear, moths follow the light. */
  private castLantern(): void {
    if (this.fireCd > 0 || !this.spend(SPELLS.lantern.cost)) return;
    this.fireCd = 0.5;
    this.castT = 0.35;
    this.chorus();
    this.castFx(SPELLS.lantern.color);
    const pw = this.power();
    const p = this.player;
    const x = p.x + this.facing * 26;
    const y = p.y - 34;
    const glow = this.glowy(this.add.image(x, y, 'glow').setTint(0xffe27a).setBlendMode('ADD').setDepth(11).setScale(0.2).setAlpha(0.8));
    const img = this.glowy(this.add.image(x, y, 'spellIcons', SPELLS.lantern.icon).setDepth(12).setScale(0));
    this.tweens.add({ targets: glow, scale: 3.2 * pw, duration: 500, ease: 'Cubic.out' });
    this.tweens.add({ targets: img, scale: 1, duration: 400, ease: 'Back.out' });
    this.tweens.add({ targets: [img, glow], y: y - 5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (this.lamps.length >= 2) this.removeLamp(this.lamps[0]);
    this.lamps.push({ img, glow, r: 90 * pw, t: 7 * pw, tick: 0 });
    sfx.magic();
  }

  private removeLamp(l: Lamp): void {
    this.lamps.splice(this.lamps.indexOf(l), 1);
    this.tweens.killTweensOf([l.img, l.glow]);
    this.tweens.add({ targets: [l.img, l.glow], alpha: 0, duration: 500, onComplete: () => [l.img, l.glow].forEach((o) => o.destroy()) });
  }

  private updateLamps(dt: number): void {
    for (const l of this.lamps.slice()) {
      l.t -= dt;
      l.tick -= dt;
      if (l.t <= 0) {
        this.removeLamp(l);
        continue;
      }
      if (l.tick > 0) continue;
      l.tick = 0.12;
      // pages of light appear where the lamp shines
      for (const cell of this.hidden.slice()) {
        const cx = cell[0] * TILE + 8;
        const cy = cell[1] * TILE + 4;
        if (Phaser.Math.Distance.Between(cx, cy, l.img.x, l.img.y) > l.r) continue;
        this.hidden.splice(this.hidden.indexOf(cell), 1);
        const tile = this.layer.putTileAt(7, cell[0], cell[1]);
        tile.setCollision(false, false, true, false);
        tile.setAlpha(0);
        this.tweens.addCounter({ from: 0, to: 1, duration: 400, onUpdate: (tw) => tile.setAlpha(tw.getValue() ?? 1) });
        this.sparks.explode(6, cx, cy);
        // pages of light keep shining even in the grey world
        const halo = this.glowy(this.add.image(cx, cy, 'glow').setTint(0x9ff3ff).setBlendMode('ADD').setScale(0.45).setAlpha(0.45).setDepth(1));
        this.tweens.add({ targets: halo, alpha: 0.2, duration: 900, yoyo: true, repeat: -1 });
        this.score += 0.25;
        this.award(PTS.page, cx, cy);
      }
      // in the light, the bleached coral shows its colors again, and who lives in it comes out
      this.freeNear(['lantern'], l.img.x, l.img.y, l.r);
      // mute sheets follow the light and find their words again: the silence is broken by reading
      for (const o of this.enemies.getChildren()) {
        const e = o as Enemy;
        if (!e.active || e.kind !== 'tarma') continue;
        const d = Phaser.Math.Distance.Between(e.x, e.y, l.img.x, l.img.y);
        if (d > l.r * 1.4) continue;
        e.setData('lamp', l);
        if (d < 14) {
          this.toastOnce('mothsLight', t('mothsLight'), 6000, '#ffe27a');
          this.purifyEnemy(e);
        }
      }
    }
    // a faint shimmer shows where something is still hidden
    this.hintT -= dt;
    if (this.hintT <= 0 && this.hidden.length) {
      this.hintT = 0.35;
      const [hx, hy] = this.hidden[Math.floor(Math.random() * this.hidden.length)];
      if (Math.abs(hx * TILE - this.player.x) < VIEW_W) this.trailFx.emitParticleAt(hx * TILE + Math.random() * TILE, hy * TILE + 3, 1);
    }
  }

  /** Trasforma: weapons and barbed wire become something that builds instead of destroying. */
  private castTransform(): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const r = 100 * this.power();
    const cannons = this.enemies.getChildren().filter((o) => {
      const e = o as Enemy;
      return e.active && e.kind === 'cannon' && Phaser.Math.Distance.Between(e.x, e.y, p.x, p.y) < r;
    }) as Enemy[];
    const wires = this.wireGroups().filter((g) => g.some(([x, y]) => Phaser.Math.Distance.Between(x * TILE + 8, y * TILE + 8, p.x, p.y) < r));
    if (!cannons.length && !wires.length) {
      this.toastOnce('nothingToTransform', t('nothingToTransform'), 2500, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.transform.cost)) return;
    this.fireCd = 0.6;
    this.castT = 0.5;
    this.chorus();
    this.castFx(SPELLS.transform.color);
    // a swirl of light flows from you to each thing that changes
    const swirl = (tx: number, ty: number) => {
      for (let i = 0; i < 10; i++)
        this.time.delayedCall(i * 30, () => {
          const k = i / 10;
          this.sparks.emitParticleAt(p.x + (tx - p.x) * k + Math.sin(k * 9) * 10, p.y + (ty - p.y) * k + Math.cos(k * 9) * 10, 2);
        });
    };
    for (const e of cannons) {
      swirl(e.x, e.y);
      this.time.delayedCall(320, () => this.cannonToPlanter(e));
    }
    for (const g of wires) {
      swirl(g[0][0] * TILE + 8, g[0][1] * TILE + 8);
      this.time.delayedCall(320, () => this.wireToVine(g));
    }
    sfx.gate();
  }

  private cannonToPlanter(e: Enemy): void {
    if (!e.active) return;
    const x = e.x;
    const gy = e.y + 9;
    e.destroy();
    const pl = this.glowy(this.add.image(x, gy, 'planter').setOrigin(0.5, 1).setDepth(4).setScale(0.2));
    this.tweens.add({ targets: pl, scale: 1, duration: 600, ease: 'Back.out' });
    // you can stand on it
    const top = this.add.zone(x, gy - 14, 22, 6);
    this.physics.add.existing(top, true);
    this.treeTops.add(top);
    this.sparks.explode(30, x, gy - 10);
    this.fireflies.explode(20, x, gy - 10);
    for (let i = 0; i < 3; i++) this.sprout(x + (i - 1) * 14, gy - 4);
    this.score += 2;
    this.award(PTS.transform, x, gy - 24);
    this.toastOnce('transformed', t('transformed'), 4000, '#9fffb0');
  }

  /** Vertical runs of barbed wire, as lists of [col, row] from top to bottom. */
  private wireGroups(): [number, number][][] {
    const out: [number, number][][] = [];
    if (!this.layer) return out;
    const seen = new Set<string>();
    this.layer.forEachTile((tile) => {
      if (tile.index !== 10 || seen.has(`${tile.x},${tile.y}`)) return;
      const g: [number, number][] = [];
      for (let y = tile.y; this.layer.getTileAt(tile.x, y)?.index === 10; y++) {
        seen.add(`${tile.x},${y}`);
        g.push([tile.x, y]);
      }
      out.push(g);
    });
    return out;
  }

  /** The wire is gone: a flowering vine grows in its place, with steps of leaves to climb. */
  private wireToVine(g: [number, number][]): void {
    const x = g[0][0];
    const top = g[0][1];
    const bottom = g[g.length - 1][1];
    g.forEach(([cx, cy], i) =>
      this.time.delayedCall(i * 60, () => {
        this.layer.removeTileAt(cx, cy);
        const v = this.glowy(this.add.image(cx * TILE + 8, cy * TILE, 'vine').setOrigin(0.5, 0).setDepth(2).setScale(1, 0));
        this.tweens.add({ targets: v, scaleY: 1, duration: 300 });
        this.sparks.explode(4, cx * TILE + 8, cy * TILE + 8);
      }),
    );
    // a step every 3 rows, starting 3 rows above the ground, plus one at the top
    const rows: number[] = [];
    for (let y = bottom - 2; y > top; y -= 3) rows.push(y);
    rows.push(top);
    rows.forEach((y, i) =>
      this.time.delayedCall(200 + i * 120, () => {
        for (const cx of [x - 1, x, x + 1]) {
          if (this.layer.getTileAt(cx, y)) continue;
          this.layer.putTileAt(8, cx, y).setCollision(false, false, true, false);
        }
        this.fireflies.explode(4, x * TILE + 8, y * TILE);
      }),
    );
    this.score += 2;
    this.award(PTS.transform, x * TILE + 8, top * TILE);
    this.toastOnce('transformed', t('transformed'), 4000, '#9fffb0');
  }

  /** Equilibrio: crates piled up where there is too much fly to the places where something is missing. */
  private castBalance(): void {
    if (this.fireCd > 0) return;
    const p = this.player;
    const reach = 140 * this.power();
    let start: string | undefined;
    let bd = reach;
    for (const k of this.heap) {
      const [x, y] = k.split(',').map(Number);
      const d = Phaser.Math.Distance.Between(x * TILE + 8, y * TILE + 8, p.x, p.y);
      if (d < bd) {
        bd = d;
        start = k;
      }
    }
    const open = this.needs.filter((n) => !n.filled);
    if (!start || !open.length) {
      this.toastOnce('noHeap', t(start ? 'noNeed' : 'noHeap'), 2500, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.balance.cost)) return;
    this.fireCd = 0.6;
    this.castT = 0.5;
    this.chorus();
    this.castFx(SPELLS.balance.color);
    // the whole pile, taken from the top
    const pile: [number, number][] = [];
    const todo = [start];
    const seen = new Set(todo);
    while (todo.length) {
      const k = todo.pop()!;
      const [x, y] = k.split(',').map(Number);
      pile.push([x, y]);
      for (const n of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]) if (this.heap.has(n) && !seen.has(n)) (seen.add(n), todo.push(n));
    }
    pile.sort((a, b) => a[1] - b[1]);
    // the places that need it most: the closest to the pile, filled from the bottom up
    const [px, py] = [pile[0][0], pile[0][1]];
    open.sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py));
    const dest = open.slice(0, pile.length).sort((a, b) => b.y - a.y || Math.abs(a.x - px) - Math.abs(b.x - px));
    dest.forEach((n, i) => {
      const [hx, hy] = pile[i];
      this.heap.delete(`${hx},${hy}`);
      n.filled = true;
      this.time.delayedCall(i * 90, () => {
        this.layer.removeTileAt(hx, hy);
        const fx = hx * TILE + 8;
        const fy = hy * TILE + 8;
        const tx = n.x * TILE + 8;
        const ty = n.y * TILE + 8;
        const crate = this.glowy(this.add.image(fx, fy, 'crate').setDepth(13));
        const glow = this.glowy(this.add.image(fx, fy, 'glow').setTint(0xffd23f).setBlendMode('ADD').setScale(0.5).setDepth(12));
        // an arc through the air
        this.tweens.addCounter({
          from: 0,
          to: 1,
          duration: 700,
          ease: 'Sine.inOut',
          onUpdate: (tw) => {
            const k = tw.getValue() ?? 0;
            const x = fx + (tx - fx) * k;
            const y = fy + (ty - fy) * k - Math.sin(k * Math.PI) * 50;
            crate.setPosition(x, y).setAngle(k * 360);
            glow.setPosition(x, y);
            if (Math.random() < 0.5) this.trailFx.emitParticleAt(x, y, 1);
          },
          onComplete: () => {
            crate.destroy();
            glow.destroy();
            n.img.destroy();
            this.layer.putTileAt(9, n.x, n.y);
            this.sparks.explode(8, tx, ty);
            sfx.pickup();
          },
        });
      });
    });
    this.time.delayedCall(dest.length * 90 + 700, () => {
      this.score += 4;
      this.award(PTS.balance, dest[0].x * TILE + 8, dest[0].y * TILE);
      this.toastOnce('balanced', t('balanced'), 4000, '#ffe27a');
      sfx.gate();
    });
  }

  /** Insieme: the people with you hold hands and become a staircase (or a bridge over a gap). */
  private castTogether(): void {
    if (this.fireCd > 0) return;
    if (!this.allies.length) {
      this.toastOnce('nobody', t('nobody'), 2500, '#d8b4ff');
      sfx.blocked();
      return;
    }
    if (!this.spend(SPELLS.together.cost)) return;
    this.fireCd = 0.6;
    this.castT = 0.5;
    this.castFx(SPELLS.together.color);
    this.breakFormation();
    const p = this.player;
    const f = this.facing;
    const feet = (p.body as Phaser.Physics.Arcade.Body).bottom;
    // a gap ahead (no ground within 3 rows below) means a bridge, otherwise a staircase
    const ax = Math.floor((p.x + f * 28) / TILE);
    const fr = Math.floor((feet + 2) / TILE);
    let gap = true;
    for (let y = fr; y < fr + 3; y++) if (this.layer.getTileAt(ax, y)?.collides) gap = false;
    const members = this.allies.slice();
    const zones: Phaser.GameObjects.Zone[] = [];
    const fx = this.glowy(this.add.graphics().setDepth(5).setBlendMode('ADD'));
    // a wall ahead: the staircase leans against it, its top step right at the wall
    let face: number | undefined;
    const bodyRow = Math.floor((feet - 8) / TILE);
    const col = Math.floor(p.x / TILE);
    for (let k = 1; k <= 8 && face === undefined; k++) {
      const tile = this.layer.getTileAt(col + f * k, bodyRow);
      if (tile?.collides && !ONE_WAY.includes(tile.index)) face = f > 0 ? (col + k) * TILE : (col - k + 1) * TILE;
    }
    const n = members.length;
    const spots = members.map((_, i) =>
      gap
        ? { x: p.x + f * (22 + i * 18), y: feet }
        : { x: face !== undefined ? face - f * (9 + (n - 1 - i) * 16) : p.x + f * (22 + i * 16), y: feet - 22 * (i + 1) },
    );
    spots.forEach((sp, i) => {
      const a = members[i];
      const z = this.add.zone(sp.x, sp.y + 3, gap ? 20 : 18, 6);
      this.physics.add.existing(z, true);
      this.treeTops.add(z);
      zones.push(z);
      // standing on a step of light; on a bridge they hold it up from below
      const ay = gap ? sp.y + 14 : sp.y - 16;
      this.tweens.add({ targets: [a.s, a.glow], x: sp.x, y: ay, duration: 300 + i * 70, ease: 'Back.out' });
      a.s.setFlipX(f < 0);
      a.s.play(`${a.key}-cast`, true);
      this.time.delayedCall(300 + i * 70, () => this.sparks.explode(6, sp.x, sp.y));
    });
    const draw = () => {
      fx.clear();
      spots.forEach((sp, i) => {
        fx.fillStyle(0xff8fc8, 0.35).fillRoundedRect(sp.x - 10, sp.y, 20, 5, 2);
        fx.fillStyle(0xffffff, 0.8).fillRect(sp.x - 9, sp.y, 18, 1);
        const n = spots[i + 1];
        // hands joined: a thread of light from one person to the next
        if (n) fx.lineStyle(1, 0xffe0f0, 0.9).lineBetween(sp.x, sp.y + (gap ? 6 : -14), n.x, n.y + (gap ? 6 : -14));
      });
    };
    this.time.delayedCall(300, draw);
    this.formation = { zones, fx, members, x: p.x + f * 40 };
    this.score += 1;
    this.award(PTS.together, p.x + f * 40, feet - 30);
    this.toastOnce(gap ? 'bridgeOfPeople' : 'stairOfPeople', t(gap ? 'bridgeOfPeople' : 'stairOfPeople'), 5000, '#ffc8ef');
    sfx.ally();
  }

  private breakFormation(): void {
    const fm = this.formation;
    if (!fm) return;
    this.formation = undefined;
    fm.zones.forEach((z) => z.destroy());
    this.tweens.add({ targets: fm.fx, alpha: 0, duration: 300, onComplete: () => fm.fx.destroy() });
    // back in line, following your steps
    const p = this.player;
    this.trail = [];
    for (let k = (this.allies.length + 1) * 12; k >= 0; k--) this.trail.push({ x: p.x - this.facing * k * 1.1, y: p.y, flip: this.facing < 0 });
  }

  private updateSpells(dt: number): void {
    const now = this.time.now;
    this.updateLamps(dt);
    // the people let go once you are far from them
    if (this.formation && Math.abs(this.player.x - this.formation.x) > 230) this.breakFormation();
    // rain clouds
    for (const c of this.clouds.slice()) {
      c.t -= dt;
      c.tick -= dt;
      if (c.tick <= 0 && c.t > 0) {
        c.tick = 0.2;
        const x = c.img.x;
        for (const pool of this.pools) if (pool.oil && pool.x1 > x - c.r && pool.x0 < x + c.r && pool.y > c.img.y) this.purifyPool(pool);
        // the rain washes the oil off, and quenches the thirsty
        for (const a of this.stuck.slice()) if ((a.by === 'rain' || a.by === 'root') && Math.abs(a.s.x - x) < c.r + 10 && a.s.y > c.img.y) this.freeAnimal(a);
        for (const o of this.enemies.getChildren()) {
          const e = o as Enemy;
          if (!e.active || e.boss || e.kind === 'ombra' || e.kind === 'cannon' || Math.abs(e.x - x) > c.r || e.y < c.img.y || e.y - c.img.y > 170) continue;
          if ((e.getData('rainT') ?? 0) > now) continue;
          e.setData('rainT', now + 450);
          this.damage(e, e.kind === 'melmoso' || e.kind === 'caldana' ? 2 : 1, false);
        }
        if (Math.random() < 0.35) this.sprout(x + (Math.random() - 0.5) * 40, c.img.y + 10);
        // combination: rain on a Sprout tree makes it a giant
        for (const tr of this.trees) if (tr.kind === 'sprout' && !tr.giant && Math.abs(tr.x - x) < c.r + 4) this.growGiant(tr);
        // combination: rain on an ember becomes a cloud of steam that rises
        for (const em of this.embers.slice()) if (Math.abs(em.x - x) < c.r + 6 && em.y > c.img.y) this.makeSteam(em);
      }
      if (c.t <= 0) {
        this.clouds.splice(this.clouds.indexOf(c), 1);
        c.rain.stop();
        this.tweens.add({ targets: c.img, alpha: 0, y: c.img.y - 10, duration: 500, onComplete: () => c.img.destroy() });
        this.time.delayedCall(800, () => c.rain.destroy());
      }
    }
    // trees clean the air around them
    for (const tr of this.trees) {
      tr.tick -= dt;
      if (tr.tick > 0) continue;
      tr.tick = 0.5;
      for (const o of this.enemies.getChildren()) {
        const e = o as Enemy;
        if (e.active && (e.kind === 'fumarola' || e.kind === 'caldana' || e.kind === 'vortice') && Phaser.Math.Distance.Between(e.x, e.y, tr.x, tr.gy - 30) < 90) {
          this.damage(e, 1, false);
          this.toastOnce('airClean', t('airClean'), 4000, '#9fffb0');
        }
      }
    }
    // bees
    for (const bee of this.bees.slice()) {
      bee.t += dt;
      if (!bee.target || !bee.target.active) bee.target = this.beeTarget(bee);
      let tx: number;
      let ty: number;
      if (bee.target) {
        tx = bee.target.x;
        ty = bee.target.y;
      } else {
        // nothing to hunt: circle around the hero
        tx = this.player.x + Math.cos(bee.t * 4 + bee.vx) * 26;
        ty = this.player.y - 20 + Math.sin(bee.t * 5) * 10;
      }
      const a = Phaser.Math.Angle.Between(bee.s.x, bee.s.y, tx, ty);
      bee.vx += (Math.cos(a) * 190 - bee.vx) * Math.min(1, dt * 4);
      bee.vy += (Math.sin(a) * 190 - bee.vy) * Math.min(1, dt * 4);
      bee.s.x += bee.vx * dt;
      bee.s.y += bee.vy * dt + Math.sin(bee.t * 20) * 0.6;
      bee.s.setFlipX(bee.vx < 0);
      if (bee.target && Phaser.Math.Distance.Between(bee.s.x, bee.s.y, tx, ty) < 12) {
        this.damage(bee.target, bee.target.boss ? 1 : 2, false);
        this.sprout(tx, ty);
        this.sparks.explode(6, bee.s.x, bee.s.y);
        this.removeBee(bee);
      } else if (bee.t > 4) {
        this.sprout(bee.s.x, bee.s.y);
        this.removeBee(bee);
      }
    }
    // the potion wears off: Lumi warns a little before. Among the stars it lasts as long as you stay in orbit,
    // so you can never be left on a rock with a void too long to cross on either side
    if (this.potionT > 0 && !this.def.space) {
      const was = this.potionT;
      this.potionT -= dt;
      if (was > 5 && this.potionT <= 5) this.ui.toast(t('potionLow'), '#9fe0ff');
      if (this.potionT <= 0) {
        this.ui.toast(t('potionGone'), '#c9b8ff');
        if (this.def.potion?.effect === 'swarm') {
          this.known = this.known.filter((k) => k !== 'swarm');
          if (this.selected === 'swarm') this.selected = 'spark';
        }
      }
    }
    // scorching ground
    if (this.magicOn) {
      const p = this.player;
      const body = p.body as Phaser.Physics.Arcade.Body;
      const fresh = this.potionT > 0 && this.def.potion?.effect === 'cool';
      for (const h of this.heats) {
        h.fx.tilePositionX += dt * 18;
        if (p.x <= h.x0 || p.x >= h.x1) h.burnt = false;
        if (h.cool || fresh || this.flying || p.x <= h.x0 || p.x >= h.x1) continue;
        if (this.def.potion?.effect === 'cool') {
          // where a potion can cool you, crossing the asphalt without it (or without a tree's shade) costs a heart:
          // once for each crossing, however long it is. The hot air rises higher than a jump.
          if (p.y + 16 < h.row * TILE - 72 || h.burnt || this.busy || this.finished) continue;
          h.burnt = true;
          this.hp -= 1;
          this.invuln = Math.max(this.invuln, 1.3);
          this.shake = 4;
          sfx.hurt();
          this.shock(p.x, p.y + 10, 0xff8a3a, 0.8);
          this.ui.toast(t('tooHot'), '#ffb070');
          if (this.hp <= 0) this.time.delayedCall(300, () => this.respawn());
        } else if (body.blocked.down) {
          this.energy = Math.max(0, this.energy - dt * 22);
          this.toastOnce('hot', t('hot'), 4500, '#ffb070');
        }
      }
    }
  }

  private beeTarget(bee: Bee): Enemy | undefined {
    let best: Enemy | undefined;
    let bd = 260;
    for (const o of this.enemies.getChildren()) {
      const e = o as Enemy;
      if (!e.active || e.kind === 'ombra' || e.kind === 'cannon') continue;
      const hunters = this.bees.filter((b) => b !== bee && b.target === e).length;
      const d = Phaser.Math.Distance.Between(bee.s.x, bee.s.y, e.x, e.y);
      if (hunters < 2 && d < bd) {
        bd = d;
        best = e;
      }
    }
    return best;
  }

  private removeBee(bee: Bee): void {
    this.bees.splice(this.bees.indexOf(bee), 1);
    // the bee is not lost: its work done, it flies off toward the flowers
    this.tweens.add({ targets: bee.s, y: bee.s.y - 60, x: bee.s.x + (Math.random() - 0.5) * 60, alpha: 0, duration: 900, ease: 'Sine.in', onComplete: () => bee.s.destroy() });
  }

  /** Discoveries: knowing more (books read) turns scattered parts into a solution that helps everyone. */
  private updateIdeas(dt: number): void {
    const p = this.player;
    const body = p.body as Phaser.Physics.Arcade.Body;
    for (const idea of this.ideas) {
      if (!idea.on) {
        // where there are no books to read, it is the friends with you who build it
        const people = !this.bookTotal;
        const have = people ? this.crew : this.books;
        const ready = have >= idea.def.need;
        idea.label.setText(`${people ? '🤝' : '📘'} ${Math.min(have, idea.def.need)}/${idea.def.need}`).setColor(ready ? '#9fffb0' : '#fff2a8');
        if (Math.abs(p.x - idea.x) > 26 || Math.abs(p.y - (idea.gy - 16)) > 30) continue;
        if (!ready) {
          this.toastOnce('ideaNeed', t(people ? 'ideaNeedPeople' : 'ideaNeed'), 5000, '#fff2a8');
          continue;
        }
        idea.on = true;
        idea.label.destroy();
        this.toBright(idea.img);
        this.shock(idea.x, idea.gy - 16, 0xfff2a8, 2.4);
        this.sparks.explode(26, idea.x, idea.gy - 16);
        this.fireflies.explode(14, idea.x, idea.gy - 10);
        sfx.gate();
        this.score += 2;
        this.award(PTS.idea, idea.x, idea.gy - 30);
        if (idea.def.kind === 'lift') {
          idea.img.setFrame(1);
          this.time.addEvent({ delay: 120, loop: true, callback: () => idea.img.active && idea.img.setFrame(Number(idea.img.frame.name) === 1 ? 2 : 1) });
          // its blades lie flat and push the air straight up, in a column right above them
          this.glowy(
            this.add.particles(idea.x, idea.gy - 22, 'streak', {
              x: { min: -12, max: 12 },
              speedY: { min: -220, max: -150 },
              lifespan: 900,
              alpha: { start: 0.7, end: 0 },
              tint: [0xffffff, 0x9ff3ff],
              frequency: 45,
            }),
          ).setDepth(4);
          this.ui.toast(t('ideaLift'), '#9fffb0');
        } else {
          idea.img.setFrame(3);
          this.glowy(
            this.add.particles(idea.x + 8, idea.gy - 14, 'dot', {
              speedX: { min: -30, max: 40 },
              speedY: { min: -90, max: -50 },
              gravityY: 300,
              lifespan: 700,
              tint: [0x9ad4ff, 0xffffff],
              frequency: 60,
            }),
          ).setDepth(4);
          for (const h of this.heats) if (!h.cool && idea.x > h.x0 - 64 && idea.x < h.x1 + 64) this.coolHeat(h);
          for (let i = -2; i <= 2; i++) this.sprout(idea.x + i * 14, idea.gy - 4);
          this.ui.toast(t('ideaWell'), '#9fffb0');
        }
        continue;
      }
      if (idea.def.kind === 'lift') {
        // the updraft: 11 tiles high, it carries the hero up
        const inX = Math.abs(p.x - idea.x) < 16;
        if (inX && p.y < idea.gy && p.y > idea.gy - 11 * TILE) {
          body.setVelocityY(Math.max(body.velocity.y - 2600 * dt, -170));
          this.liftAt = this.time.now; // the fan's own stream is stronger than the wind around it
        }
      } else if (Math.abs(p.x - idea.x) < 30 && Math.abs(p.y - (idea.gy - 16)) < 30 && this.magicOn) {
        this.energy = Math.min(100, this.energy + 30 * dt); // clean water gives strength back
      }
    }
  }

  private coolHeat(h: Heat): void {
    h.cool = true;
    this.tweens.add({ targets: h.fx, alpha: 0, duration: 600, onComplete: () => h.fx.destroy() });
    const a = Math.floor(h.x0 / TILE);
    const b = Math.floor(h.x1 / TILE) - 1;
    for (let cx = a; cx <= b; cx++) {
      const tile = this.layer.getTileAt(cx, h.row);
      if (tile && tile.index !== 3 && tile.index !== 4) this.layer.putTileAt(6, cx, h.row);
      if (cx % 2 === 0) this.time.delayedCall((cx - a) * 40, () => this.sprout(cx * TILE + 8, h.row * TILE - 4));
    }
    this.score += 2;
    this.award(PTS.heat, (h.x0 + h.x1) / 2, h.row * TILE);
    this.ui.toast(t('cooled'), '#9fffb0');
    sfx.gate();
  }

  /** Adds points and shows them floating where the problem was solved. */
  private award(n: number, x: number, y: number): void {
    this.points += n;
    // a good deed gives magic back: a lot for someone saved or a great healing, a little for a creature transformed
    this.energy = Math.min(100, this.energy + (n >= 150 ? 30 : n >= 50 ? 8 : 0));
    // the light gathered makes the hero grow
    const w = world();
    const before = heroLevel();
    w.xp = (w.xp ?? 0) + n;
    const now = heroLevel();
    if (now > before) {
      this.maxHp = heroHearts();
      this.hp = this.maxHp;
      this.ui.toast(`✦ ${t('levelUp').replace('{n}', String(now))} ${levelPerks(now).map((k) => t(k)).join(' ')}`, '#fff2a8');
      this.cameras.main.flash(400, 255, 240, 200, true);
      this.sparks.explode(40, this.player.x, this.player.y);
      sfx.ally();
    }
    persist();
    const label = this.glowy(
      this.add
        .text(x, y - 10, `+${n}`, { fontFamily: '"VT323", monospace', fontSize: '14px', color: '#fff2a8', stroke: '#140c24', strokeThickness: 3, resolution: 3 })
        .setOrigin(0.5)
        .setDepth(30),
    );
    this.tweens.add({ targets: label, y: y - 34, alpha: 0, duration: 1100, ease: 'Sine.out', onComplete: () => label.destroy() });
  }

  /** A new spell (or the voice): the card explains it, then play goes on. */
  private learnSpell(id: SpellId, done: () => void): void {
    if (!this.known.includes(id)) this.known.push(id);
    if (!world().spells.includes(id)) {
      world().spells.push(id);
      persist();
    }
    this.selected = id;
    this.sparks.explode(40, this.player.x, this.player.y - 6);
    this.cameras.main.flash(300, 255, 250, 220, true);
    this.ui.spellCard(id, done);
  }

  // ------------------------------------------------------------------ magic & voice
  /** Touch: a drag from a magic button turns the hero that way and aims the Spark; a line of light shows where. */
  setAim(angle?: number): void {
    this.aimAngle = angle;
    if (angle !== undefined && Math.abs(Math.cos(angle)) > 0.15 && !this.busy) this.facing = Math.cos(angle) < 0 ? -1 : 1;
  }

  private updateAim(): void {
    const a = this.aimAngle;
    const on = a !== undefined && !this.busy && !this.form;
    if (on && !this.aimDots.length)
      for (let i = 0; i < 6; i++) this.aimDots.push(this.glowy(this.add.image(0, 0, 'dot').setBlendMode('ADD').setTint(0xbfeaff).setDepth(12)));
    this.aimDots.forEach((d, i) => {
      d.setVisible(on);
      if (on) d.setPosition(this.player.x + Math.cos(a!) * (16 + i * 11), this.player.y + 1 + Math.sin(a!) * (16 + i * 11)).setScale(2 - i * 0.2).setAlpha(0.95 - i * 0.13);
    });
  }

  private shoot(strong = false): void {
    const cost = BOLT_COST * (strong ? 3 : 1);
    // the first time something is above you and the spark goes under it, say how to aim
    if (!this.aimUp && this.aimAngle === undefined) {
      const p = this.player;
      const above = (this.enemies.getChildren() as Enemy[]).some((e) => e.active && (e.x - p.x) * this.facing > 10 && Math.abs(e.x - p.x) < 170 && p.y - e.y > 40 && p.y - e.y < 170);
      if (above) this.toastOnce('aimHint', t(lastDevice === 'touch' ? 'aimHintTouch' : lastDevice === 'gamepad' ? 'aimHintPad' : 'aimHint'), 600000, '#fff2a8');
    }
    if (this.magicOn) {
      if (this.energy < cost) {
        this.toastOnce('energy', t('noEnergy'), 2000, '#d8b4ff');
        this.fireCd = 0.3;
        return;
      }
      this.energy -= cost;
      sfx.magic();
      if (strong) {
        // the Great Spark: three times the strength, and it goes through what it transforms
        sfx.purify();
        this.shake = 5;
        this.castFx(SPELLS.spark.color);
        this.fireCd = 0.3;
        this.castT = 0.3;
        this.bolt(0, 0, true);
        return;
      }
      this.toastOnce('holdStrong', t('holdStrong'), 600000, '#fff2a8');
    } else sfx.voice();
    this.fireCd = this.magicOn ? 0.22 : 0.4;
    this.castT = 0.15;
    // with people around, the spark splits in a fan of light
    const extra = this.magicOn ? Math.floor((this.power() - 1) * 2.5) : 0;
    if (extra > 0) {
      this.chorus();
      for (let i = 1; i <= extra; i++) this.bolt(i % 2 ? -1 : 1, Math.ceil(i / 2) * 55);
    }
    this.bolt(0, 0);
  }

  private bolt(side: number, vy: number, strong = false): void {
    const p = this.player;
    const b = this.physics.add.image(p.x + this.facing * 10, p.y + 1, this.magicOn ? 'bolt' : 'voice');
    this.bolts.add(b);
    this.glowy(b);
    b.setDepth(8).setFlipX(this.facing < 0);
    const speed = strong ? 380 : this.magicOn ? 300 : 190;
    if (this.aimAngle !== undefined) {
      // aimed with a finger: anywhere
      const a = this.aimAngle;
      b.setFlipX(false).setRotation(a).setVelocity(Math.cos(a) * speed - Math.sin(a) * side * vy, Math.sin(a) * speed + Math.cos(a) * side * vy);
    } else if (this.aimUp) {
      // aimed: up at a slant, to reach what flies or stands on a ledge above
      b.setVelocity(this.facing * speed * 0.7, -speed * 0.7 + side * vy).setRotation(-this.facing * Math.PI / 4);
    } else b.setVelocity(this.facing * speed, side * vy);
    b.setData('life', this.magicOn ? 0.7 : 0.5);
    b.setData('voice', !this.magicOn);
    if (strong) b.setScale(2.4).setData('strong', true).setData('life', 1).setData('hit', []);
    const g = this.glowy(this.add.image(b.x, b.y, 'glow').setBlendMode('ADD').setTint(this.magicOn ? 0x7ad7ff : 0xff9ad5).setScale(strong ? 1.5 : 0.55).setDepth(7));
    b.setData('glow', g);
    if (!this.magicOn) {
      b.setScale(0.5);
      this.tweens.add({ targets: b, scale: 1.3, alpha: 0.6, duration: 500 });
    }
    this.sparks.explode(4, b.x, b.y);
  }

  private updateBolts(dt: number): void {
    for (const o of this.bolts.getChildren().slice()) {
      const b = o as Phaser.Physics.Arcade.Image;
      const life = (b.getData('life') as number) - dt;
      b.setData('life', life);
      (b.getData('glow') as Phaser.GameObjects.Image)?.setPosition(b.x, b.y);
      if (!b.getData('voice')) this.trailFx.emitParticleAt(b.x - Math.sign(b.body!.velocity.x) * 4, b.y, 1);
      if (life <= 0) this.killBolt(b);
    }
  }

  private killBolt(b: Phaser.Physics.Arcade.Image, blocked = false): void {
    if (!b.active) return;
    (b.getData('glow') as Phaser.GameObjects.Image)?.destroy();
    if (blocked) this.puff.explode(8, b.x, b.y);
    else this.sparks.explode(5, b.x, b.y);
    b.destroy();
  }

  private boltHit(b: Phaser.Physics.Arcade.Image, e: Enemy): void {
    if (!b.active || !e.active) return;
    const voice = b.getData('voice') as boolean;
    const strong = !!b.getData('strong');
    const stops = (e.kind === 'ombra' && !voice) || e.kind === 'cannon';
    if (strong && !stops) {
      // the Great Spark goes on through, touching each one once
      const hit = b.getData('hit') as Enemy[];
      if (hit.includes(e)) return;
      hit.push(e);
      this.shock(e.x, e.y, SPELLS.spark.color, 1.6);
      this.damage(e, 5 + heroLevel(), false);
      return;
    }
    this.killBolt(b, stops);
    if (e.kind === 'ombra' && !voice) {
      // magic has no power over indifference
      this.toastOnce('ombra', t('magicNotEnough'), 2500, '#ffb3c1');
      sfx.blocked();
      return;
    }
    this.damage(e, voice ? 1 : 2 + Math.floor((heroLevel() - 1) / 4), voice);
  }

  private damage(e: Enemy, n: number, voice: boolean): void {
    if (!e.active) return;
    if (e.kind === 'ombra' && !voice) return;
    if (e.kind === 'cannon') {
      this.toastOnce('cannonImmune', t('cannonImmune'), 3000, '#ffb3c1');
      return;
    }
    // the bosses have a weak moment: a bulldozer stuck in the mud, the eye of the storm when it opens
    if ((e.kind === 'granruspa' && e.state !== 3) || (e.kind === 'occhio' && e.state !== 2)) {
      this.toastOnce(e.kind, t(e.kind === 'granruspa' ? 'bladeImmune' : 'eyeClosed'), 4000, '#ffb3c1');
      sfx.blocked();
      return;
    }
    const great = GREATS[e.kind];
    if (great && great.guard !== 'open' && e.state !== 3) {
      this.toastOnce('greatGuard', t(great.guard === 'shell' ? 'greatShell' : 'greatCourt'), 5000, '#ffb3c1');
      if (!voice) sfx.blocked();
      this.shock(e.x, e.y, great.tint, 1.2);
      return;
    }
    e.setTintFill(0xffffff);
    this.time.delayedCall(70, () => e.active && e.clearTint());
    sfx.hit();
    if (e.kind === 'nuberottami') {
      // the junk cloud doesn't break: every hit pushes it down, toward the air that burns it into light
      e.homeY += (n * 9) / TOUGH[difficulty()];
      return;
    }
    e.hp -= n * SPELL_HIT[difficulty()];
    if (!e.boss && e.kind !== 'pompa' && e.kind !== 'goccia' && e.kind !== 'rovi' && !BIG.includes(e.kind)) e.setVelocityX(Math.sign(e.x - this.player.x) * 60);
    if (e.hp <= 0) this.purifyEnemy(e);
  }

  private purifyEnemy(e: Enemy): void {
    const x = e.x;
    const y = e.y;
    if (e.kind === 'ombra') {
      // indifference is not destroyed: it becomes a person who joins
      e.destroy();
      this.sparks.explode(26, x, y);
      const key = `freed_${this.def.id}_${this.freed++}`;
      const look = randomLook(rng(900 + this.freed * 13 + this.def.id));
      buildCharacterSheet(this, key, look, npcPalette(look));
      this.addAlly(key, x, y);
      this.score += 2;
      this.award(PTS.shadow, x, y);
      this.ui.toast(t('shadowFreed'), '#ffc8ef');
      sfx.ally();
      return;
    }
    // nothing is destroyed: every monster turns into what it was before the pollution
    if ((e.getData('i') as number) >= 0) {
      this.mark(`e${e.getData('i')}`);
      this.sect(e.homeX, 0, false, e.boss ? 6 : BIG.includes(e.kind) ? 3 : 1);
    }
    this.transformFx(e);
    e.destroy();
    const big = e.boss;
    this.sparks.explode(big ? 120 : 22, x, y);
    this.fireflies.explode(big ? 60 : 12, x, y);
    this.shake = big ? 10 : 3;
    sfx.purify();
    const flowers = big ? 14 : BIG.includes(e.kind) ? 8 : 3;
    for (let i = 0; i < flowers; i++) this.sprout(x + (Math.random() - 0.5) * (big ? 120 : 24), y);
    const hungry = Object.keys(world().asks ?? {})[0] as AnimalKey | undefined;
    if (hungry && !big) this.addFood(x, this.groundBelow(x, y) - 9, hungry);
    const great = BIG.includes(e.kind);
    this.score += big ? 6 : great ? 3 : 1;
    this.award(big ? PTS.boss : great ? PTS.monster * 4 : PTS.monster, x, y);
    if (e.kind === 'pompa') this.freeNear(['pump'], x, y, 220);
    if (e.kind === 'occhio') this.endStorm();
    if (big) {
      this.boss = undefined;
      this.finale(x, y);
      // the small ones it had called are healed with it
      for (const m of this.court()) this.time.delayedCall(200 + Math.random() * 500, () => m.active && this.purifyEnemy(m));
      this.cameras.main.flash(500, 255, 240, 200);
      this.bright.flash(500, 255, 240, 200);
      this.exitActive = true;
      this.exit?.setVisible(true).setAlpha(0);
      this.exitGlow?.setVisible(true);
      if (this.exit) this.tweens.add({ targets: this.exit, alpha: 1, duration: 800 });
      // what it was before the pollution leaves you a gift, yours for good
      const gift = GIFTS[e.kind];
      const w = world();
      if (!w.flags.includes(`greatok:${e.kind}`)) {
        w.flags.push(`great:${e.kind}`, `greatok:${e.kind}`);
        persist();
        // a place saved: the hero's heart grows with it
        this.maxHp = heroHearts();
        this.hp = this.maxHp;
        this.time.delayedCall(600, () => this.ui.toast(`❤ ${t('placeHeart')}`, '#ffb3c1'));
      }
      if (gift && !w.gifts?.includes(gift)) {
        (w.gifts ??= []).push(gift);
        persist();
        this.maxHp = heroHearts();
        this.hp = this.maxHp;
        this.time.delayedCall(1200, () => {
          this.busy = true;
          this.physics.pause();
          this.ui.dialog(lines(`gift_${gift}`), this.portraitOf(), () => {
            this.physics.resume();
            this.busy = false;
          });
        });
      }
    }
  }

  /**
   * The monster changes shape in a flash of light: oil becomes a drop of clean water that soaks into the soil,
   * smog a white cloud that rises, a mute sheet a page of light, King Tar a tree.
   */
  private transformFx(e: Enemy): void {
    const { x, y } = e;
    const kind: EnemyKind = e.kind === 'melmone' || e.kind === 'goccia' ? 'melmoso' : e.kind === 'fumone' ? 'fumarola' : e.kind;
    const big = e.boss;
    const ghost = this.glowy(this.add.sprite(x, y, e.texture.key, e.frame.name).setFlipX(e.flipX).setTintFill(0xffffff).setDepth(6));
    this.tweens.add({ targets: ghost, scaleX: 0, scaleY: 1.3, alpha: 0, duration: 260, ease: 'Quad.in', onComplete: () => ghost.destroy() });
    this.shock(x, y, 0xfff2a8, big ? 5 : 1.6);
    this.time.delayedCall(140, () => this.shock(x, y, 0x9ff3ff, big ? 7 : 2.4));
    const halo = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xfff2a8).setScale(0.4).setDepth(6));
    this.tweens.add({ targets: halo, scale: big ? 4 : 1.6, alpha: 0, duration: 700, onComplete: () => halo.destroy() });
    const gy = this.groundBelow(x, y);
    // what grows from the ground stays there, in color
    const grow = (key: string, at: number, scale = 1, delay = 200) => {
      const o = this.glowy(this.add.image(at, gy + 1, key).setOrigin(0.5, 1).setDepth(3).setScale(0));
      this.tweens.add({ targets: o, scale, duration: big ? 1400 : 700, ease: 'Back.out', delay });
      return o;
    };
    if (kind === 'rovi') {
      // the dry brambles turn green and flower
      grow('flora', x - 4, 1.2).setFrame(0).setTint(0x6fd86a);
      grow('flora', x + 4, 1).setFrame(1).setTint(0xffb3e1);
      return;
    }
    if (GREATS[kind]) return this.transformGreat(kind, x, y);
    if (kind === 'boss') {
      // a tree grows where King Tar stood
      grow('tree', x);
      return;
    }
    if (kind === 'ruspa' || kind === 'granruspa') {
      // the bulldozer sinks into a soft mound of earth, and seedlings sprout on it
      grow('mound', x, kind === 'granruspa' ? 2.4 : 1.6);
      if (kind === 'granruspa') grow('tree', x + 4, 1, 900);
      return;
    }
    if (kind === 'pompa') {
      // the pump turns back into the spring it was drying up
      grow('spring', x);
      return;
    }
    if (kind === 'occhio') {
      // the storm opens into a rainbow
      const bow = this.glowy(this.add.graphics().setDepth(-4).setAlpha(0).setBlendMode('ADD'));
      [0xff6a6a, 0xffb04a, 0xffe27a, 0x7ae07a, 0x6ab0ff, 0x9a7aff].forEach((c, i) => bow.lineStyle(5, c, 0.55).beginPath().arc(x, y + 120, 150 - i * 5, Math.PI, 0).strokePath());
      this.tweens.add({ targets: bow, alpha: 1, duration: 1600, delay: 300, hold: 9000, yoyo: true, onComplete: () => bow.destroy() });
      return;
    }
    if (kind === 'rottame' || kind === 'nuberottami') {
      // the junk falls and burns in the air into shooting stars
      const n = kind === 'nuberottami' ? 26 : 1;
      for (let i = 0; i < n; i++) this.time.delayedCall(i * 110, () => this.shootingStar(x + (Math.random() - 0.5) * (n > 1 ? 200 : 0), y + (Math.random() - 0.5) * (n > 1 ? 60 : 0)));
      return;
    }
    if (kind === 'caldana' || kind === 'vortice') {
      // the heat wave turns into snowflakes; the dust whirl into a light rain
      const snow = kind === 'caldana';
      const cloud = this.glowy(this.add.image(x, y - 4, 'cloud').setDepth(6).setScale(0).setTint(snow ? 0xffffff : 0xd8e8f8));
      this.tweens.add({ targets: cloud, scale: 0.6, duration: 260, delay: 180, ease: 'Back.out' });
      this.tweens.add({ targets: cloud, x: x - 30, y: y - 30, alpha: 0, duration: 2600, delay: 1200, onComplete: () => cloud.destroy() });
      for (let i = 0; i < 14; i++) {
        const fx = x + (Math.random() - 0.5) * 24;
        const f = this.glowy(this.add.image(fx, y, snow ? 'dot' : 'drop').setDepth(6).setAlpha(0).setTint(snow ? 0xffffff : 0xbfe8ff).setScale(snow ? 0.8 : 0.5));
        this.tweens.add({ targets: f, alpha: 1, y: gy - 2, x: fx - (snow ? 14 : 4), duration: snow ? 1800 : 700, delay: 300 + i * 90, ease: 'Linear', onComplete: () => this.tweens.add({ targets: f, alpha: 0, duration: 400, onComplete: () => f.destroy() }) });
      }
      return;
    }
    if (kind === 'nebbia') {
      // the grey mist clears into warm light
      const l = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xfff2c8).setScale(0.3).setDepth(6));
      this.tweens.add({ targets: l, scale: 2.4, alpha: 0, duration: 1800, delay: 180, onComplete: () => l.destroy() });
      this.fireflies.explode(10, x, y);
      return;
    }
    const key = kind === 'melmoso' || kind === 'sacchetto' ? 'drop' : kind === 'fumarola' ? 'cloud' : 'pagelit';
    const o = this.glowy(this.add.image(x, y, key).setDepth(6).setScale(0));
    this.tweens.add({ targets: o, scale: kind === 'fumarola' ? 0.8 : kind === 'melmoso' ? 2.5 : 1, duration: 260, delay: 180, ease: 'Back.out' });
    if (kind === 'melmoso') {
      // the clean drop bounces once and soaks into the ground
      this.tweens.add({ targets: o, y: y - 14, duration: 260, delay: 440, ease: 'Sine.out', yoyo: true, onComplete: () => {
        this.tweens.add({ targets: o, y: gy, scaleY: 0.2, alpha: 0, duration: 300, onComplete: () => o.destroy() });
      } });
    } else if (kind === 'fumarola') {
      this.tweens.add({ targets: o, y: y - 90, x: x - 20, alpha: 0, duration: 3200, delay: 440, ease: 'Sine.in', onComplete: () => o.destroy() });
    } else {
      // the page flutters up and fades into light
      this.tweens.add({ targets: o, y: y - 60, angle: { from: -12, to: 12 }, alpha: 0, duration: 2200, delay: 440, onComplete: () => o.destroy() });
    }
  }

  /** A shooting star: a streak of light falling down to the left, the way the wind of the world goes. */
  private shootingStar(x: number, y: number): void {
    const head = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xfff2c8).setScale(0.3).setDepth(7));
    const tail = this.glowy(this.add.image(x, y, 'streak').setBlendMode('ADD').setTint(0xffd8a0).setAngle(-50).setScale(1, 2).setDepth(7).setAlpha(0.8));
    this.tweens.add({ targets: [head, tail], x: x - 90, y: y + 110, alpha: 0, duration: 900, ease: 'Quad.in', onComplete: () => {
      head.destroy();
      tail.destroy();
    } });
  }

  /** The storm is over: the waves calm down and the sea goes back to its place. */
  private endStorm(): void {
    this.storm = false;
    // the waves still rolling in settle down
    for (const w of this.waveList) this.tweens.add({ targets: w.img, alpha: 0, scaleY: 0.2, duration: 600, onComplete: () => w.img.destroy() });
    this.waveList = [];
    const sea = this.sea;
    if (!sea || this.seaY0 === undefined) return;
    this.tweens.killTweensOf(this.tideTarget);
    this.tweens.addCounter({ from: sea.y, to: this.seaY0, duration: 6000, ease: 'Sine.inOut', onUpdate: (tw) => {
      sea.y = tw.getValue() ?? sea.y;
      this.drawSea();
    } });
  }

  /** The y of the ground under a point (or the point itself if there is none). */
  private groundBelow(x: number, y: number): number {
    let ty = Math.floor(y / TILE);
    const tx = Math.floor(x / TILE);
    while (ty < this.nRows && !this.layer.getTileAt(tx, ty)) ty++;
    return ty < this.nRows ? ty * TILE : y;
  }

  /** A flower grows on the ground below a purified spot. */
  private sprout(x: number, y: number): void {
    let ty = Math.floor(y / TILE);
    const tx = Math.floor(x / TILE);
    while (ty < this.nRows && !this.layer.getTileAt(tx, ty)) ty++;
    if (ty >= this.nRows) return;
    const tile = this.layer.getTileAt(tx, ty);
    if (!tile || [3, 7, 10].includes(tile.index)) return;
    // what grows depends on where you are: no flowers among the ice, in a cave, under the sea or in the void
    const th = this.def.theme;
    const wet = !!this.sea && ty * TILE > this.sea.y + 8 && this.sea.spans.some(([a, c]) => x > a && x < c);
    const kinds = wet || th === 6 || th === 11 ? [4, 5] : th === 9 ? [0, 1] : th === 15 ? [2, 3] : th === 13 ? [6] : undefined;
    const pick = kinds ? kinds[Math.floor(Math.random() * kinds.length)] : Math.floor(Math.random() * 5);
    const f = this.glowy(this.add.image(x, ty * TILE + 1, kinds ? 'growth' : 'flower', pick).setOrigin(0.5, 1).setDepth(4).setScale(0));
    this.tweens.add({ targets: f, scale: 1, duration: 500, ease: 'Back.out', delay: Math.random() * 300 });
  }

  private purifyPool(pool: Pool): void {
    pool.oil = false;
    this.mark(`p${pool.i}`);
    for (const f of pool.fx) f.destroy();
    pool.img.setTexture('water');
    this.toBright(pool.img);
    for (let x = pool.x0 + 6; x < pool.x1; x += 10) {
      this.sparks.explode(4, x, pool.y - 6);
      this.fireflies.explode(4, x, pool.y - 6);
    }
    this.shock((pool.x0 + pool.x1) / 2, pool.y - 4, 0x9ff3ff, 2.2);
    this.sprout(pool.x0 - 4, pool.y - 4);
    this.sprout(pool.x1 + 4, pool.y - 4);
    this.score += 2;
    this.sect(pool.x0, 0, false, 2);
    this.award(PTS.pool, (pool.x0 + pool.x1) / 2, pool.y);
    sfx.purify();
  }

  private updatePools(): void {
    const p = this.player;
    // oil bubbles and fumes; closed barriers breathe darkness too
    for (const pool of this.pools)
      if (pool.oil) {
        pool.img.tilePositionX = this.time.now / 260; // the surface crawls
        if (Math.abs((pool.x0 + pool.x1) / 2 - p.x) < 320 && Math.random() < 0.3)
          this.gloom.emitParticleAt(pool.x0 + Math.random() * (pool.x1 - pool.x0), pool.y - 3);
      }
    for (const g of this.gates)
      if (!g.open && g.def.kind !== 'bridge' && Math.abs(g.x - p.x) < 320 && Math.random() < 0.15)
        this.gloom.emitParticleAt(g.x + (Math.random() - 0.5) * 26, g.img.y + (Math.random() - 0.5) * 60);
    for (const pool of this.pools)
      if (pool.oil && p.x > pool.x0 + 2 && p.x < pool.x1 - 2 && Math.abs(p.y + 16 - pool.y) < 6) this.hurt(p.x - this.facing * 10);
  }

  // ------------------------------------------------------------------ enemies
  private updateEnemies(dt: number): void {
    const p = this.player;
    this.bossWeather(dt);
    for (const o of this.enemies.getChildren().slice()) {
      const e = o as Enemy;
      if (!e.active) continue;
      e.t += dt;
      (e.getData('ember') as Phaser.GameObjects.Image).setPosition(e.x, e.y);
      if (e.kind !== 'cannon' && Math.random() < dt * (e.boss ? 30 : 7))
        this.gloom.emitParticleAt(e.x + (Math.random() - 0.5) * e.width * 0.7, e.y + (Math.random() - 0.3) * e.height * 0.5);
      const b = e.body as Phaser.Physics.Arcade.Body;
      const dx = p.x - e.x;
      const dist = Math.abs(dx);
      if (dist > 420 && !e.boss) {
        b.setVelocity(0, b.allowGravity ? b.velocity.y : 0);
        continue;
      }
      // the great ones gather themselves for the next blow sooner
      if (e.boss && this.bossAwake) e.timer -= dt * (BOSS_PACE[difficulty()] - 1);
      if (GREATS[e.kind]) {
        this.updateGreat(e, dt, dx, dist);
        continue;
      }
      switch (e.kind) {
        case 'melmoso': {
          const ahead = this.layer.getTileAtWorldXY(e.x + e.dir * 10, e.y + 12);
          e.timer -= dt;
          if (e.state === 1) {
            // it gathers itself, then leaps at you
            b.setVelocityX(0);
            e.setScale(1.15, 0.75);
            if (e.timer <= 0) {
              e.state = 2;
              e.timer = 0.25;
              e.setScale(1);
              b.setVelocity(Math.sign(dx || e.dir) * 150, -215);
            }
            break;
          }
          if (e.state === 2) {
            if (e.timer <= 0 && b.blocked.down) {
              e.state = 0;
              e.timer = 1.7;
            }
            break;
          }
          if (b.blocked.left) e.dir = 1;
          else if (b.blocked.right) e.dir = -1;
          else if (b.blocked.down && !ahead) e.dir *= -1;
          if (b.blocked.down) b.setVelocityX(e.dir * 40);
          e.setFlipX(e.dir < 0);
          // in the one world the oil has learned to defend itself: close on its own ledge, it leaps
          if (b.blocked.down && e.timer <= 0 && dist < 84 && Math.abs(p.y - e.y) < 22) {
            e.state = 1;
            e.timer = 0.45;
            e.setFlipX(dx < 0);
          }
          break;
        }
        case 'melmone': {
          // it walks its ledge slowly; when you are near it rears up and slams down, and the oil splashes both ways
          const ahead = this.layer.getTileAtWorldXY(e.x + e.dir * 22, b.bottom + 4);
          e.timer -= dt;
          if (e.state === 1) {
            b.setVelocityX(0);
            e.setScale(2.1, 2.9);
            if (e.timer <= 0) {
              e.state = 0;
              e.timer = 2.6;
              e.setScale(2.4);
              this.shake = 6;
              this.shock(e.x, b.bottom, 0xb04aff, 1.8);
              for (const s of [-1, 1]) {
                const g = this.physics.add.image(e.x + s * 14, b.bottom - 6, 'glob');
                this.enemyShots.add(g);
                this.world(g);
                g.setDepth(8).setTint(0x6a3a8a).setVelocity(s * 120, -150);
              }
            }
            break;
          }
          if (b.blocked.left) e.dir = 1;
          else if (b.blocked.right) e.dir = -1;
          else if (b.blocked.down && !ahead) e.dir *= -1;
          if (b.blocked.down) b.setVelocityX(e.dir * 26);
          e.setFlipX(e.dir < 0);
          if (b.blocked.down && e.timer <= 0 && dist < 130 && Math.abs(p.y - e.y) < 60) {
            e.state = 1;
            e.timer = 0.6;
          }
          break;
        }
        case 'fumone':
          // a great cloud of smog: it drifts toward you and breathes out puffs that sting
          b.setVelocityX(dist < 260 ? Math.sign(dx) * 16 : 0);
          e.y = e.homeY + Math.sin(e.t * 1.4) * 12;
          b.setVelocityY(0);
          e.setFlipX(dx < 0);
          e.timer -= dt;
          if (dist < 230 && e.timer <= 0) {
            e.timer = 2.4;
            const a = Math.atan2(p.y - e.y, dx);
            const g = this.physics.add.image(e.x, e.y, 'glob');
            this.enemyShots.add(g);
            this.world(g);
            (g.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
            g.setDepth(8).setTint(0x8a8a9a).setScale(1.4).setVelocity(Math.cos(a) * 95, Math.sin(a) * 95);
            this.time.delayedCall(3200, () => g.active && g.destroy());
            this.puff.explode(6, e.x, e.y);
          }
          break;
        case 'goccia':
          b.setVelocity(0, 0);
          e.timer -= dt;
          if (dist < 260 && e.timer <= 0) {
            e.timer = 1.9;
            const g = this.physics.add.image(e.x, e.y + 6, 'glob');
            this.enemyShots.add(g);
            this.world(g);
            g.setDepth(8).setTint(0x6a3a8a).setScale(0.8);
          }
          break;
        case 'rovi':
          b.setVelocity(0, 0);
          break;
        case 'fumarola':
          b.setVelocityX(dist < 220 ? Math.sign(dx) * 22 : 0);
          e.y = e.homeY + Math.sin(e.t * 2) * 10;
          b.setVelocityY(0);
          e.setFlipX(dx < 0);
          break;
        case 'cannon':
          // it fires shells at you: sparks can't stop a weapon, only Transform can
          e.setFlipX(dx < 0);
          e.timer -= dt;
          if (dist < 240 && e.timer <= 0) {
            e.timer = 2.4;
            const g = this.physics.add.image(e.x + Math.sign(dx) * 12, e.y - 4, 'glob');
            this.enemyShots.add(g);
            this.world(g);
            g.setDepth(8).setTint(0x8a8a9a).setVelocity(Math.sign(dx) * Math.min(200, dist * 0.9), -200);
            this.puff.explode(6, e.x + Math.sign(dx) * 12, e.y - 4);
          }
          break;
        case 'ruspa': {
          // it drives to the nearest giant tree and fells it; when there is none left, it comes for you
          if (e.timer > 0) {
            e.timer -= dt;
            b.setVelocityX(0);
            break;
          }
          let target: BigTree | undefined;
          for (const tr of this.bigTrees) if (!tr.down && Math.abs(tr.x - e.x) < 300 && (!target || Math.abs(tr.x - e.x) < Math.abs(target.x - e.x))) target = tr;
          const tx = target ? target.x : dist < 260 ? p.x : e.x;
          const d = Math.sign(tx - e.x);
          if (target && Math.abs(target.x - e.x) < 34) {
            this.fellTree(target, d || 1);
            e.timer = 1.4;
            break;
          }
          if (b.blocked.left || b.blocked.right) e.timer = 0.8;
          // it does not drive off a ledge: it waits at the edge
          const ahead = this.layer.getTileAtWorldXY(e.x + d * 30, b.bottom + 4) || this.mudAt(e.x + d * 30, b.bottom + 8);
          b.setVelocityX(b.blocked.down && !ahead ? 0 : d * (this.inMud(e.x, b.bottom) ? 10 : 46));
          if (d) e.setFlipX(d < 0);
          if (d && Math.random() < dt * 4) this.puff.emitParticleAt(e.x - d * 16, e.y - 20, 1);
          break;
        }
        case 'granruspa':
          this.updateGranRuspa(e, dt, dx, dist);
          break;
        case 'pompa':
          // it pumps the marsh dry, and spits mud at whoever comes near
          e.timer -= dt;
          if (dist < 220 && e.timer <= 0) {
            e.timer = 2.6;
            const g = this.physics.add.image(e.x, e.y - 12, 'glob');
            this.enemyShots.add(g);
            this.world(g);
            g.setDepth(8).setTint(0x6a4a32).setVelocity(Math.sign(dx) * Math.min(170, dist * 0.8), -230);
            this.puff.explode(4, e.x, e.y - 12);
          }
          break;
        case 'caldana':
          // a wave of heat: it hovers, follows you slowly, and near it the magic dries up
          e.x += (e.homeX + Math.sin(e.t * 0.9) * 24 - e.x) * dt * 2;
          if (dist < 170) e.homeX += Math.sign(dx) * 16 * dt;
          e.y = e.homeY + Math.sin(e.t * 2.2) * 6;
          b.setVelocity(0, 0);
          if (Phaser.Math.Distance.Between(e.x, e.y, p.x, p.y) < 44) {
            this.energy = Math.max(0, this.energy - 14 * dt);
            this.toastOnce('heat', t('heatAura'), 8000, '#ffb37a');
          }
          break;
        case 'rottame':
          // a piece of junk in orbit: it turns around its spot, and its spot slowly comes toward you
          if (dist < 220) {
            e.homeX += Math.sign(dx) * 14 * dt;
            e.homeY += Math.sign(p.y - e.homeY) * 10 * dt;
          }
          e.setPosition(e.homeX + Math.cos(e.t * 1.4) * 22, e.homeY + Math.sin(e.t * 1.4) * 14);
          e.setAngle(e.t * 40);
          b.setVelocity(0, 0);
          break;
        case 'nebbia':
          // the grey mist: it drifts and thins, it doesn't attack
          e.x += (e.homeX + Math.sin(e.t * 0.6) * 30 - e.x) * dt;
          if (dist < 150) e.homeX += Math.sign(dx) * 10 * dt;
          e.y = e.homeY + Math.sin(e.t * 1.3) * 4;
          e.setAlpha(0.7 + Math.sin(e.t * 2) * 0.15);
          b.setVelocity(0, 0);
          break;
        case 'occhio':
          this.updateOcchio(e, dt, dx, dist);
          break;
        case 'nuberottami':
          this.updateNube(e, dt, dx, dist);
          break;
        case 'tarma':
        case 'vortice':
        case 'sacchetto': {
          // the Sacchetto drifts like a jellyfish and darts at you, as the moth does
          const lamp = e.getData('lamp') as Lamp | undefined;
          if (lamp && this.lamps.includes(lamp)) {
            // drawn to the light
            const a = Phaser.Math.Angle.Between(e.x, e.y, lamp.img.x, lamp.img.y);
            b.setVelocity(Math.cos(a) * 70, Math.sin(a) * 70);
            break;
          }
          if (e.state === 0) {
            e.x += (e.homeX + Math.sin(e.t * 1.6) * 20 - e.x) * dt * 3;
            e.y = e.homeY + Math.sin(e.t * 4) * 6;
            b.setVelocity(0, 0);
            if (dist < 100 && Math.abs(p.y - e.y) < 90 && e.timer <= 0) {
              e.state = 1;
              e.timer = 1.1;
              const a = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
              b.setVelocity(Math.cos(a) * 90, Math.sin(a) * 90);
            }
          } else {
            if (e.timer <= 0) {
              e.state = 0;
              e.timer = 1.5;
            }
          }
          e.timer -= dt;
          e.setFlipX(dx < 0);
          break;
        }
        case 'ombra':
          if (dist < 160) b.setVelocityX(Math.sign(dx) * 26);
          else b.setVelocityX(0);
          e.setFlipX(dx < 0);
          e.setAlpha(0.85 + Math.sin(e.t * 3) * 0.1);
          break;
        case 'boss':
          this.updateBoss(e, dt, dx, dist);
          break;
      }
    }
  }

  /**
   * The Great Bulldozer: its blade is too hard for magic. It winds up and charges; if it drives into the mud it
   * sinks, and while it is stuck it can be purified.
   */
  private updateGranRuspa(e: Enemy, dt: number, dx: number, dist: number): void {
    const b = e.body as Phaser.Physics.Arcade.Body;
    if (!this.bossAwake) {
      if (dist < 240) this.bossAwake = true;
      else return;
    }
    e.timer -= dt;
    const look = (d: number) => d && e.setFlipX(d < 0);
    switch (e.state) {
      case 0: // it rolls toward you
        b.setVelocityX(Math.sign(dx) * 26);
        look(Math.sign(dx));
        if (e.timer <= 0) {
          e.state = 1;
          e.timer = 1;
          e.dir = Math.sign(dx) || -1;
          b.setVelocityX(0);
          e.anims.pause();
        }
        break;
      case 1: // it revs up: smoke and a shudder
        e.x += Math.sin(e.t * 60) * 0.6;
        if (Math.random() < dt * 20) this.puff.emitParticleAt(e.x - e.dir * 30, e.y - 38, 1);
        if (e.timer <= 0) {
          e.state = 2;
          e.timer = 2.2;
          e.anims.resume();
          this.shake = 3;
        }
        break;
      case 2: // the charge
        b.setVelocityX(e.dir * 170);
        look(e.dir);
        if (Math.random() < dt * 20) this.puff.emitParticleAt(e.x - e.dir * 38, e.y + 30, 1);
        const mud = this.mudAt(e.x, b.bottom, true);
        if (mud) {
          // it is far wider than the hollow, but its weight drags it down into the middle
          e.state = 3;
          e.timer = 4.5;
          e.x = (mud.x0 + mud.x1) / 2;
          b.setVelocityX(0);
          e.anims.stop();
          e.setFrame(2);
          this.puff.explode(16, e.x, b.bottom - 4);
          this.shake = 6;
          this.toastOnce('stuckMud', t('bulldozerStuck'), 30000, '#9fffb0');
        } else if (e.timer <= 0 || b.blocked.left || b.blocked.right) {
          if (b.blocked.left || b.blocked.right) this.shake = 5;
          e.state = 0;
          e.timer = 2.2;
        }
        break;
      default: // stuck in the mud: now the magic can reach it
        b.setVelocityX(0);
        if (e.timer <= 0) {
          e.state = 0;
          e.timer = 2.5;
          e.play('granruspa-loop');
          b.setVelocity(-e.dir * 90, -220); // it heaves itself out, backwards
        }
    }
  }

  /** The Eye of the Storm: closed it sends whirls and gusts; for a few seconds it opens, and the light can reach it. */
  private updateOcchio(e: Enemy, dt: number, dx: number, dist: number): void {
    const b = e.body as Phaser.Physics.Arcade.Body;
    if (!this.bossAwake) {
      if (dist < 280) this.bossAwake = true;
      else return;
    }
    e.homeX += Math.sign(dx) * Math.min(Math.abs(dx), 20) * dt;
    e.setPosition(e.homeX + Math.sin(e.t * 0.7) * 20, e.homeY + Math.sin(e.t * 1.3) * 8);
    b.setVelocity(0, 0);
    e.timer -= dt;
    const phase = (state: number, frame: number, timer: number) => {
      e.state = state;
      e.setFrame(frame);
      e.timer = timer;
    };
    if (e.state === 0) {
      e.dir -= dt;
      if (e.dir <= 0) {
        e.dir = 1.7;
        if (this.enemies.getChildren().filter((o) => (o as Enemy).kind === 'vortice' && o.active).length < 4 && Math.random() < 0.55) {
          this.addEnemy('vortice', e.x - 20, e.y + 40);
          this.scoreTotal += 1;
        } else if (dist < 320) this.gust();
      }
      if (e.timer <= 0) {
        phase(1, 1, 0.8);
        e.setData('opening', true);
      }
    } else if (e.state === 1) {
      // half open: on its way to opening, or to closing again
      if (e.timer <= 0) {
        if (e.getData('opening')) phase(2, 2, 2.8);
        else phase(0, 0, 5);
      }
    } else if (e.timer <= 0) {
      phase(1, 1, 0.6);
      e.setData('opening', false);
    }
  }

  /** The Cloud of Junk: every hit pushes it down; where the air begins it burns into shooting stars. */
  private updateNube(e: Enemy, dt: number, dx: number, dist: number): void {
    const b = e.body as Phaser.Physics.Arcade.Body;
    if (!this.bossAwake) {
      if (dist < 260) this.bossAwake = true;
      else return;
    }
    const y0 = e.getData('y0') as number;
    const burn = this.burnY ?? y0 + 200;
    e.homeY = Math.max(y0, e.homeY - 5 * dt); // it drifts back up, slowly
    e.homeX += Math.sign(dx) * Math.min(Math.abs(dx), 30) * dt;
    e.setPosition(e.homeX + Math.sin(e.t * 0.8) * 14, e.homeY + Math.sin(e.t * 1.6) * 5);
    b.setVelocity(0, 0);
    e.hp = Math.max(1, Math.round(e.maxHp * (1 - (e.homeY - y0) / (burn - y0))));
    if (e.y + e.height * 0.3 >= burn) {
      this.purifyEnemy(e);
      return;
    }
    e.timer -= dt;
    if (e.timer <= 0) {
      e.timer = 2.2 + Math.random();
      if (this.enemies.getChildren().filter((o) => (o as Enemy).kind === 'rottame' && o.active).length < 4 && Math.random() < 0.5) {
        this.addEnemy('rottame', e.x, e.y + 20);
        this.scoreTotal += 1;
      } else
        for (let i = -1; i <= 1; i++) {
          const g = this.physics.add.image(e.x, e.y + 10, 'glob');
          this.enemyShots.add(g);
          this.glowy(g);
          (g.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
          const a = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y) + i * 0.25;
          g.setDepth(8).setTint(0x9a9ab0).setVelocity(Math.cos(a) * 90, Math.sin(a) * 90);
          this.time.delayedCall(4000, () => g.active && g.destroy());
        }
    }
  }

  // ------------------------------------------------------------------ the great ones

  /** A bolt across the open sky near x, with its flash and, a moment later, its thunder. Never under a roof, the sea or the void. */
  private lightning(x: number, power = 1): void {
    if (!this.skyOpen) return this.shock(x, this.player.y - 30, 0xd8c8ff, 6 * power);
    const view = this.cameras.main.worldView;
    const pts: [number, number][] = [[x, view.y - 6]];
    const end = view.y + 70 + Math.random() * 70;
    while (pts[pts.length - 1][1] < end) {
      const [px, py] = pts[pts.length - 1];
      pts.push([px + (Math.random() - 0.5) * 34, py + 8 + Math.random() * 16]);
    }
    const g = this.glowy(this.add.graphics().setDepth(9).setBlendMode('ADD'));
    for (const [w, c, a] of [[6, 0x9fb8ff, 0.35], [2, 0xffffff, 1]] as [number, number, number][]) {
      g.lineStyle(w, c, a).beginPath().moveTo(pts[0][0], pts[0][1]);
      for (const [px, py] of pts.slice(1)) g.lineTo(px, py);
      g.strokePath();
    }
    this.tweens.add({ targets: g, alpha: 0, duration: 90, delay: 70, yoyo: true, repeat: 1, onComplete: () => g.destroy() });
    this.cameras.main.flash(110, 210, 220, 255);
    this.bright.flash(110, 210, 220, 255);
    if (power > 0.7) this.shake = Math.max(this.shake, 4);
    this.time.delayedCall(260 + (1 - power) * 600, () => sfx.thunder(power));
  }

  /** True where there is a sky to speak of: not in a cave, under the sea or out in the void. */
  private get skyOpen(): boolean {
    return !this.def.space && this.def.theme !== 15 && !this.def.great?.wet;
  }

  /** A great one wakes: its name across the screen, the ground shaking, rings of shadow, lightning where there is sky. */
  private bossEnter(e: Enemy): void {
    // the earth shakes and the sky answers; then everything stops, and it is shown to you up close, by name
    this.time.delayedCall(700, () => e.active && !this.finished && this.ui.presentGreat(e.kind, this.bossName));
    const w = world();
    if (!w.flags.includes(`great:${e.kind}`)) {
      w.flags.push(`great:${e.kind}`);
      persist();
    }
    this.shake = 12;
    for (let i = 0; i < 3; i++) this.time.delayedCall(i * 200, () => e.active && this.shock(e.x, e.y, 0xb04aff, 4 + i * 2.5));
    this.lightning(e.x - 70, 1);
    this.time.delayedCall(420, () => e.active && this.lightning(e.x + 60, 0.8));
    for (let i = 0; i < 40; i++) this.gloom.emitParticleAt(e.x + (Math.random() - 0.5) * e.displayWidth, e.y + (Math.random() - 0.5) * e.displayHeight);
    // it rears up before you
    const sx = e.scaleX;
    const sy = e.scaleY;
    this.tweens.add({ targets: e, scaleX: { from: sx * 1.25, to: sx }, scaleY: { from: sy * 0.7, to: sy }, duration: 600, ease: 'Back.out' });
    sfx.gate();
    // it lets you look at it before the first blow
    if (GREATS[e.kind]) e.timer = 2.6;
  }

  /** Worn down to half, it gathers everything it has left. */
  private bossRage(e: Enemy): void {
    e.setData('rage', true);
    this.ui.toast(t('greatRage', { name: this.bossName }), '#ffb3c1');
    this.shake = 8;
    this.shock(e.x, e.y, 0xff6a4a, 6);
    this.time.delayedCall(160, () => e.active && this.shock(e.x, e.y, 0xffd0a0, 8));
    for (let i = 0; i < 3; i++) this.time.delayedCall(i * 260, () => e.active && this.lightning(e.x + (i - 1) * 90, 1 - i * 0.2));
    const ember = e.getData('ember') as Phaser.GameObjects.Image;
    ember.setTint(0xff6a4a).setAlpha(0.45);
  }

  /** While a great one is awake the sky is restless: once it rages, lightning walks around it. */
  private bossWeather(dt: number): void {
    const e = this.boss;
    if (!e?.active || !this.bossAwake) return;
    if (!this.bossMet) {
      this.bossMet = true;
      this.bossEnter(e);
    }
    if (!e.getData('rage') && e.hp <= e.maxHp / 2) this.bossRage(e);
    if (!e.getData('rage')) return;
    this.boltT -= dt;
    if (this.boltT <= 0) {
      this.boltT = 2.5 + Math.random() * 3;
      this.lightning(e.x + (Math.random() - 0.5) * 260, 0.5 + Math.random() * 0.4);
    }
  }

  /** The end of a great one: time slows, a pillar of light stands where it was, rings and rays run out over the land. */
  private finale(x: number, y: number): void {
    this.setSlowMotion(true);
    this.time.delayedCall(240, () => this.setSlowMotion(false)); // the clock itself is slowed: this is over a second of play
    const gy = this.groundBelow(x, y);
    const pillar = this.glowy(this.add.image(x, gy, 'glow').setOrigin(0.5, 1).setBlendMode('ADD').setTint(0xfff2c8).setDepth(9).setScale(0.6, 0.2).setAlpha(0.9));
    this.tweens.add({ targets: pillar, scaleY: 14, scaleX: 1.6, duration: 500, ease: 'Cubic.out' });
    this.tweens.add({ targets: pillar, alpha: 0, scaleX: 0.2, duration: 1600, delay: 900, onComplete: () => pillar.destroy() });
    const rays = this.glowy(this.add.graphics().setDepth(8).setBlendMode('ADD').setPosition(x, y));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      rays.fillStyle(i % 2 ? 0xfff2a8 : 0x9ff3ff, 0.24).fillTriangle(0, 0, Math.cos(a - 0.06) * 260, Math.sin(a - 0.06) * 260, Math.cos(a + 0.06) * 260, Math.sin(a + 0.06) * 260);
    }
    rays.setScale(0.1);
    this.tweens.add({ targets: rays, scale: 1, angle: 40, duration: 900, ease: 'Cubic.out' });
    this.tweens.add({ targets: rays, alpha: 0, duration: 1200, delay: 700, onComplete: () => rays.destroy() });
    [0xfff2a8, 0x9ff3ff, 0x9fffb0, 0xffc8ef, 0xfff2a8].forEach((c, i) => this.time.delayedCall(i * 130, () => this.shock(x, y, c, 6 + i * 3)));
    // the healing runs out along the ground, both ways
    for (let k = 1; k <= 16; k++)
      this.time.delayedCall(300 + k * 110, () => {
        for (const s of [-1, 1]) {
          this.sprout(x + s * k * 18, y);
          this.sparks.explode(4, x + s * k * 18, this.groundBelow(x + s * k * 18, y) - 6);
        }
      });
    this.time.delayedCall(500, () => this.fireflies.explode(80, x, y - 20));
  }

  /** What a great one becomes: something that grows or flows, large enough to stay in the eye. */
  private transformGreat(kind: EnemyKind, x: number, y: number): void {
    const gy = this.groundBelow(x, y);
    const grow = (key: string, at: number, scale: number, delay = 300, frame?: number, base = gy) => {
      const o = this.glowy(this.add.image(at, base + 1, key, frame).setOrigin(0.5, 1).setDepth(3).setScale(0));
      this.tweens.add({ targets: o, scale, duration: 1400, ease: 'Back.out', delay });
      return o;
    };
    const rise = (key: string, n: number, tint: number, spread: number) => {
      for (let i = 0; i < n; i++) {
        const o = this.glowy(this.add.image(x + (Math.random() - 0.5) * spread, y + (Math.random() - 0.5) * 40, key).setDepth(6).setTint(tint).setAlpha(0).setScale(0.5 + Math.random() * 0.6));
        this.tweens.add({ targets: o, alpha: { from: 0.9, to: 0 }, y: o.y - 70 - Math.random() * 60, x: o.x - 10 - Math.random() * 14, duration: 2200 + Math.random() * 1400, delay: i * 70, onComplete: () => o.destroy() });
      }
    };
    switch (kind) {
      case 'chiazza':
        // the river runs clear again: a spring wells up, lily pads open around it
        grow('spring', x, 2.2);
        [-52, -26, 30, 56].forEach((dx, i) => grow('lilypad', x + dx, 1.2, 700 + i * 160));
        rise('drop', 22, 0xbfe8ff, 110);
        break;
      case 'idrovora':
        // the water it held comes back to the marsh: a great spring, and trees at its sides
        grow('spring', x, 2.8);
        grow('tree', x - 46, 1, 900);
        grow('tree', x + 44, 0.9, 1200);
        [-70, 22, 74].forEach((dx, i) => grow('lilypad', x + dx, 1.2, 1000 + i * 160));
        rise('drop', 26, 0xbfe8ff, 120);
        break;
      case 'arsura': {
        // the rain it was holding back: a cloud opens over the dry land (it drifts off with the wind, to the left)
        const cloud = this.glowy(this.add.image(x, y - 30, 'cloud').setDepth(6).setScale(0).setTint(0xdfe8f8));
        this.tweens.add({ targets: cloud, scale: 2.2, duration: 900, delay: 300, ease: 'Back.out' });
        this.tweens.add({ targets: cloud, x: x - 120, alpha: 0, duration: 4000, delay: 11000, onComplete: () => cloud.destroy() });
        this.time.addEvent({
          delay: 70,
          repeat: 150,
          startAt: -900,
          callback: () => {
            const fx = cloud.x + (Math.random() - 0.5) * 110;
            const d = this.glowy(this.add.image(fx, cloud.y + 8, 'drop').setDepth(6).setTint(0xbfe8ff).setScale(0.5));
            this.tweens.add({ targets: d, y: this.groundBelow(fx, y) - 2, x: fx - 8, duration: 520, onComplete: () => d.destroy() });
          },
        });
        for (let i = 0; i < 12; i++) grow('flora', x + (i - 5.5) * 16, 1.2, 1600 + i * 240, i % 2).setTint(i % 2 ? 0x9fffb0 : 0x6fd86a);
        break;
      }
      case 'trivella': {
        // the ice closes over the wound, and the sky answers with its own light
        [-34, 0, 30].forEach((dx, i) => grow('growth', x + dx, 3.4 - Math.abs(dx) / 40, 300 + i * 220, i % 2));
        if (!this.skyOpen) break;
        const top = this.cameras.main.worldView.y;
        for (let i = 0; i < 9; i++) {
          const band = this.glowy(this.add.image(x - 200 + i * 50, top + 46 + Math.sin(i * 1.3) * 14, 'glow').setBlendMode('ADD').setDepth(-3).setTint([0x7affc0, 0x9a8aff, 0x7ae0ff][i % 3]).setScale(1.6, 5).setAlpha(0));
          this.tweens.add({ targets: band, alpha: 0.42, duration: 1800, delay: 500 + i * 130, hold: 9000, yoyo: true, onComplete: () => band.destroy() });
          this.tweens.add({ targets: band, x: band.x - 26, scaleY: 6.2, duration: 2600, yoyo: true, repeat: 3, ease: 'Sine.inOut' });
        }
        break;
      }
      case 'isola':
        // what was thrown away is gone: sea grass and corals take the place, and the water breathes
        for (let i = 0; i < 10; i++) grow('growth', x + (i - 4.5) * 15, 1.6 + (i % 3) * 0.4, 300 + i * 120, 5);
        [-40, 6, 46].forEach((dx, i) => grow('coral', x + dx, 1.5, 900 + i * 200, i));
        rise('ring', 26, 0xbfe8ff, 120);
        break;
      case 'pallore':
        // the colours come home to the reef
        [-56, -30, -6, 20, 46].forEach((dx, i) => grow('coral', x + dx, 1.6 + (i % 2) * 0.7, 300 + i * 180, i % 3).setTint([0xffffff, 0xffc8ef, 0xfff2a8, 0x9ff3ff, 0xffb3a0][i]));
        grow('anemone', x + 66, 1.5, 1300);
        rise('dot', 40, 0xffc8ef, 150);
        rise('dot', 30, 0x9ff3ff, 150);
        break;
      case 'silenzio': {
        // the grey lifts: a warm light stays over the square, and voices can be heard again
        const dawn = this.glowy(this.add.image(x, y - 10, 'glow').setBlendMode('ADD').setTint(0xffe2a8).setDepth(-2).setScale(0.4).setAlpha(0.7));
        this.tweens.add({ targets: dawn, scale: 9, alpha: 0.22, duration: 2600, ease: 'Cubic.out' });
        grow('tree', x - 30, 1, 700);
        grow('tree', x + 36, 0.85, 1000);
        rise('dot', 40, 0xfff2a8, 160);
        for (let i = 0; i < 5; i++) this.time.delayedCall(900 + i * 260, () => sfx.note([72, 76, 79, 84, 88][i]));
        break;
      }
      case 'frana':
        // the slope holds again: earth settles, and trees take root to keep it
        grow('mound', x, 2.8);
        [-40, -8, 30].forEach((dx, i) => grow('tree', x + dx, 0.8 + (i % 2) * 0.25, 900 + i * 260));
        break;
      case 'groviglio': {
        // the roots drink clean water again: a living tree-root lights the cave
        const top = this.roofAbove(x, y);
        const o = this.glowy(this.add.image(x, top - 1, 'roottree').setOrigin(0.5, 0).setDepth(3).setScale(0));
        this.tweens.add({ targets: o, scale: 1.2, duration: 1400, ease: 'Back.out', delay: 300 });
        for (let i = 0; i < 8; i++) grow('growth', x + (i - 3.5) * 17, 1.5 + (i % 2) * 0.5, 500 + i * 150, 2 + (i % 2));
        break;
      }
    }
  }

  /** The underside of the rock above a spot (the top of the view where the sky is open). */
  private roofAbove(x: number, y: number): number {
    const tx = Math.floor(x / TILE);
    let ty = Math.floor(y / TILE);
    while (ty >= 0 && !this.layer.getTileAt(tx, ty)) ty--;
    return Math.max((ty + 1) * TILE, this.cameras.main.worldView.y - 8);
  }

  /** Something a great one throws: it does not fall, it flies where it was sent. */
  private greatShot(x: number, y: number, vx: number, vy: number, tint: number, life = 4000, sx = 1, sy = sx): Phaser.Physics.Arcade.Image {
    const s = this.physics.add.image(x, y, 'glob');
    this.enemyShots.add(s);
    this.glowy(s);
    (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    s.setDepth(8).setTint(tint).setScale(sx, sy).setVelocity(vx, vy);
    this.time.delayedCall(life, () => s.active && s.destroy());
    return s;
  }

  /** The small ones a great one has called and that still stand. */
  private court(): Enemy[] {
    return (this.enemies.getChildren() as Enemy[]).filter((o) => o.active && o.getData('court'));
  }

  private greatSummon(e: Enemy, g: GreatDef, n: number): void {
    const kind = g.minion;
    if (!kind) return;
    const ground = kind === 'melmoso';
    for (let i = 0; i < n; i++) {
      if (this.court().length >= 3) break;
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 1.1 + (Math.random() - 0.5) * 0.3;
      const x = e.x + Math.cos(a) * (ground ? 60 : 56) * (ground ? (i % 2 ? 1 : -1) : 1);
      const y = ground ? e.y : e.y + Math.sin(a) * 44;
      this.addEnemy(kind, x, y);
      const kids = this.enemies.getChildren();
      const m = kids[kids.length - 1] as Enemy;
      m.setData('court', true);
      this.scoreTotal += 1;
      this.shock(x, y, g.tint, 1.4);
      this.gloom.explode(8, x, y);
    }
  }

  /** One blow of a great one, after it has gathered itself. Returns how long the blow lasts. */
  private greatStrike(e: Enemy, g: GreatDef, a: GreatAttack, rage: boolean): number {
    const p = this.player;
    switch (a) {
      case 'fan': {
        const n = rage ? 5 : 3;
        const aim = Phaser.Math.Angle.Between(e.x, e.y, p.x, p.y);
        for (let i = 0; i < n; i++) {
          const ang = aim + (i - (n - 1) / 2) * 0.24;
          this.greatShot(e.x, e.y, Math.cos(ang) * 95, Math.sin(ang) * 95, g.tint);
        }
        return 0.5;
      }
      case 'ring': {
        const n = rage ? 14 : 10;
        const off = Math.random() * Math.PI;
        for (let i = 0; i < n; i++) {
          const ang = off + (i / n) * Math.PI * 2;
          this.greatShot(e.x, e.y, Math.cos(ang) * 68, Math.sin(ang) * 68, g.tint, 3600);
        }
        this.shock(e.x, e.y, g.tint, 4);
        return 0.7;
      }
      case 'rain': {
        const n = rage ? 8 : 5;
        for (let i = 0; i < n; i++) {
          const x = p.x + (i - (n - 1) / 2) * 30 + (Math.random() - 0.5) * 10;
          const gy = this.groundBelow(x, p.y - 8);
          // a warning light on the ground where each one will land
          const mark = this.glowy(this.add.image(x, gy - 2, 'glow').setBlendMode('ADD').setTint(g.tint).setScale(0.5, 0.2).setAlpha(0).setDepth(6));
          this.tweens.add({ targets: mark, alpha: 0.8, duration: 200, yoyo: true, repeat: 2, delay: i * 120, onComplete: () => mark.destroy() });
          this.time.delayedCall(650 + i * 120, () => e.active && this.greatShot(x, this.roofAbove(x, p.y - 8) + 6, 0, 210, g.tint, 3000, 1.1, 1.5));
        }
        return 1.6;
      }
      case 'wave': {
        const gy = this.groundBelow(e.x, e.y);
        const send = () => {
          if (!e.active) return;
          this.shake = Math.max(this.shake, 5);
          this.puff.explode(14, e.x, gy - 4);
          for (const s of [-1, 1]) this.greatShot(e.x + s * 24, gy - 6, s * 135, 0, g.tint, 2200, 1.9, 1.1);
        };
        send();
        if (rage) this.time.delayedCall(550, send);
        return rage ? 1.3 : 0.8;
      }
      case 'summon':
        this.greatSummon(e, g, rage ? 2 : 1);
        return 0.6;
      case 'court':
        this.greatSummon(e, g, 3);
        e.setData('courtUp', true);
        this.toastOnce('greatCourt', t('greatCourt'), 6000, '#ffb3c1');
        return 0.8;
      case 'pull':
        this.toastOnce('greatPull', t('greatPull'), 8000, '#c8e0ff');
        return rage ? 3 : 2.3;
      case 'dash':
        e.setData('from', { x: e.x, y: e.y });
        // a slam comes down where you stand; a swoop passes through where you are
        e.setData('to', { x: p.x, y: g.slam ? this.groundBelow(p.x, p.y - 8) - e.displayHeight * 0.34 : p.y - 4 });
        return g.slam ? 0.55 : 1.3;
    }
  }

  /**
   * The great ones of the places that had none. Each has its ground and its own blows (see GREATS), and the
   * same breath: it waits, gathers itself (you can see it coming), strikes, and, if it wears a shell, tires
   * and opens. One with a court is out of reach until the small ones around it are healed.
   */
  private updateGreat(e: Enemy, dt: number, dx: number, dist: number): void {
    const g = GREATS[e.kind]!;
    const p = this.player;
    const b = e.body as Phaser.Physics.Arcade.Body;
    b.setVelocity(0, 0);
    if (!this.bossAwake) {
      if (dist < 230 && Math.abs(p.y - e.y) < 170) this.bossAwake = true;
      else return;
    }
    if (this.busy) return;
    const rage = !!e.getData('rage');
    const quick = rage ? 0.7 : 1;
    const x0 = e.getData('x0') as number;
    const floor = e.getData('floor') as number;
    const half = e.displayHeight / 2;
    e.timer -= dt;
    const to = (state: number, timer: number, frame: number) => {
      e.state = state;
      e.timer = timer;
      e.setFrame(frame);
    };
    const rest = () => {
      to(3, (g.guard === 'court' ? 4.2 : 3.4) * (rage ? 0.85 : 1), 2);
      this.toastOnce('greatOpen', t('greatOpen'), 8000, '#9fffb0');
      this.shock(e.x, e.y, 0xfff2a8, 3);
    };
    // where it floats or stands
    if (g.move === 'hover' && e.state !== 2) {
      const want = Phaser.Math.Clamp(p.x - Math.sign(dx) * g.keep, x0 - 120, x0 + 120);
      e.homeX += Phaser.Math.Clamp(want - e.homeX, -1, 1) * g.speed * (rage ? 1.3 : 1) * dt;
      e.homeY = floor - half - (e.state === 3 ? g.low : g.alt);
    }
    const dashing = e.state === 2 && e.getData('attack') === 'dash';
    if (!dashing && g.move === 'hover') {
      e.x += (e.homeX + Math.sin(e.t * 0.8) * 5 - e.x) * Math.min(1, dt * 4);
      e.y += (e.homeY + Math.sin(e.t * 1.5) * 3 - e.y) * Math.min(1, dt * 3);
    }
    if (g.guard === 'court' && e.getData('courtUp') && e.state !== 3 && !this.court().length) {
      e.setData('courtUp', false);
      return rest();
    }
    switch (e.state) {
      case 0: // it waits, and watches you
        e.setScale(e.getData('sx') * (1 + Math.sin(e.t * 2.2) * 0.015), e.getData('sx') * (1 - Math.sin(e.t * 2.2) * 0.015));
        if (e.timer > 0) break;
        e.setData('attack', g.guard === 'court' && !e.getData('courtUp') ? 'court' : g.attacks[(e.getData('step') as number) % g.attacks.length]);
        to(1, 0.9 * quick, 1);
        break;
      case 1: // it gathers itself: it shudders, light runs to it
        if (g.move !== 'hover') e.x = x0 + Math.sin(e.t * 55) * 0.8;
        else e.x += Math.sin(e.t * 55) * 0.5;
        if (Math.random() < dt * 14) {
          const a = Math.random() * Math.PI * 2;
          const s = this.glowy(this.add.image(e.x + Math.cos(a) * 60, e.y + Math.sin(a) * 50, 'dot').setTint(g.tint).setDepth(6));
          this.tweens.add({ targets: s, x: e.x, y: e.y, alpha: 0, duration: 380, onComplete: () => s.destroy() });
        }
        if (e.timer > 0) break;
        to(2, this.greatStrike(e, g, e.getData('attack') as GreatAttack, rage), 0);
        break;
      case 2: {
        const a = e.getData('attack') as GreatAttack;
        if (a === 'pull' && dist < 300 && dist > e.displayWidth * 0.5 + 26) {
          // it draws in everything before it, you too
          const pb = p.body as Phaser.Physics.Arcade.Body;
          const s = -Math.sign(dx);
          if (!(s < 0 ? pb.blocked.left : pb.blocked.right) && !this.climbing) p.x += s * (rage ? 62 : 50) * dt;
          e.setFrame(1);
          if (Math.random() < dt * 22) {
            const sx = e.x + Math.sign(dx) * (90 + Math.random() * 150);
            const st = this.glowy(this.add.image(sx, e.y - 30 + Math.random() * 70, 'streak').setTint(g.tint).setAlpha(0.6).setDepth(12).setAngle(90));
            this.tweens.add({ targets: st, x: e.x + Math.sign(dx) * 30, alpha: 0, duration: 420, onComplete: () => st.destroy() });
          }
        }
        if (a === 'dash') {
          const from = e.getData('from') as { x: number; y: number };
          const aim = e.getData('to') as { x: number; y: number };
          const total = g.slam ? 0.55 : 1.3;
          const k = 1 - e.timer / total;
          // down on you in the first part; a swoop then climbs back
          const f = g.slam ? Phaser.Math.Easing.Cubic.In(Math.min(1, k)) : Math.sin(Math.min(1, k) * Math.PI);
          e.setPosition(from.x + (aim.x - from.x) * f, from.y + (aim.y - from.y) * f);
          e.homeX = Phaser.Math.Clamp(e.x, x0 - 120, x0 + 120);
          if (Math.random() < dt * 30) this.gloom.emitParticleAt(e.x, e.y);
        }
        if (e.timer > 0) break;
        if (a === 'dash' && g.slam) {
          // it has buried itself in the ground: the shock runs out both ways, and it lies open
          this.shake = 10;
          this.puff.explode(24, e.x, e.y + half - 6);
          const gy = this.groundBelow(e.x, e.y);
          for (const s of [-1, 1]) this.greatShot(e.x + s * 30, gy - 6, s * 135, 0, g.tint, 2000, 1.9, 1.1);
        }
        const step = (e.getData('step') as number) + (a === 'court' ? 0 : 1);
        e.setData('step', step);
        if (g.guard === 'shell' && (g.slam ? a === 'dash' : step % (rage ? 3 : 2) === 0)) rest();
        else to(0, (g.guard === 'open' ? 1.3 : 1) * quick, 0);
        break;
      }
      default: // worn out: the light it was shows through, and yours can reach it
        if (Math.random() < dt * 10) this.sparks.emitParticleAt(e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 24);
        if (e.timer <= 0) to(0, 0.8 * quick, 0);
    }
  }

  private updateBoss(e: Enemy, dt: number, dx: number, dist: number): void {
    const b = e.body as Phaser.Physics.Arcade.Body;
    if (!this.bossAwake) {
      if (dist < 230) this.bossAwake = true;
      else return;
    }
    if (this.busy) {
      b.setVelocityX(0);
      return;
    }
    e.timer -= dt;
    if (b.blocked.down) b.setVelocityX(Math.sign(dx) * 38);
    e.setFlipX(dx > 0);
    if (e.timer <= 0) {
      const r = Math.random();
      if (r < 0.35 && b.blocked.down) {
        b.setVelocity(Math.sign(dx) * 110, -380);
        this.time.delayedCall(700, () => {
          if (e.active) {
            this.shake = 6;
            this.puff.explode(12, e.x, e.y + 28);
          }
        });
      } else if (r < 0.8) {
        for (let i = 0; i < 3; i++) {
          const g = this.physics.add.image(e.x, e.y - 20, 'glob');
          this.enemyShots.add(g);
          this.world(g);
          g.setDepth(8).setVelocity(Math.sign(dx) * (70 + i * 55), -230 - i * 30);
        }
      } else if (this.enemies.countActive() < 6) {
        this.addEnemy('melmoso', e.x - Math.sign(dx) * 30, e.y + 12);
        this.scoreTotal += 1;
      }
      e.timer = 1.6 + Math.random() * 1.2;
    }
  }

  // ------------------------------------------------------------------ people
  /** The people and animals you gathered here: the animals that came along from elsewhere do not count. */
  get crew(): number {
    return this.allies.filter((a) => !a.guest).length;
  }

  private addAlly(key: string, x: number, y: number, guest = false): void {
    const s = this.glowy(this.add.sprite(x, y, key).play(`${key}-idle`).setDepth(6));
    const glow = this.glowy(this.add.image(x, y, 'glow').setBlendMode('ADD').setTint(0xfff2a8).setAlpha(0.22).setScale(0.7).setDepth(5));
    this.allies.push({ s, glow, key, guest });
    this.sparks.explode(20, x, y);
    this.cameras.main.flash(120, 255, 255, 255, true);
  }

  private updateAllies(dt: number): void {
    const n = this.trail.length;
    const p = this.player;
    this.allies.forEach((a, i) => {
      if (this.formation?.members.includes(a)) return; // holding hands: they stay where they are
      if (a.merged) return; // one with you: it is inside your light
      const seat = this.flying && i < CARPET_SEATS ? { x: p.x - this.facing * CARPET_SEAT * (i + 1), y: p.y, flip: this.facing < 0 } : undefined;
      const tp = seat ?? this.trail[Math.max(0, n - 1 - (i + 1) * 12)];
      if (!tp) return;
      // left far behind (you flew, dug or swam on without them): they come back to you as a streak of light
      if (!seat && Math.hypot(tp.x - a.s.x, tp.y - a.s.y) > 150) {
        this.sparks.explode(10, a.s.x, a.s.y);
        a.s.setPosition(tp.x, tp.y);
        this.sparks.explode(10, tp.x, tp.y);
      }
      const dx = tp.x - a.s.x;
      const k = Math.min(1, dt * (seat ? 14 : 12));
      a.s.x += dx * k;
      a.s.y += (tp.y - a.s.y) * k;
      a.s.setFlipX(tp.flip);
      a.s.play(!seat && Math.abs(dx) > 0.6 ? `${a.key}-run` : `${a.key}-idle`, true);
      a.glow.setPosition(a.s.x, a.s.y);
      // they cast nothing: only you have the magic, but with them near it is stronger (see power)
    });
  }

  private updateNpcs(talkPressed: boolean): void {
    const p = this.player;
    this.talkTarget = undefined;
    for (const n of this.npcs) {
      if (n.done) continue;
      n.s.setFlipX(p.x < n.s.x);
      if (Math.abs(p.x - n.s.x) < 30 && Math.abs(p.y - n.s.y) < 24) this.talkTarget = n;
    }
    const tt = this.talkTarget;
    const b = this.basin;
    this.nearBasin = !tt && !!b && Math.abs(p.x - b.x) < 30 && Math.abs(p.y - (b.y - 16)) < 30;
    const ec = !tt && !this.nearBasin ? this.echoes.find((o) => Math.abs(p.x - o.x) < 24 && Math.abs(p.y - o.y) < 30) : undefined;
    this.nearEcho = ec;
    for (const o of this.echoes) o.img.setVisible(o !== ec);
    this.talkBubble.setVisible(!!tt || this.nearBasin || !!ec);
    if (tt) this.talkBubble.setPosition(tt.s.x, tt.s.y - 30 + Math.sin(this.time.now / 150) * 2);
    else if (b && this.nearBasin) this.talkBubble.setPosition(b.x, b.y - 30 + Math.sin(this.time.now / 150) * 2);
    else if (ec) this.talkBubble.setPosition(ec.x, ec.y - 26 + Math.sin(this.time.now / 150) * 2);
    if (tt && talkPressed) this.talkTo(tt);
    else if (this.nearBasin && talkPressed) this.openBrew();
    else if (ec && talkPressed) this.readEcho(ec);
  }

  /**
   * Leaves the words just said at a spot, as a small glowing speech bubble: skipped by mistake, they can be read
   * again there. A newer one close by takes the place of the older.
   */
  private addEcho(x: number, y: number, ls: () => Line[], fresh = false): void {
    const old = this.echoes.find((o) => Math.abs(o.x - x) < 40 && Math.abs(o.y - y) < 40);
    if (old) {
      old.lines = ls;
      return;
    }
    const img = this.glowy(this.add.image(x, y - 22, 'bubbleDots').setTint(0xe8ff6a).setAlpha(0.75).setDepth(4));
    const glow = this.glowy(this.add.image(x, y - 22, 'glow').setBlendMode('ADD').setTint(0xe8ff6a).setScale(0.5).setAlpha(0.25).setDepth(3));
    this.tweens.add({ targets: [img, glow], y: y - 25, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.echoes.push({ x, y, lines: ls, img, glow });
    if (fresh) this.time.delayedCall(400, () => this.toastOnce('echo', `💬 ${t('echoHint')}`, 600000, '#e8ff6a'));
  }

  private readEcho(ec: Echo): void {
    this.closeWheel();
    this.busy = true;
    this.physics.pause();
    this.ui.dialog(ec.lines(), this.portraitOf(), () => {
      this.physics.resume();
      this.busy = false;
    });
  }

  private portraitOf(npcKey?: string) {
    return (who: string): Portrait => {
      if (who === 'hero') return { key: 'hero', frame: 0 };
      if (who === 'lumi') return { key: 'lumi', frame: 0, scale: 4.5 };
      if (who.startsWith('form_')) return { key: who.slice(5), frame: 0 };
      if (who === 'tv' || who === 'narr') return { key: 'lumi' };
      if (who === 'cervo') return { key: 'stag', frame: 1, scale: 0.6 };
      if (who === 'balena') return { key: 'whale', frame: 0, scale: 0.5 };
      if (who === 'gufo') return { key: 'owlface', scale: 2.8 };
      if (who === 'ombra') return { key: 'ombra', frame: 0 };
      if (who === 'rana') return { key: 'frog', frame: 1 };
      if (who === 'delfino') return { key: 'dolphin', frame: 0 };
      // the animals who teach and guide along the journey
      const animal = ({ bradipo: 'sloth', airone: 'heron', gufetto: 'owl', cerbiatto: 'deer', beluga: 'beluga', martin: 'kingfisher', polpo: 'octopus', lupo: 'wolf', cicogna: 'stork', tartaruga: 'turtle', salamandra: 'salamander', aquila: 'eagle' } as Record<string, string>)[who];
      if (animal) return { key: animal, frame: 0 };
      return { key: npcKey ?? 'hero', frame: 0 };
    };
  }

  private talkTo(n: Npc): void {
    this.closeWheel();
    this.busy = true;
    this.physics.pause();
    this.player.setFlipX(n.s.x < this.player.x);
    this.ui.dialog(renamed(lines(n.def.dialog), n.name), this.portraitOf(n.key), () => {
      n.done = true;
      this.mark(`n${n.i}`);
      n.bubble.destroy();
      this.addAlly(n.key, n.s.x, n.s.y);
      this.award(PTS.person, n.s.x, n.s.y);
      n.s.destroy();
      this.score += 2;
      sfx.ally();
      this.ui.toast(t('newAlly'), '#fff2a8');
      this.physics.resume();
      this.busy = false;
    });
  }

  // ------------------------------------------------------------------ gates
  private updateGates(): void {
    for (const g of this.gates) {
      if (g.open) continue;
      const fire = g.def.by === 'fire';
      const have = fire ? this.braziers.filter((b) => b.lit).length : this.crew;
      g.label.setText(`${fire ? '🔥' : '👥'} ${have}/${g.def.need}`);
      g.label.setColor(have >= g.def.need ? '#9fffb0' : '#fff2a8');
      const d = Math.abs(this.player.x - g.x);
      if (d < 56 && (!this.zone || Math.abs(this.player.y - g.y + 16) < 72)) {
        if (have >= g.def.need) this.openGate(g);
        else if (this.time.now > g.warnAt) {
          g.warnAt = this.time.now + 3500;
          this.ui.toast(t(fire ? 'needFires' : 'needPeople', { n: g.def.need, have }), '#ffd0a0');
        }
      }
    }
  }

  private openGate(g: Gate): void {
    g.open = true;
    this.mark(`g${g.i}`);
    this.busy = true;
    this.physics.pause();
    releaseAll();
    g.label.destroy();
    // everyone gathers at the gate
    this.allies.forEach((a, i) => {
      this.tweens.add({ targets: [a.s, a.glow], x: g.x - 26 - i * 9, duration: 500 + i * 60, ease: 'Quad.out' });
      a.s.setFlipX(false);
      a.s.play(`${a.key}-cast`);
    });
    this.time.delayedCall(700, () => {
      this.ui.toast(t('together'), '#9fffb0');
      this.ui.dialog(lines(g.def.dialog), this.portraitOf(), () => {
        sfx.gate();
        this.score += 3;
        this.award(PTS.gate, g.x, this.player.y - 20);
        if (g.def.kind === 'bridge') {
          this.bridgeCells.forEach(([cx, cy], i) =>
            this.time.delayedCall(i * 140, () => {
              this.layer.putTileAt(4, cx, cy);
              this.sparks.explode(10, cx * TILE + 8, cy * TILE + 4);
              sfx.pickup();
            }),
          );
          this.time.delayedCall(this.bridgeCells.length * 140 + 200, () => this.endGateScene());
        } else {
          this.shake = 8;
          for (let i = 0; i < 6; i++) this.time.delayedCall(i * 90, () => this.sparks.explode(14, g.x, g.img.y - 28 + i * 10));
          (g.img as Phaser.Physics.Arcade.Image).disableBody(false, false);
          g.sky?.destroy();
          this.tweens.add({ targets: g.img, alpha: 0, scaleY: 0.2, y: g.img.y + 26, duration: 700, onComplete: () => g.img.destroy() });
          this.time.delayedCall(800, () => this.endGateScene());
        }
      });
    });
  }

  private endGateScene(): void {
    this.allies.forEach((a) => a.s.play(`${a.key}-idle`));
    this.physics.resume();
    this.busy = false;
  }

  // ------------------------------------------------------------------ triggers, checkpoints, pickups
  private updateTriggers(): void {
    for (const tr of this.triggers) {
      if (tr.done) continue;
      // where there is more than one floor a trigger is a spot, not a line across the whole place
      if (this.zone ? Math.abs(this.player.x - tr.x) > (tr.kind === 'T' ? 38 : 14) || Math.abs(this.player.y - tr.y) > 44 : this.player.x < tr.x - 4) continue;
      tr.done = true;
      if (tr.kind !== 'M') this.mark(`${tr.kind}${tr.i}`);
      this.closeWheel();
      this.busy = true;
      this.physics.pause();
      if (tr.kind === 'M') {
        this.aura.setTint(0xffffff);
        this.tweens.add({ targets: this.aura, alpha: 0.05, duration: 120, yoyo: true, repeat: 6 });
      }
      this.ui.dialog(lines(tr.key), this.portraitOf(), () => {
        if (tr.kind === 'M') this.loseMagic();
        const resume = () => {
          this.physics.resume();
          this.busy = false;
          if (this.def.tide?.after === tr.key) this.startTide();
        };
        const teach = tr.teach;
        if (teach) {
          // the animal sings its call; the spell is yours once you sing it back
          const { def, s } = teach;
          this.ui.lesson(def.song, def.spell, (singing) => s.play(`${def.animal}-${singing ? 'cast' : 'idle'}`), () =>
            this.learnSpell(def.spell, resume),
          );
          return;
        }
        if (tr.kind === 'L') this.addEcho(tr.x, tr.y, () => lines(tr.key), true);
        const spell = this.def.learn?.[tr.kind === 'M' ? 'fade' : tr.key];
        if (spell) this.learnSpell(spell, resume);
        else resume();
      });
      return;
    }
  }

  private loseMagic(): void {
    this.closeWheel();
    this.land();
    this.magicOn = false;
    this.energy = 0;
    this.charge = 0;
    this.selected = 'voice';
    this.aura.setTint(0xff9ad5).setAlpha(0.3);
    this.lumi.setAlpha(0.65);
    this.lumiGlow.setAlpha(0.35);
    this.puff.explode(30, this.player.x, this.player.y);
  }

  private updateCheckpoints(): void {
    for (const c of this.checkpoints) {
      const near = Math.abs(this.player.x - c.x) <= 12 && (!this.zone || Math.abs(this.player.y - c.y) < 40);
      if (!near) {
        c.here = false;
        continue;
      }
      // in the one world a lantern already lit still becomes the place you come back to
      if (c.lit && (!this.zone || c.here)) continue;
      c.here = true;
      const first = !c.lit;
      this.light(c);
      this.spawn = { x: c.x, y: c.y };
      if (this.zone) {
        const i = c.id;
        world().cp[this.def.id] = i;
        this.mark(`c${i}`);
        persist();
      }
      if (first) {
        this.sparks.explode(16, c.x, c.img.y - 6);
        this.ui.toast(t('checkpoint'), '#ffe27a');
        sfx.pickup();
      }
    }
  }

  private light(c: Checkpoint, quiet = false): void {
    if (c.lit) return;
    c.lit = true;
    c.here = quiet;
    c.img.setFrame(1);
    this.toBright(c.img);
    const g = this.glowy(this.add.image(c.x, c.img.y - 6, 'glow').setBlendMode('ADD').setTint(0xffe27a).setScale(0.8).setDepth(2));
    this.tweens.add({ targets: g, alpha: 0.6, duration: 600, yoyo: true, repeat: -1 });
  }

  /** A passage: a soft pillar of light and the name of the place it leads to. */
  private addDoor(key: string, x: number, gy: number): void {
    const def = this.def.doors?.[key];
    if (!def) return;
    const pillar = this.glowy(this.add.image(x, gy, 'streak').setOrigin(0.5, 1).setScale(10, 3).setTint(0xfff2a8).setBlendMode('ADD').setAlpha(0.35).setDepth(2));
    this.tweens.add({ targets: pillar, alpha: 0.15, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.glowy(
      this.add
        .text(x, gy - 44, t(LEVELS[def.to].title), { fontFamily: '"VT323", monospace', fontSize: '14px', color: '#fff2a8', stroke: '#140c24', strokeThickness: 3, resolution: 3 })
        .setOrigin(0.5)
        .setDepth(20),
    );
    const door: Door = { key, x, y: gy - 16, armed: true };
    this.doors.push(door);
    if (!def.seal || this.has(`o${key}`)) return;
    if (this.arriveBy === key) return this.mark(`o${key}`);
    // the Shadow closes the way: a dark veil over the light, and thorns of smoke
    pillar.setTint(0x5a3a7a);
    const veil = this.glowy(this.add.image(x, gy - 22, 'smog').setScale(1.6, 2.2).setTint(0x3a2a4a).setAlpha(0.9).setDepth(21));
    this.tweens.add({ targets: veil, scaleX: 1.8, alpha: 0.75, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    door.seal = { need: def.seal, parts: [veil] };
    door.seal.parts.push(pillar);
  }

  private updateDoors(): void {
    if (this.busy || this.finished) return;
    for (const d of this.doors) {
      if (d.seal && this.pct >= d.seal.need) {
        // enough colour is back: the seal gives way
        const [veil, pillar] = d.seal.parts as Phaser.GameObjects.Image[];
        d.seal = undefined;
        this.mark(`o${d.key}`);
        this.tweens.killTweensOf(veil);
        this.tweens.add({ targets: veil, alpha: 0, scale: 3, duration: 900, onComplete: () => veil.destroy() });
        pillar.setTint(0xfff2a8);
        for (let k = 0; k < 3; k++) this.time.delayedCall(k * 180, () => this.shock(d.x, d.y, 0xfff2a8, 1.6 + k));
        this.sparks.explode(40, d.x, d.y);
        sfx.gate();
        this.ui.toast(t('doorOpen', { a: t(LEVELS[this.def.doors![d.key].to].title) }), '#fff2a8');
      }
      const near = Math.abs(this.player.x - d.x) < 10 && Math.abs(this.player.y - d.y) < 24;
      if (!near) {
        if (Math.abs(this.player.x - d.x) > 26 || Math.abs(this.player.y - d.y) > 40) d.armed = true;
        continue;
      }
      if (!d.armed) continue;
      if (d.seal) {
        this.toastOnce(`seal${d.key}`, t('doorSealed', { n: String(d.seal.need), now: String(this.pct) }), 4000, '#d8b4ff');
        continue;
      }
      const to = this.def.doors![d.key];
      this.busy = true;
      this.finished = true;
      this.player.setVelocity(0, 0);
      sfx.pickup();
      this.fadeOut('Level', { level: to.to, door: to.at });
      return;
    }
  }

  /** Every place hides a heart of light up high, where only who explores looks: the highest ground in its middle. */
  private hideHeart(): void {
    const id = `heart${100 + this.def.id}`;
    if (world().items.includes(id)) return;
    const cols = Math.floor(this.worldW / TILE);
    const mid = cols * 0.6;
    // away from the other things to find
    const found = (this.pickups.getChildren() as Phaser.Physics.Arcade.Image[]).filter((o) => o.getData('kind') === 'item').map((o) => o.x / TILE);
    let best: [number, number] | undefined;
    for (let tx = Math.floor(cols * 0.25); tx < cols * 0.85; tx++) {
      if (this.def.trials?.some(([a, b]) => tx >= a && tx <= b) || found.some((f) => Math.abs(f - tx) < 40)) continue;
      for (let ty = 3; ty < this.nRows - 1; ty++) {
        if (!this.layer.getTileAt(tx, ty) || this.layer.getTileAt(tx, ty - 1) || this.layer.getTileAt(tx, ty - 2)) continue;
        if (!best || ty < best[1] || (ty === best[1] && Math.abs(tx - mid) < Math.abs(best[0] - mid))) best = [tx, ty];
        break;
      }
    }
    if (best) this.addItem(id, best[0] * TILE + TILE / 2, best[1] * TILE - 10);
  }

  /** An object to find: it stays with you for good, and some spells need it. */
  private addItem(id: string, x: number, y: number): void {
    if (world().items.includes(id)) return;
    const p = id.startsWith('heart') ? this.physics.add.image(x, y, 'heart').setScale(1.4) : this.physics.add.image(x, y, 'items', ITEMS.indexOf(id)).setScale(1.3);
    this.pickups.add(p);
    this.glowy(p);
    p.setDepth(5).setData('kind', 'item').setData('item', id);
    const g = this.glowy(this.add.image(x, y, 'glow').setScale(0.9).setBlendMode('ADD').setTint(0xffc070).setDepth(4));
    p.setData('glow', g);
    this.tweens.add({ targets: [p, g], y: y - 4, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private collect(o: Phaser.Physics.Arcade.Image): void {
    if (!o.active) return;
    const kind = o.getData('kind');
    (o.getData('glow') as Phaser.GameObjects.Image)?.destroy();
    this.sparks.explode(14, o.x, o.y);
    sfx.pickup();
    if (kind === 'feather' || kind === 'whisper') {
      if (kind === 'whisper') this.sparks.explode(10, o.x, o.y);
      o.destroy();
      this.readWord(kind === 'feather');
      return;
    }
    if (kind === 'item') {
      const id = o.getData('item') as string;
      world().items.push(id);
      persist();
      this.maxHp = heroHearts();
      if (id.startsWith('heart')) this.hp = this.maxHp;
      o.destroy();
      this.cameras.main.flash(300, 255, 240, 200, true);
      this.busy = true;
      this.physics.pause();
      this.ui.dialog(lines(`item_${id.replace(/\d+$/, '')}`), this.portraitOf(), () => {
        this.physics.resume();
        this.busy = false;
      });
      return;
    }
    if (kind === 'ingredient') {
      const ing = o.getData('ing') as Ingredient;
      const y0 = o.getData('y0') as number;
      this.bag[ing] = (this.bag[ing] ?? 0) + 1;
      this.ui.toast(`🌿 ${t(`ing_${ing}`)}`, '#9fffb0');
      this.toastOnce('bagHint', t('bagHint'), 600000, '#9fe0ff');
      this.time.delayedCall(20000, () => this.addIngredient(ing, o.x, y0));
      o.destroy();
      return;
    }
    if (kind === 'food') return this.eatFood(o);
    if (kind === 'orb') this.energy = Math.min(100, this.energy + 40);
    else this.books++;
    this.award(kind === 'orb' ? PTS.orb : PTS.book, o.x, o.y);
    o.destroy();
  }

  // ------------------------------------------------------------------ damage & flow
  private hurt(fromX: number, n = 1): void {
    if (this.invuln > 0 || this.busy || this.finished) return;
    this.hp -= n;
    this.invuln = 1.3;
    this.shake = 5;
    rumbleNow(0.8, 220);
    sfx.hurt();
    const b = this.player.body as Phaser.Physics.Arcade.Body;
    b.setVelocity(Math.sign(this.player.x - fromX || 1) * 150, -200);
    if (this.hp <= 0) this.time.delayedCall(300, () => this.respawn());
  }

  private respawn(): void {
    this.land();
    this.breakFormation();
    if (this.hp <= 0) this.hp = this.maxHp;
    this.player.setPosition(this.spawn.x, this.spawn.y);
    this.player.setVelocity(0, 0);
    this.invuln = 1.6;
    this.trail = [];
    this.allies.forEach((a) => a.s.setPosition(this.spawn.x, this.spawn.y));
    this.sparks.explode(20, this.spawn.x, this.spawn.y);
    this.updateCamera(true);
  }

  private completeLevel(): void {
    if (this.finished) return;
    this.closeWheel();
    if (this.has('done') && this.def.next !== undefined) {
      // a place already saved: its way out is just a way on
      this.finished = this.busy = true;
      this.player.setVelocity(0, 0);
      sfx.pickup();
      this.fadeOut('Level', { level: this.def.next });
      return;
    }
    this.finished = true;
    this.busy = true;
    this.player.setVelocity(0, 0);
    this.cameras.main.flash(600, 255, 245, 210);
    this.bright.flash(600, 255, 245, 210);
    const ex = this.exit!;
    for (let i = 0; i < 8; i++) this.time.delayedCall(i * 120, () => this.sparks.explode(18, ex.x + (Math.random() - 0.5) * 80, ex.y - Math.random() * 40));
    for (let i = 0; i < 10; i++) this.sprout(ex.x + (i - 5) * 14, ex.y);
    save.unlocked = Math.max(save.unlocked, this.def.unlocks ?? this.def.id + 1);
    this.mark('done');
    const color = Math.round(Math.min(1, this.score / (this.scoreTotal * 0.8)) * 100);
    // bonus: hearts left and how much color came back
    const bonus = this.hp * PTS.heart + color * 5;
    const total = this.points + bonus;
    const best = save.best ?? [];
    const record = total > (best[this.def.id] ?? 0);
    if (record) best[this.def.id] = total;
    save.best = best;
    persist();
    this.time.delayedCall(1400, () => {
      this.ui.complete(
        {
          allies: this.crew,
          color,
          books: this.bookTotal ? `${this.books}/${this.bookTotal}` : undefined,
          points: this.points,
          bonus,
          total,
          record,
        },
        t(this.def.tip),
        () => {
          if (this.def.last) {
            save.finished = true;
            persist();
            this.fadeOut('Dawn');
          }
          else if (this.def.next !== undefined) this.fadeOut('Level', { level: this.def.next });
          else this.fadeOut('Map');
        },
      );
    });
  }

  private toastOnce(id: string, msg: string, ms: number, color?: string): void {
    const now = this.time.now;
    if ((this.lastToast[id] ?? -1e9) + ms > now) return;
    this.lastToast[id] = now;
    this.ui.toast(msg, color);
  }

  private fadeOut(key: string, data?: object): void {
    this.scene.stop('UI');
    this.cameras.main.fade(400, 11, 10, 26, true);
    this.bright.fade(400, 11, 10, 26, true);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(key, data));
  }

  /** The place goes back to how you first found it, and you to its start; what you learned and found stays with you. */
  restartLevel(): void {
    const w = world();
    const mine = `${this.def.id}:`;
    w.flags = w.flags.filter((f) => !f.startsWith(mine));
    delete w.cp[this.def.id];
    if (w.pct) delete w.pct[this.def.id];
    persist();
    this.scene.stop('UI');
    this.scene.start('Level', { level: this.def.id });
  }

  goMap(): void {
    this.scene.stop('UI');
    this.scene.start('Map');
  }
}
