import { Pix, EMPTY, darken, lighten, mix, rng, addSheet, addImage, soften, hex } from './pixel';
import { makeAtmosphere, makeThemeAtmosphere, makeTitleArt } from './atmosphere';
import { makeEnemies, makeGates, makeProps, makeGrown, cratePix } from './things';
import { makePrologue } from './prologue';
import { makeHome } from './home';
import { makeAnimals } from './animals';

/* ---------- Effects ---------- */

function glowTexture(size: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.6, 'rgba(255,255,255,0.15)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return cv;
}

function makeFx(scene: Phaser.Scene): void {
  addImage(scene, 'glow', glowTexture(64));
  soften(scene, 'glow');

  const spark = new Pix(5, 5);
  spark.set(2, 0, 0xffffff);
  spark.set(2, 4, 0xffffff);
  spark.set(0, 2, 0xffffff);
  spark.set(4, 2, 0xffffff);
  spark.rect(1, 1, 3, 3, 0xffffff);
  addImage(scene, 'spark', spark);

  const dot = new Pix(2, 2);
  dot.rect(0, 0, 2, 2, 0xffffff);
  addImage(scene, 'dot', dot);

  // magic bolt: a little comet
  const bolt = new Pix(14, 7);
  bolt.ellipse(10, 3, 3.5, 3, 0x8ff7ff);
  bolt.ellipse(10.5, 3, 2, 1.6, 0xffffff);
  bolt.rect(2, 3, 6, 1, 0x63e0ff);
  bolt.rect(4, 2, 4, 3, 0x7ad7ff);
  bolt.set(1, 3, 0xb38cff);
  addImage(scene, 'bolt', bolt);

  // ally spark
  const ab = new Pix(6, 6);
  ab.ellipse(3, 3, 2.5, 2.5, 0xffd45e);
  ab.ellipse(3, 3, 1.2, 1.2, 0xffffff);
  addImage(scene, 'allyBolt', ab);

  // voice wave
  const ring = new Pix(14, 14);
  ring.ellipse(7, 7, 6.5, 6.5, 0xffb3e1);
  ring.ellipse(7, 7, 4.5, 4.5, -1);
  ring.ellipse(7, 7, 5.5, 5.5, 0xfff0fa);
  ring.ellipse(7, 7, 4.5, 4.5, -1);
  addImage(scene, 'voice', ring);

  // circle of light under the feet when a spell is cast (seen slightly from above)
  const rune = new Pix(48, 16);
  rune.ellipse(24, 8, 23.5, 7.5, 0xffffff);
  rune.ellipse(24, 8, 22, 6.4, -1);
  rune.ellipse(24, 8, 17, 4.6, 0xffffff);
  rune.ellipse(24, 8, 16, 3.8, -1);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    rune.rect(Math.round(24 + Math.cos(a) * 19.5), Math.round(8 + Math.sin(a) * 5.6), 1, 1, 0xffffff);
  }
  addImage(scene, 'rune', rune);

  // oil glob (boss projectile)
  const glob = new Pix(9, 9);
  glob.ellipseShaded(4, 4, 3.8, 3.8, 0x2a2133);
  glob.set(3, 2, 0x8b78b8);
  glob.outline(0.3, 0x0a070e);
  addImage(scene, 'glob', glob);

  // flowers that sprout where something was purified
  const fcol = [0xff6fa8, 0xffd23f, 0x7fd8ff, 0xb48cff, 0xff8f5a];
  const flowers = fcol.map((c, i) => {
    const p = new Pix(7, 9);
    p.rect(3, 4, 1, 5, 0x3fae4f);
    p.set(2 - (i % 2), 6, 0x5ccf5a);
    p.set(4 + (i % 2), 7, 0x5ccf5a);
    p.rect(2, 1, 3, 3, c);
    p.set(3, 0, c);
    p.set(1, 2, c);
    p.set(5, 2, c);
    p.set(3, 2, 0xfff6c2);
    p.outline(0.5);
    return p;
  });
  addSheet(scene, 'flower', flowers);
  // what grows instead where a flower would make no sense: 0-1 among the ice, 2-3 in a cave, 4-5 under water, 6 in the void
  const g = (draw: (p: Pix) => void) => {
    const p = new Pix(7, 9);
    draw(p);
    p.outline(0.5);
    return p;
  };
  addSheet(scene, 'growth', [
    g((p) => { p.line(3, 8, 3, 1, 0xbfefff); p.line(1, 8, 2, 4, 0x8fd8ff); p.line(5, 8, 4, 3, 0x8fd8ff); p.set(3, 1, 0xffffff); }),
    g((p) => { p.rect(1, 7, 5, 2, 0x9fd8b0); p.rect(2, 6, 3, 1, 0xc8f0d0); p.set(3, 5, 0xffffff); }),
    g((p) => { p.rect(3, 5, 1, 4, 0xe8e0d0); p.rect(1, 3, 5, 2, 0x5ad8e8); p.rect(2, 2, 3, 1, 0x9ff3ff); p.set(2, 3, 0xffffff); }),
    g((p) => { p.line(3, 8, 3, 2, 0xc8a0ff); p.line(1, 8, 2, 5, 0x9a70e0); p.line(5, 8, 5, 4, 0x9a70e0); p.set(3, 2, 0xffffff); }),
    g((p) => { p.rect(3, 4, 1, 5, 0xff8fa8); p.line(3, 5, 1, 2, 0xff8fa8); p.line(3, 4, 5, 1, 0xffb0c0); p.set(1, 2, 0xffe0e8); p.set(5, 1, 0xffe0e8); }),
    g((p) => { p.line(1, 8, 2, 2, 0x4ad0a0); p.line(3, 8, 4, 0, 0x6af0c0); p.line(5, 8, 5, 3, 0x4ad0a0); }),
    g((p) => { p.rect(3, 2, 1, 5, 0xfff2a8); p.rect(1, 4, 5, 1, 0xfff2a8); p.set(3, 4, 0xffffff); }),
  ]);
}

/* ---------- Lumi, the guide ---------- */

function makeLumi(scene: Phaser.Scene): void {
  // a firefly: dark head with big eyes facing right, wings of light, a glowing tail
  const frames = [0, 1].map((f) => {
    const p = new Pix(16, 14);
    const wing = 0xc9f6ff;
    if (f === 0) {
      p.ellipse(6, 3, 3, 2, wing);
      p.ellipse(9, 2.5, 2.6, 2, lighten(wing, 0.4));
    } else {
      p.ellipse(6, 5, 3.2, 1.6, wing);
      p.ellipse(9, 4.5, 2.8, 1.5, lighten(wing, 0.4));
    }
    p.ellipseShaded(5, 8.5, 4.2, 3.4, 0xe8ff6a); // the glowing tail
    p.ellipse(4.2, 8, 1.8, 1.4, 0xffffd8);
    p.ellipseShaded(9, 7.5, 2.4, 2.4, 0x5a4a2a);
    p.ellipseShaded(12, 7, 3, 2.8, 0x3e3260); // head
    p.set(12, 6, 0xffffff);
    p.set(14, 6, 0xffffff);
    p.set(13, 9, 0xff8fa8);
    p.line(12, 4, 11, 1, 0x3e3260); // antennae
    p.line(14, 4, 15, 1, 0x3e3260);
    p.outline(0.55);
    return p;
  });
  addSheet(scene, 'lumi', frames);
}

/* ---------- Enemies ---------- */

/* ---------- Props ---------- */

function makeOilPool(scene: Phaser.Scene): void {
  // oil pool & clean water (one tile wide, tiled by width)
  const pool = new Pix(16, 8);
  // thick black oil: a heaving surface with a toxic rim, an oily rainbow sheen, bubbles about to burst
  for (let x = 0; x < 16; x++) {
    const h = 2 + Math.round(Math.sin((x / 16) * Math.PI * 2) * 0.9);
    pool.rect(x, h, 1, 8 - h, 0x0e0a14);
    pool.set(x, h, 0xb04aff);
    pool.set(x, h + 1, 0x4a2a70);
  }
  pool.set(3, 4, 0x8ff0e0);
  pool.set(4, 4, 0xd98cff);
  pool.set(5, 5, 0xffd23f);
  pool.set(11, 5, 0x6a5aa0);
  pool.set(12, 5, 0x8ff0e0);
  pool.rect(8, 0, 2, 2, 0x0e0a14);
  pool.set(8, 0, 0xd98cff);
  pool.set(13, 2, 0x0e0a14);
  addImage(scene, 'oilpool', pool);
}

/* ---------- Themes: tiles + backgrounds ---------- */

export interface Theme {
  key: string;
  ground: number;
  top: number;
  platform: number;
  sky: [number, number];
  far: number;
  mid: number;
  accent: number;
  kind: 'jungle' | 'coast' | 'oldtown' | 'valley' | 'savanna' | 'desert' | 'sea' | 'rainforest' | 'marsh' | 'arctic' | 'island' | 'reef' | 'ruins' | 'space' | 'sewer' | 'mountain' | 'cave';
}

export const THEMES: Theme[] = [
  // each level is set in a different habitat of the world
  { key: 'jungle', ground: 0x5a3a28, top: 0x3fbf5a, platform: 0x7a5a3a, sky: [0xffc38a, 0x3a7a7a], far: 0x3f7a66, mid: 0x2a5a3a, accent: 0x3fa9f5, kind: 'jungle' },
  { key: 'coast', ground: 0x50586a, top: 0xa0a8b8, platform: 0x6a6a7a, sky: [0xffb070, 0x5a7ab0], far: 0x7a84a8, mid: 0x4a5068, accent: 0xffc93c, kind: 'coast' },
  { key: 'oldtown', ground: 0x6a5a6a, top: 0xb0a090, platform: 0x8a5a3a, sky: [0x5a6ad0, 0x1a1a4a], far: 0x3a3a7a, mid: 0x5a4a6a, accent: 0xffd23f, kind: 'oldtown' },
  { key: 'valley', ground: 0x7a5a42, top: 0x6ad05a, platform: 0x9a6a3a, sky: [0xffd0a0, 0x7ab0ff], far: 0x8aa0d0, mid: 0x3a7a5a, accent: 0xff8fc8, kind: 'valley' },
  { key: 'savanna', ground: 0x9a4a2a, top: 0xd8b84a, platform: 0x8a5a32, sky: [0xffd070, 0xd8603a], far: 0xb06a4a, mid: 0x6a4a2a, accent: 0xffd23f, kind: 'savanna' },
  { key: 'desert', ground: 0xc08a50, top: 0xf0d090, platform: 0x9a6a3a, sky: [0xffe6b0, 0x5aa8e8], far: 0xd09a6a, mid: 0xb07a4a, accent: 0xff8fc8, kind: 'desert' },
  { key: 'sea', ground: 0xb8925a, top: 0xe8d098, platform: 0x8a6a4a, sky: [0xffe0b8, 0x4a98d8], far: 0x5a86b0, mid: 0x4a6a7a, accent: 0x5ad0e0, kind: 'sea' },
  // 7: a rainforest being cut down; 8: a drained wetland; 9: the Arctic; 10: a stilt village under a storm;
  // 11: a coral reef, the whole level under water; 12: an abandoned city taken back by nature; 13: orbit
  { key: 'rainforest', ground: 0x6a3e26, top: 0x2fb04c, platform: 0x8a5a32, sky: [0xffdfa6, 0x2a7a78], far: 0x3a8a74, mid: 0x1f5a3a, accent: 0xff7ac8, kind: 'rainforest' },
  { key: 'marsh', ground: 0x5a5a3a, top: 0x8ab84a, platform: 0x7a6a42, sky: [0xffe6c0, 0x8ab8d4], far: 0x8aa8a0, mid: 0x4a6a46, accent: 0x6ad0f0, kind: 'marsh' },
  { key: 'arctic', ground: 0x8fb4dc, top: 0xf2f6ff, platform: 0x7a9cc8, sky: [0xe6eefa, 0x48589c], far: 0xa8c4e4, mid: 0x7a9cc8, accent: 0x7affc8, kind: 'arctic' },
  { key: 'island', ground: 0xc8a468, top: 0xf0d898, platform: 0x9a6a3a, sky: [0x8a9ab4, 0x232a46], far: 0x4a6e90, mid: 0x2a6a4a, accent: 0xffb040, kind: 'island' },
  { key: 'reef', ground: 0xc9a77a, top: 0xf0d8a8, platform: 0xc8607a, sky: [0x0c4090, 0x5ae0dc], far: 0x2a6ab0, mid: 0x2a8a9a, accent: 0xff8a6a, kind: 'reef' },
  { key: 'ruins', ground: 0x6e5e5c, top: 0xa89a88, platform: 0x8a5a42, sky: [0xffc47a, 0x6a78b8], far: 0x8a7a9c, mid: 0x4e6a4e, accent: 0xffc040, kind: 'ruins' },
  { key: 'space', ground: 0x6a6a80, top: 0x9c9cb4, platform: 0x7a7a96, sky: [0x1c1040, 0x05030f], far: 0x2e66c4, mid: 0x5a5a74, accent: 0x7affea, kind: 'space' },
  // the mountain above the forest: grey rock, thin grass, a cold clear sky
  { key: 'mountain', ground: 0x6a6670, top: 0x8ab86a, platform: 0x8a7a5a, sky: [0xe8f0ff, 0x4a7ac8], far: 0x8a9ac0, mid: 0x4a6a5a, accent: 0xfff2a8, kind: 'mountain' },
  // the cave under the roots: dark wet rock, moss that glows
  { key: 'cave', ground: 0x4a4458, top: 0x7a7a92, platform: 0x8a7252, sky: [0x1a1626, 0x0c0a14], far: 0x2a2636, mid: 0x221e2e, accent: 0x7affc8, kind: 'cave' },
  // the sewers under the city of smoke: old damp brick, a green slime
  { key: 'sewer', ground: 0x4c5648, top: 0x7c8a70, platform: 0x6a6e66, sky: [0x161c18, 0x0a0e0c], far: 0x262e28, mid: 0x1e2620, accent: 0xb4e86a, kind: 'sewer' },
];

/**
 * Tileset: 0 empty, 1 top, 2 inner, 3 platform, 4 bridge, 5 inner variant, 6 grass grown by magic,
 * 7 page of light (revealed by the Lantern), 8 leaf step (a vine made by Transform), 9 crate of goods (Balance),
 * 10 barbed wire (turned into a vine by Transform)
 */
function makeTiles(scene: Phaser.Scene, th: Theme): void {
  const T = 16;
  const r = rng(th.key.length * 97);
  const built = th.kind === 'coast' || th.kind === 'oldtown' || th.kind === 'ruins' || th.kind === 'sewer';
  const mossy = th.kind === 'ruins';
  const icy = th.kind === 'arctic';
  const rocky = th.kind === 'space' || th.kind === 'cave';
  const coral = th.kind === 'reef';
  const g = th.ground;
  // a ramp of five tones, darker ones cooler and lighter ones warmer
  const ramp = [darken(g, 0.62), darken(g, 0.8), g, lighten(g, 0.1), lighten(g, 0.24)];
  const inner = (variant: boolean): Pix => {
    const p = new Pix(T, T);
    if (built) {
      // masonry: every block has its own tone, a lit top-left bevel, a shaded bottom-right, dark mortar
      p.rect(0, 0, T, T, ramp[0]);
      for (let row = 0; row < 2; row++) {
        const off = row ? 4 : 12;
        for (const [bx, bw] of [[off + 1 - T, T - 1], [off + 1, T - 1]] as [number, number][]) {
          const tone = ramp[1 + Math.floor(r() * 3)];
          for (let y = 1; y < 8; y++)
            for (let x = 0; x < bw; x++) {
              const px = bx + x;
              if (px < 0 || px >= T) continue;
              let c = tone;
              if (y === 1 || x === 0) c = lighten(tone, 0.14);
              if (y === 7 || x === bw - 1) c = darken(tone, 0.82);
              if (r() < 0.07) c = darken(tone, 0.88);
              p.set(px, row * 8 + y, c);
            }
        }
      }
      if (variant) {
        // a crack and a touch of moss
        p.line(5, 2, 7, 6, ramp[0]);
        p.line(7, 6, 6, 9, ramp[0]);
        p.set(11, 9, 0x5a8a5a);
        p.set(12, 9, 0x6aa06a);
        p.set(12, 10, 0x4a7a4a);
      }
      if (mossy) {
        // the city is being taken back: moss on the lit edges of the blocks and a root pushing through the mortar
        for (const [mx, my, mw] of (variant ? [[1, 0, 5], [9, 8, 6], [4, 15, 4]] : [[6, 0, 6], [0, 8, 4], [11, 15, 4]]) as [number, number, number][])
          for (let i = 0; i < mw; i++) {
            p.set(mx + i, my, i % 3 === 1 ? 0x7ab85a : 0x5a9a4a);
            if (i % 2 === 0) p.set(mx + i, my + 1, 0x3f7a3a);
          }
        const rx = variant ? 12 : 3;
        for (let y = 0; y < T; y++) p.set(rx + Math.round(Math.sin(y / 3) * 1.4), y, y % 5 === 4 ? 0x5a4630 : 0x3f3022);
        p.set(rx + 1, 7, 0x6aa04a);
      }
      return p;
    }
    if (icy) {
      // blue-white ice: slanting bands of tone, cracks with a pale frost edge, trapped bubbles
      const o = variant ? 2 : 0;
      for (let y = 0; y < T; y++)
        for (let x = 0; x < T; x++) {
          const n = Math.sin((x * 0.5 + y * 0.32) + o) + Math.sin((x - y) * 0.27 + o * 2);
          const k = n > 1.05 ? 3 : n < -1.05 ? 1 : 2;
          p.set(x, y, r() < 0.04 ? ramp[4] : ramp[k]);
        }
      const crack = (pts: [number, number][]) => {
        for (let i = 0; i < pts.length - 1; i++) p.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], ramp[0]);
        for (const [x, y] of pts) p.set(x - 1, y, ramp[4]); // the frost on the lit side
      };
      crack(variant ? [[10, 0], [9, 4], [11, 8], [10, 12]] : [[3, 0], [5, 5], [4, 9], [7, 13]]);
      if (variant) crack([[9, 4], [5, 6], [3, 9]]);
      for (const [bx, by] of variant ? [[3, 4], [13, 11]] : [[12, 3], [2, 12]]) {
        p.set(bx, by, ramp[4]);
        p.set(bx + 1, by + 1, ramp[0]);
      }
      return p;
    }
    // earth: soft clumps of tone, then pebbles with a lit side and a shadow, and a few fine roots
    for (let y = 0; y < T; y++)
      for (let x = 0; x < T; x++) {
        const n = Math.sin((x + (variant ? 5 : 0)) * 0.9 + Math.sin(y * 0.8) * 2) + Math.cos(y * 1.1 + x * 0.35);
        const k = n > 1.1 ? 3 : n < -1.2 ? 1 : 2;
        p.set(x, y, r() < 0.06 ? ramp[k - 1] : ramp[k]);
      }
    // pebbles only in the variant tile, so they don't line up in a grid
    for (let i = 0; i < (variant ? 3 : 0); i++) {
      const sx = 2 + Math.floor(r() * 10);
      const sy = 3 + Math.floor(r() * 9);
      const stone = mix(g, 0x8a8a9a, 0.45);
      p.rect(sx, sy, 3, 2, stone);
      p.set(sx + 1, sy - 1, stone);
      p.set(sx, sy, lighten(stone, 0.35));
      p.set(sx + 1, sy - 1, lighten(stone, 0.35));
      p.rect(sx, sy + 2, 3, 1, ramp[0]);
      p.set(sx + 3, sy + 1, ramp[0]);
    }
    if (variant) {
      p.line(3, 0, 5, 5, ramp[0]);
      p.line(5, 5, 4, 8, ramp[0]);
      p.set(6, 6, ramp[1]);
    }
    if (rocky) {
      // asteroid rock: a crater with a lit lower-right lip and crystal specks that catch the light
      const cx = variant ? 10 : 5;
      p.ellipse(cx, 9, 3, 2, ramp[0]);
      p.set(cx - 1, 8, ramp[1]);
      p.set(cx + 2, 10, ramp[4]);
      p.set(cx + 3, 9, ramp[4]);
      for (const [x, y, c] of variant ? [[3, 3, th.accent], [12, 13, 0xc89aff], [7, 12, th.accent]] : [[12, 3, th.accent], [2, 13, 0xc89aff], [9, 12, th.accent]] as [number, number, number][]) {
        p.set(x, y, 0xffffff);
        p.set(x, y + 1, c);
        p.set(x + 1, y + 1, darken(c, 0.7));
      }
    }
    if (coral) {
      // coral sand: ripples, a shell and bits of broken coral
      for (let x = 0; x < T; x++) if ((x + (variant ? 3 : 0)) % 6 < 3) p.set(x, variant ? 6 : 11, ramp[4]);
      for (const [x, y, c] of variant ? [[4, 3, 0xe88aa0], [11, 12, 0xf0a060]] : [[12, 4, 0xe88aa0], [3, 13, 0xffffff]] as [number, number, number][]) {
        p.set(x, y, c);
        p.set(x + 1, y, darken(c, 0.8));
      }
    }
    return p;
  };
  const inn = inner(false);
  const innVar = inner(true);
  // top tile: the inner tile with its surface
  const top = new Pix(T, T);
  top.blit(inn, 0, 0);
  const surface = (p: Pix, c: number) => {
    if (built) {
      // a paving slab with a bevel
      p.rect(0, 0, T, 4, c);
      p.rect(0, 0, T, 1, lighten(c, 0.3));
      p.rect(0, 3, T, 1, darken(c, 0.75));
      p.rect(0, 4, T, 1, ramp[0]);
      p.rect(8, 1, 1, 2, darken(c, 0.8));
      p.set(9, 1, lighten(c, 0.3));
      return;
    }
    // turf (or sand): an uneven lit edge, three tones, tufts hanging over the earth, a shadow underneath
    const tones = [darken(c, 0.7), darken(c, 0.86), c, lighten(c, 0.28)];
    for (let x = 0; x < T; x++) {
      const h = 4 + Math.round(Math.sin((x / T) * Math.PI * 4) * 0.8 + Math.sin((x / T) * Math.PI * 10) * 0.6) + (th.kind === 'desert' || th.kind === 'island' ? Math.round(Math.sin(x / 2.5)) : 0);
      for (let y = 0; y < h; y++) p.set(x, y, y === 0 ? tones[3] : y >= h - 1 ? tones[1] : (x * 7 + y * 3) % 5 === 0 ? tones[1] : tones[2]);
      p.set(x, h, tones[0]);
      p.set(x, h + 1, ramp[0]);
      if (x % 5 === 1) p.rect(x, h, 1, 2, tones[1]);
      if (x % 7 === 3) p.rect(x, h, 1, 3, tones[2]);
      if (x % 4 === 2) p.set(x, 1, tones[3]);
    }
  };
  surface(top, th.top);
  if (th.kind === 'coast') top.rect(0, 2, T, 1, 0xd8d070);
  if (mossy) {
    // moss and tufts over the slab, a few hanging over its edge, one tiny flower
    for (let x = 0; x < T; x++) {
      if (r() < 0.7) top.set(x, 0, x % 3 === 0 ? 0x8ac86a : 0x5a9a4a);
      if (r() < 0.5) top.set(x, 1, 0x3f7a3a);
      if (x % 4 === 1) top.rect(x, 2, 1, 2, 0x4a8a44);
    }
    top.set(11, 0, 0xffe066);
  }
  if (icy)
    for (const [x, y] of [[2, 1], [7, 2], [12, 1], [14, 3]]) top.set(x, y, 0xffffff); // snow glitter
  if (rocky)
    for (const [x, y, c] of [[3, 2, th.accent], [11, 3, 0xc89aff]] as [number, number, number][]) {
      top.set(x, y, 0xffffff);
      top.set(x, y + 1, c);
    }
  if (coral)
    for (const [x, y, c] of [[5, 2, 0xe88aa0], [12, 1, 0xffffff]] as [number, number, number][]) top.set(x, y, c);
  const out = new Pix(T * 11, T);
  out.blit(top, T, 0);
  out.blit(inn, T * 2, 0);
  // platform
  out.shaded(T * 3, 0, T, 6, th.platform);
  out.rect(T * 3 + 2, 6, 2, 3, darken(th.platform, 0.6));
  out.rect(T * 3 + 12, 6, 2, 3, darken(th.platform, 0.6));
  out.rect(T * 3 + 7, 2, 2, 1, darken(th.platform, 0.8));
  // bridge plank
  out.shaded(T * 4, 0, T, 5, 0xb07a44);
  out.rect(T * 4 + 7, 0, 1, 5, 0x7a5a3a);
  out.rect(T * 4, 5, T, 1, 0x5a3a22);
  out.blit(innVar, T * 5, 0);
  // grass: the inner tile with a lush green top and small flowers
  const grown = new Pix(T, T);
  grown.blit(inn, 0, 0);
  const wasBuilt = built;
  if (wasBuilt) {
    grown.rect(0, 0, T, 4, 0x5ad05a);
    grown.rect(0, 0, T, 1, 0x9af07a);
    grown.rect(0, 4, T, 1, 0x2f8a3a);
    for (let x = 1; x < T; x += 3) grown.rect(x, 4, 1, 1 + (x % 2), 0x46bf52);
  } else surface(grown, 0x5ad05a);
  out.blit(grown, T * 6, 0);
  out.set(T * 6 + 4, 1, 0xff8fc8);
  out.set(T * 6 + 11, 2, 0xffe066);
  // 7: a floating page of light with lines of writing
  out.shaded(T * 7 + 1, 0, 14, 6, 0xbff6ff);
  out.rect(T * 7 + 3, 2, 7, 1, 0x4a8ab0);
  out.rect(T * 7 + 3, 4, 9, 1, 0x4a8ab0);
  out.rect(T * 7 + 1, 6, 14, 1, 0x7ad7ff);
  // 8: a step of leaves
  out.ellipseShaded(T * 8 + 5, 3, 5, 3, 0x5ad05a);
  out.ellipseShaded(T * 8 + 11, 3, 5, 3, 0x46bf52);
  out.set(T * 8 + 4, 1, 0xff8fc8);
  out.set(T * 8 + 12, 2, 0xffe066);
  // 9: a crate of goods (too many in one place)
  out.blit(cratePix(), T * 9, 0);
  // 10: barbed wire on a post
  out.rect(T * 10 + 7, 0, 2, T, 0x5a4a4a);
  for (let y = 2; y < T; y += 6) {
    out.rect(T * 10, y, T, 1, 0x8a8a92);
    for (let x = 1; x < T; x += 4) {
      out.set(T * 10 + x, y - 1, 0xb0b0b8);
      out.set(T * 10 + x + 1, y + 1, 0xb0b0b8);
    }
  }
  addImage(scene, `tiles_${th.key}`, out);
}

function vgrad(ctx: CanvasRenderingContext2D, w: number, h: number, a: number, b: number): void {
  // a smooth gradient: bands of flat colour read as stripes in the sky
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, hex(a));
  g.addColorStop(1, hex(b));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function makeBackgrounds(scene: Phaser.Scene, th: Theme): void {
  const W = 480;
  const H = 270;
  const r = rng(th.key.length * 31 + 5);
  // sky (fixed)
  const sky = document.createElement('canvas');
  sky.width = W;
  sky.height = H;
  const sc = sky.getContext('2d')!;
  vgrad(sc, W, H, th.sky[1], th.sky[0]);
  if (th.kind === 'oldtown') {
    for (let i = 0; i < 60; i++) {
      sc.fillStyle = r() < 0.2 ? '#fff6c2' : '#c8d0ff';
      sc.fillRect(Math.floor(r() * W), Math.floor(r() * H * 0.6), 1, 1);
    }
    sc.fillStyle = '#fff6d0';
    sc.beginPath();
    sc.arc(100, 50, 16, 0, Math.PI * 2);
    sc.fill();
    sc.fillStyle = '#e8dcb0';
    sc.fillRect(92, 46, 4, 3);
    sc.fillRect(104, 56, 3, 3);
  } else if (th.kind === 'arctic') {
    // a pale sky, a small low-warm sun high on the left, and an aurora: curtains that hang from a wavy lower edge
    const a = sc.createRadialGradient(110, 52, 8, 110, 52, 70);
    a.addColorStop(0, 'rgba(255,250,235,0.85)');
    a.addColorStop(1, 'rgba(255,250,235,0)');
    sc.fillStyle = a;
    sc.fillRect(30, 0, 160, 130);
    sc.fillStyle = '#fffaf0';
    sc.beginPath();
    sc.arc(110, 52, 9, 0, Math.PI * 2);
    sc.fill();
    const ribbons: [number, number, number, number][] = [[0.6, 98, 16, 54], [2.3, 74, 12, 40], [4.1, 112, 10, 34]];
    for (const [ph, y0, amp, len] of ribbons)
      for (let x = 0; x < W; x++) {
        const yc = y0 + Math.sin((x / W) * Math.PI * 4 + ph) * amp + Math.sin((x / W) * Math.PI * 11 + ph * 2) * amp * 0.25;
        const l = len * (0.7 + 0.3 * Math.sin(x / 23 + ph));
        const ray = 0.6 + 0.4 * Math.sin(x * 0.8 + ph * 3);
        for (let dy = 0; dy < l; dy++) {
          const k = dy / l;
          const al = (1 - k) ** 1.5 * 0.55 * ray;
          if (al < 0.03) continue;
          // green at the bright lower edge, violet at the top of the curtain
          sc.fillStyle = k < 0.45 ? `rgba(120,255,196,${al})` : `rgba(176,138,255,${al * 0.9})`;
          sc.fillRect(x, Math.round(yc - dy), 1, 1);
        }
      }
  } else if (th.kind === 'reef') {
    // the whole level is under the sea: bright turquoise at the surface, deep blue below, slanting shafts of light
    const g = sc.createRadialGradient(100, -20, 10, 100, -20, 190);
    g.addColorStop(0, 'rgba(220,255,240,0.55)');
    g.addColorStop(1, 'rgba(220,255,240,0)');
    sc.fillStyle = g;
    sc.fillRect(0, 0, W, 190);
    for (const [x0, w0, a0] of [[30, 16, 0.2], [110, 26, 0.26], [190, 14, 0.16], [265, 22, 0.2], [350, 30, 0.22], [430, 14, 0.14]] as [number, number, number][])
      for (let y = 0; y < H; y++) {
        const al = a0 * (1 - y / H) ** 1.3;
        const x = x0 + y * 0.42;
        const wd = w0 + y * 0.1;
        sc.fillStyle = `rgba(235,255,235,${al})`;
        sc.fillRect(Math.round(x), y, Math.round(wd), 1);
        sc.fillStyle = `rgba(235,255,235,${al * 0.7})`;
        sc.fillRect(Math.round(x + wd * 0.25), y, Math.round(wd * 0.35), 1);
      }
    // the shimmering surface far above
    for (let x = 0; x < W; x++) {
      const y = 4 + Math.round(Math.sin(x / 9) * 2 + Math.sin(x / 4.3));
      sc.fillStyle = 'rgba(240,255,250,0.55)';
      sc.fillRect(x, y, 1, 1);
      sc.fillStyle = 'rgba(240,255,250,0.28)';
      sc.fillRect(x, y + 1, 1, 3);
    }
    for (let i = 0; i < 40; i++) {
      sc.fillStyle = 'rgba(220,250,255,0.35)';
      sc.fillRect(Math.floor(r() * W), Math.floor(r() * H), 1, 1); // drifting specks
    }
  } else if (th.kind === 'space') {
    // black-violet sky full of stars, two faint nebulae, a band of the galaxy and the sun's flare at the upper left
    for (const [nx, ny, nr, col] of [[360, 80, 130, '140,70,210'], [90, 170, 120, '60,90,220'], [250, 30, 90, '200,80,170']] as [number, number, number, string][]) {
      const g = sc.createRadialGradient(nx, ny, 0, nx, ny, nr);
      g.addColorStop(0, `rgba(${col},0.22)`);
      g.addColorStop(1, `rgba(${col},0)`);
      sc.fillStyle = g;
      sc.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
    }
    for (let i = 0; i < 200; i++) {
      const t = r();
      const x = Math.floor(r() * W);
      const y = Math.floor(r() * H);
      sc.fillStyle = t < 0.12 ? '#fff6c2' : t < 0.4 ? '#c8d0ff' : '#8a8ad0';
      sc.fillRect(x, y, 1, 1);
      if (t < 0.04) {
        sc.fillStyle = 'rgba(255,255,255,0.45)';
        sc.fillRect(x - 1, y, 3, 1);
        sc.fillRect(x, y - 1, 1, 3);
      }
    }
    for (let i = 0; i < 260; i++) {
      const x = Math.floor(r() * W);
      const y = Math.round(200 - (x / W) * 150 + (r() - 0.5) * 50);
      sc.fillStyle = 'rgba(210,200,255,0.4)';
      sc.fillRect(x, y, 1, 1);
    }
    const sg = sc.createRadialGradient(70, 38, 2, 70, 38, 60);
    sg.addColorStop(0, 'rgba(255,248,220,0.9)');
    sg.addColorStop(0.3, 'rgba(255,240,200,0.25)');
    sg.addColorStop(1, 'rgba(255,240,200,0)');
    sc.fillStyle = sg;
    sc.fillRect(0, 0, 140, 110);
    sc.fillStyle = '#fffbe8';
    sc.beginPath();
    sc.arc(70, 38, 4, 0, Math.PI * 2);
    sc.fill();
    sc.fillStyle = 'rgba(255,248,220,0.6)';
    sc.fillRect(50, 38, 41, 1);
    sc.fillRect(70, 18, 1, 41);
  } else if (th.kind === 'island') {
    // a heavy storm: the light still breaks through at the upper left, dark clouds pile up on the right
    const g = sc.createRadialGradient(110, 60, 6, 110, 60, 190);
    g.addColorStop(0, 'rgba(255,226,170,0.75)');
    g.addColorStop(1, 'rgba(255,226,170,0)');
    sc.fillStyle = g;
    sc.fillRect(0, 0, 320, 260);
    sc.fillStyle = '#fff2c8';
    sc.beginPath();
    sc.arc(110, 60, 13, 0, Math.PI * 2);
    sc.fill();
    const blob = (cx: number, cy: number, rx: number, ry: number, col: string) => {
      sc.fillStyle = col;
      sc.beginPath();
      sc.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      sc.fill();
    };
    // the storm: a pile of dark billows; first the pale rims offset to the upper left, then the dark bodies over them,
    // so the light only shows on the outer edges that face it
    const billows: [number, number, number, number][] = [];
    for (let i = 0; i < 60; i++) {
      const k = r();
      const cx = 200 + k * 300;
      const cy = 130 - r() * 130 * (0.35 + k * 0.65);
      billows.push([cx, cy, 14 + r() * 26, 8 + r() * 14]);
    }
    for (const [cx, cy, rx, ry] of billows) blob(cx - 1, cy - 2, rx, ry, 'rgba(120,126,156,0.3)');
    for (const [cx, cy, rx, ry] of billows) blob(cx, cy, rx, ry, `rgb(${40 + Math.round(cx / 30)},${42 + Math.round(cx / 40)},${66 + Math.round(cx / 30)})`);
    for (let i = 0; i < 30; i++) blob(230 + r() * 270, 60 + r() * 90, 14 + r() * 24, 5 + r() * 8, 'rgba(18,20,38,0.35)'); // the dark bellies
    // low clouds on the left, lit from below by the sea, and a veil over the sun
    for (let i = 0; i < 7; i++) {
      const cx = 20 + r() * 220;
      const cy = 126 + r() * 34;
      const rx = 18 + r() * 26;
      blob(cx - 1, cy - 2, rx, 5 + r() * 4, 'rgba(255,214,160,0.55)');
      blob(cx, cy, rx, 4 + r() * 4, 'rgba(116,108,128,0.7)');
    }
    blob(140, 66, 70, 5, 'rgba(150,150,170,0.35)');
  } else {
    // sun with soft halo; the savanna has a big low sunset sun
    // the light always comes from the upper left: sprites, hills and sunbeams are all shaded for it
    const sx = th.kind === 'savanna' ? 150 : 120;
    const sy = th.kind === 'savanna' ? 150 : th.kind === 'marsh' ? 92 : 70;
    const sr = th.kind === 'savanna' ? 26 : 14;
    const sg = sc.createRadialGradient(sx, sy, sr, sx, sy, sr + 30);
    sg.addColorStop(0, 'rgba(255,242,192,0.8)');
    sg.addColorStop(1, 'rgba(255,242,192,0)');
    sc.fillStyle = sg;
    sc.fillRect(sx - sr - 30, sy - sr - 30, (sr + 30) * 2, (sr + 30) * 2);
    sc.fillStyle = '#fff2c0';
    sc.beginPath();
    sc.arc(sx, sy, sr, 0, Math.PI * 2);
    sc.fill();
  }
  if (th.kind === 'ruins') {
    // long strips of golden cloud in the quiet evening
    for (const [cx, cy, rx] of [[260, 80, 90], [380, 112, 70], [180, 128, 60], [440, 60, 50]]) {
      sc.fillStyle = 'rgba(255,214,150,0.4)';
      sc.beginPath();
      sc.ellipse(cx, cy, rx, 4, 0, 0, Math.PI * 2);
      sc.fill();
      sc.fillStyle = 'rgba(255,240,200,0.45)';
      sc.fillRect(cx - rx * 0.7, cy - 2, rx * 1.2, 1);
    }
  }
  addImage(scene, `sky_${th.key}`, sky);

  const far = new Pix(W, H);
  const mid = new Pix(W, H);
  // ground line of the mid layer: everything in it stands here
  const base = 230;
  const floor = (c: number) => {
    mid.rect(0, base + 4, W, H - base - 4, c);
    mid.rect(0, base + 4, W, 1, lighten(c, 0.15));
  };
  // the layers repeat sideways: anything crossing the right edge is drawn again on the left
  const wrap = (x: number, draw: (x: number) => void) => {
    draw(x);
    draw(x - W);
  };
  const hills = (c: number, y0: number, a1: number, a2: number, snow = false) => {
    for (let x = 0; x < W; x++) {
      const h = Math.round(y0 + Math.sin((x / W) * Math.PI * 4) * a1 + Math.sin((x / W) * Math.PI * 10) * a2);
      const next = Math.round(y0 + Math.sin(((x + 2) / W) * Math.PI * 4) * a1 + Math.sin(((x + 2) / W) * Math.PI * 10) * a2);
      // slopes that face the light are brighter, the others fall into shade
      const lit = next < h ? lighten(c, 0.14) : next > h ? darken(c, 0.86) : c;
      far.rect(x, h, 1, H - h, c);
      far.rect(x, h, 1, 14, lit);
      for (let y = h + 14; y < h + 22; y++) if ((x + y) % 2 === 0) far.set(x, y, lit);
      far.set(x, h, lighten(c, 0.3));
      if (snow && h < y0 - 10) {
        far.rect(x, h, 1, 4 + ((x * 5) % 3), 0xf4f4ff);
        far.set(x, h + 4 + ((x * 5) % 3), 0xc8d0f0);
      }
    }
  };

  // a paler ridge far behind everything, for depth
  const hazeC = mix(th.sky[0], 0xffffff, 0.15);
  const openView = th.kind === 'marsh' || th.kind === 'arctic' || th.kind === 'island' || th.kind === 'reef' || th.kind === 'space';
  for (let x = 0; x < W && !openView; x++) {
    const h = Math.round(128 + Math.sin((x / W) * Math.PI * 6 + 1.7) * 14 + Math.sin((x / W) * Math.PI * 14) * 5);
    far.rect(x, h, 1, H - h, mix(th.far, hazeC, 0.55));
    far.set(x, h, mix(th.far, hazeC, 0.7));
  }
  if (th.kind === 'mountain') {
    // peaks behind peaks, snow on the heights, pines far below
    hills(mix(th.far, hazeC, 0.35), 96, 34, 14, true);
    hills(th.far, 138, 30, 10, true);
    floor(darken(th.mid, 0.7));
    for (let i = 0; i < 12; i++) {
      const h = 30 + Math.floor(r() * 26);
      wrap(Math.floor(r() * W), (x) => pine(mid, x, base, h, th.mid));
    }
  } else if (th.kind === 'cave' || th.kind === 'sewer') {
    // rock behind rock: columns where stalactites met stalagmites
    for (let x = 0; x < W; x++) far.rect(x, 0, 1, H, x % 37 < 20 ? th.far : darken(th.far, 0.9));
    floor(darken(th.mid, 0.8));
    for (let i = 0; i < 9; i++) {
      const cw = 8 + Math.floor(r() * 14);
      wrap(Math.floor(r() * W), (x) => {
        mid.shaded(x, 0, cw, H, th.mid);
        mid.rect(x - 3, 0, cw + 6, 10 + Math.floor(r() * 12), th.mid);
      });
    }
  } else if (th.kind === 'valley') {
    hills(th.far, 150, 22, 8, true);
    // the school sits on the hillside: its base follows the ridge, on a small meadow with a path
    const ridge = (x: number) => 150 + Math.sin((x / W) * Math.PI * 4) * 22 + Math.sin((x / W) * Math.PI * 10) * 8;
    drawSchool(far, 290, ridge, th.far, H);
    floor(darken(th.mid, 0.7));
    for (let i = 0; i < 16; i++) {
      const h = 40 + Math.floor(r() * 30);
      wrap(Math.floor(r() * W), (x) => pine(mid, x, base, h, th.mid));
    }
  } else if (th.kind === 'jungle') {
    // tropical forest: misty green hills, giant trees with vines, an oil well in a clearing, the river
    hills(th.far, 140, 16, 10);
    for (let x = 0; x < W; x += 2) far.rect(x, 170 + Math.round(Math.sin(x / 13) * 3), 2, 2, lighten(th.far, 0.25)); // mist
    for (let i = 0; i < 14; i++) {
      const x = Math.floor(r() * W);
      far.ellipse(x, 150 + r() * 20, 10 + r() * 8, 6 + r() * 3, darken(th.far, 0.85));
    }
    floor(darken(th.mid, 0.75));
    for (let i = 0; i < 9; i++) {
      const h = 90 + Math.floor(r() * 50);
      const seed = r();
      wrap(Math.floor(r() * W), (x) => jungleTree(mid, x, base, h, th.mid, seed));
    }
    // oil well and tanks in a cleared patch
    for (let i = 0; i < 2; i++) {
      const x = 90 + i * 230;
      mid.rect(x - 14, base + 2, 70, 3, 0x3a3030);
      derrick(mid, x, base + 2);
      mid.shaded(x + 18, base - 22, 26, 24, 0x5a5a6a);
      mid.rect(x + 18, base - 14, 26, 2, 0x4a4a5a);
    }
    for (let i = 0; i < 30; i++) {
      const x = Math.floor(r() * W);
      mid.rect(x, base + 1, 1, 4, lighten(th.mid, 0.2)); // ferns
      mid.rect(x - 1, base + 2, 3, 1, lighten(th.mid, 0.1));
    }
    // the river band
    mid.rect(0, 244, W, 26, 0x1a2a3a);
    for (let i = 0; i < 40; i++) mid.rect(Math.floor(r() * W), 246 + Math.floor(r() * 20), 6, 1, r() < 0.5 ? 0x3a3a5a : 0x5a4a7a);
  } else if (th.kind === 'coast') {
    // coastal city: skyline across the bay, the sea, a port with cranes and containers
    let x = 0;
    while (x < W) {
      const w = 20 + Math.floor(r() * 24);
      const h = 40 + Math.floor(r() * 70);
      far.rect(x, 190 - h, w, h, th.far);
      far.rect(x, 190 - h, w, 1, lighten(th.far, 0.2));
      for (let wy = 194 - h; wy < 186; wy += 7)
        for (let wx = x + 3; wx < x + w - 3; wx += 5) if (r() < 0.4) far.rect(wx, wy, 2, 3, 0xffe9a0);
      x += w + 3;
    }
    // sea
    far.rect(0, 190, W, H - 190, 0x3a6a9a);
    far.rect(0, 190, W, 1, 0x8ab0d8);
    for (let i = 0; i < 70; i++) far.rect(Math.floor(r() * W), 194 + Math.floor(r() * 70), 4 + Math.floor(r() * 6), 1, r() < 0.5 ? 0x5a8aba : 0x2a5a8a);
    // a ship on the horizon
    far.rect(360, 180, 40, 8, 0x4a4a5a);
    far.rect(366, 172, 18, 8, 0xd8d8e0);
    far.rect(388, 168, 4, 12, 0xaa3a3a);
    // port: pier, cranes, containers, a lighthouse
    floor(darken(th.mid, 0.6));
    const cont = [0xd0543a, 0x3a7ac0, 0xe0b03a, 0x4aa06a, 0x8a5ad0];
    for (let i = 0; i < 4; i++) {
      const cx = 30 + i * 120;
      for (let row = 0; row < 3; row++)
        for (let k = 0; k < 3 - row; k++) {
          const c = cont[Math.floor(r() * cont.length)];
          mid.shaded(cx + k * 18 + row * 9, base - 6 - row * 10, 17, 10, c);
          mid.rect(cx + k * 18 + row * 9 + 4, base - 4 - row * 10, 1, 6, darken(c, 0.75));
        }
    }
    for (let i = 0; i < 2; i++) crane(mid, 100 + i * 240, base + 4);
    mid.rect(452, base - 60, 10, 64, 0xeeeef4);
    for (let y = base - 56; y < base; y += 12) mid.rect(452, y, 10, 5, 0xd0543a);
    mid.rect(450, base - 68, 14, 8, 0x4a4a5a);
    mid.rect(453, base - 66, 8, 4, 0xfff2a0);
  } else if (th.kind === 'savanna') {
    // savanna village at sunset: flat horizon, rocky hills, acacias, a baobab, round huts
    for (let x = 0; x < W; x++) {
      const h = Math.round(186 + Math.sin(x / 40) * 3);
      far.rect(x, h, 1, H - h, th.far);
    }
    for (const [hx, hw, hh] of [[60, 70, 24], [250, 50, 16], [400, 90, 30]]) far.ellipse(hx, 188, hw / 2, hh, darken(th.far, 0.88));
    for (let i = 0; i < 10; i++) {
      const x = Math.floor(r() * W);
      far.rect(x, 178, 1, 8, darken(th.far, 0.7));
      far.rect(x - 4, 176, 9, 2, darken(th.far, 0.7));
    }
    // a giraffe far away
    far.rect(150, 172, 8, 4, darken(th.far, 0.65));
    far.rect(150, 176, 1, 9, darken(th.far, 0.65));
    far.rect(157, 176, 1, 9, darken(th.far, 0.65));
    far.rect(157, 162, 2, 11, darken(th.far, 0.65));
    far.rect(158, 161, 3, 2, darken(th.far, 0.65));
    floor(0x8a6a2a);
    for (let i = 0; i < 60; i++) mid.rect(Math.floor(r() * W), base + 1, 1, 3, 0xc8a040); // dry grass
    for (let i = 0; i < 4; i++) wrap(40 + i * 120 + Math.floor(r() * 30), (x) => acacia(mid, x, base + 4, th.mid));
    baobab(mid, 330, base + 4, 0x8a6a5a);
    for (let i = 0; i < 3; i++) hut(mid, 150 + i * 34, base + 4, i === 1);
  } else if (th.kind === 'desert') {
    // desert: mesas with layered rock, the school on a mesa, dunes, an oasis with palms
    const mesas: [number, number, number][] = [[20, 110, 150], [200, 70, 165], [330, 130, 140]];
    for (let x = 0; x < W; x++) {
      const h = Math.round(196 + Math.sin(x / 50) * 6);
      far.rect(x, h, 1, H - h, lighten(th.far, 0.1));
    }
    for (const [mx, mw, my] of mesas) {
      far.rect(mx, my, mw, H - my, th.far);
      far.rect(mx, my, mw, 2, lighten(th.far, 0.25));
      for (let y = my + 8; y < 200; y += 9) far.rect(mx, y, mw, 2, darken(th.far, 0.88));
      far.rect(mx - 6, 196, mw + 12, H - 196, th.far);
    }
    drawSchool(far, 220, () => 165, th.far, H);
    floor(darken(th.mid, 0.85));
    for (let x = 0; x < W; x++) {
      const h = Math.round(base - 8 + Math.sin(x / 30) * 6 + Math.sin(x / 11) * 2);
      mid.rect(x, h, 1, base + 6 - h, lighten(th.mid, 0.12));
      mid.set(x, h, lighten(th.mid, 0.35));
    }
    for (const px of [70, 92, 300]) palm(mid, px, base + 2);
    mid.ellipse(84, base + 3, 26, 3, 0x3a9ad0); // oasis pool
    for (let i = 0; i < 8; i++) {
      const x = Math.floor(r() * W);
      mid.ellipseShaded(x, base + 2, 4 + r() * 4, 3 + r() * 2, darken(th.mid, 0.8)); // rocks
    }
  } else if (th.kind === 'sea') {
    // the open sea: a far horizon with two islands, sun glitter on the water, rocks rising near the shore
    for (const [ix, iw, ih] of [[90, 60, 14], [330, 90, 22]] as [number, number, number][]) far.ellipse(ix, 176, iw / 2, ih, darken(th.far, 0.85));
    far.rect(0, 176, W, H - 176, 0x3a78a8);
    far.rect(0, 176, W, 1, 0xa8d0f0);
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(r() * W);
      const y = 180 + Math.floor(r() * 80);
      // the glitter gathers under the sun, high on the left
      far.rect(x, y, 3 + Math.floor(r() * 6), 1, Math.abs(x - 120) < 50 && r() < 0.6 ? 0xfff2c0 : r() < 0.5 ? 0x5a98c8 : 0x2a6898);
    }
    floor(0x2f6488);
    for (const [rx, rw, rh] of [[40, 30, 26], [210, 18, 14], [400, 40, 36]] as [number, number, number][]) mid.ellipseShaded(rx, base + 4, rw, rh, th.mid);
    for (let i = 0; i < 5; i++) {
      // seabirds far away
      const x = 60 + Math.floor(r() * 360);
      const y = 120 + Math.floor(r() * 50);
      far.line(x - 3, y - 1, x, y, 0x3a4a5a);
      far.line(x, y, x + 3, y - 1, 0x3a4a5a);
    }
  } else if (th.kind === 'rainforest') {
    // towering misty rainforest; where it is being cleared a plume of grey smoke drifts away to the left
    far.rect(0, 158, W, H - 158, darken(th.far, 0.82));
    const crowns = (y0: number, c: number, n: number, rx: number) => {
      for (let i = 0; i < n; i++) {
        const cx = Math.floor(r() * W);
        const cy = y0 + r() * 12;
        const rr = rx + r() * rx;
        const ry = 6 + r() * 4;
        wrap(cx, (x) => {
          far.ellipse(x, cy, rr, ry, darken(c, 0.86));
          far.ellipse(x - 1, cy - 1, rr - 1, ry - 1, c);
          far.ellipse(x - rr * 0.3, cy - ry * 0.4, rr * 0.5, ry * 0.4, lighten(c, 0.1));
        });
      }
    };
    crowns(150, mix(th.far, hazeC, 0.5), 22, 9);
    for (let i = 0; i < 7; i++) {
      // emergent giants rising over the canopy
      const gx = Math.floor(r() * W);
      const gh = 46 + Math.floor(r() * 36);
      wrap(gx, (x) => {
        far.rect(x, 164 - gh, 2, gh, mix(darken(th.far, 0.65), hazeC, 0.35));
        const gc = mix(th.far, hazeC, 0.2);
        far.ellipse(x + 1, 164 - gh, 12 + (gh % 5), 6, darken(gc, 0.86));
        far.ellipse(x, 164 - gh - 1, 11 + (gh % 5), 5, gc);
        far.ellipse(x - 8, 164 - gh + 4, 6, 3.5, mix(th.far, hazeC, 0.3));
        far.ellipse(x - 2, 164 - gh - 3, 5, 2, lighten(gc, 0.12));
      });
    }
    crowns(166, th.far, 20, 10);
    for (const [my, mw] of [[176, 70], [194, 90], [210, 60]])
      for (let i = 0; i < 4; i++) {
        const mx = Math.floor(r() * W);
        const mj = my + r() * 4;
        const mr = mw * (0.5 + r() * 0.5);
        wrap(mx, (x) => far.ellipse(x, mj, mr, 2.5, mix(th.far, 0xffffff, 0.5))); // mist
      }
    far.ellipse(352, 170, 26, 3, mix(0x8a6a50, hazeC, 0.4)); // the cleared scar
    plume(far, 352, 164, 17, 0x8c8a98);
    far.ellipse(120, 168, 16, 2.5, mix(0x8a6a50, hazeC, 0.4));
    plume(far, 120, 163, 9, 0x8c8a98);
    // the forest in front of the mist, then the mid layer: a dense wall of giants with a cleared strip in the middle
    floor(darken(th.mid, 0.75));
    mid.rect(150, base + 4, 180, H - base - 4, darken(th.ground, 0.9));
    mid.rect(150, base + 4, 180, 1, lighten(th.ground, 0.2));
    for (const [tx, h, seed] of [[26, 86, 0.7], [68, 98, 0.2], [108, 80, 0.9], [354, 92, 0.3], [392, 84, 0.8], [436, 96, 0.5]] as [number, number, number][])
      wrap(tx, (x) => rainTree(mid, x, base, h, darken(th.mid, 0.88), seed)); // the understory
    for (const [tx, h, seed] of [[6, 160, 0.1], [44, 135, 0.5], [90, 172, 0.8], [124, 122, 0.3], [338, 150, 0.6], [374, 176, 0.2], [412, 126, 0.9], [450, 158, 0.4]] as [number, number, number][])
      wrap(tx, (x) => rainTree(mid, x, base, h, th.mid, seed));
    rainTree(mid, 196, base, 150, th.mid, 0.55);
    rainTree(mid, 300, base, 118, th.mid, 0.15);
    for (const [sx, sw, sh] of [[158, 9, 7], [176, 7, 5], [266, 10, 8], [282, 6, 4], [320, 9, 7]] as [number, number, number][]) stump(mid, sx, base + 2, sw, sh, darken(th.ground, 0.95));
    dozer(mid, 222, base + 3);
    mid.rect(240, base - 1, 20, 4, darken(th.ground, 0.8)); // sawn logs
    mid.rect(240, base - 1, 20, 1, lighten(th.ground, 0.2));
    for (let i = 0; i < 40; i++) {
      const fx = Math.floor(r() * W);
      if (fx > 150 && fx < 330) continue;
      mid.rect(fx, base + 1, 1, 4, lighten(th.mid, 0.2)); // ferns
      mid.rect(fx - 1, base + 2, 3, 1, lighten(th.mid, 0.1));
    }
  } else if (th.kind === 'marsh') {
    // a wetland that pumps are draining: still water with reflections, reeds, low willows, a far line of pylons and a pumping station
    const hy = 178;
    const water = mix(th.sky[1], 0x4a7a90, 0.45);
    for (let y = hy; y < H; y++) far.rect(0, y, W, 1, mix(water, th.sky[0], Math.max(0, 0.5 - (y - hy) / 60)));
    for (let x = 0; x < W; x++) {
      const h = Math.round(hy - 3 - Math.sin(x / 23) * 2 - (Math.sin(x * 0.11) > 0.6 ? 3 : 0));
      far.rect(x, h, 1, hy - h, mix(th.far, hazeC, 0.25)); // the low far shore
    }
    const pc = mix(darken(th.far, 0.6), hazeC, 0.25);
    for (let i = 0; i < 5; i++) {
      const px = 24 + i * 96;
      wrap(px, (x) => pylon(far, x, hy, 44, pc));
      wrap(px + 10, (x) => {
        for (let u = 0; u < 86; u++) far.set(x + u, hy - 36 + Math.sin((u / 86) * Math.PI) * 6, pc);
        for (let u = 0; u < 86; u++) far.set(x + u, hy - 29 + Math.sin((u / 86) * Math.PI) * 6, pc);
      });
    }
    // the pumping station: a low hall, a tank, a tall pipe and the outflow
    far.shaded(290, hy - 16, 30, 16, mix(0xb0a8a0, hazeC, 0.3));
    far.rect(286, hy - 19, 38, 3, mix(0x8a5a4a, hazeC, 0.3));
    far.shaded(326, hy - 22, 12, 22, mix(0x9a98a8, hazeC, 0.3));
    far.rect(280, hy - 34, 3, 34, mix(0x7a7a88, hazeC, 0.3));
    far.rect(270, hy - 4, 20, 2, mix(0x7a7a88, hazeC, 0.3));
    for (let i = 0; i < 4; i++) far.rect(298 + i * 6, hy - 11, 3, 5, 0xffe9a0);
    for (const [bx, by] of [[90, 100], [112, 92], [150, 108], [380, 96], [404, 104]]) {
      far.line(bx - 3, by - 1, bx, by, 0x4a5a64); // birds, far away
      far.line(bx, by, bx + 3, by - 1, 0x4a5a64);
    }
    reflect(far, hy - 46, hy, water, 0.55);
    for (let i = 0; i < 50; i++) far.rect(Math.floor(r() * W), hy + 6 + Math.floor(r() * 80), 3 + Math.floor(r() * 6), 1, r() < 0.5 ? mix(water, 0xffffff, 0.45) : darken(water, 0.9));
    for (const my of [hy - 6, hy - 14]) for (let i = 0; i < 5; i++) wrap(Math.floor(r() * W), (x) => far.ellipse(x, my, 36 + (my % 7) * 4, 2.5, mix(th.far, 0xffffff, 0.6))); // the morning mist
    // mid: shallow water, mud islands with willows, clumps of reeds
    const yw = base + 3;
    const wc = mix(th.sky[0], 0x4a7a90, 0.6);
    for (let y = yw; y < H; y++) mid.rect(0, y, W, 1, mix(wc, darken(wc, 0.6), (y - yw) / (H - yw)));
    mid.rect(0, yw, W, 1, lighten(wc, 0.3));
    for (const [wx, wh] of [[58, 40], [196, 46], [310, 38], [430, 44]] as [number, number][]) {
      mid.ellipseShaded(wx + 2, yw, 24, 5, darken(th.mid, 0.55));
      wrap(wx, (x) => willow(mid, x, base + 2, wh, th.mid));
    }
    for (let i = 0; i < 16; i++) {
      const rx = Math.floor(r() * W);
      const rh = 16 + Math.floor(r() * 24);
      const sd = Math.floor(r() * 1e6) + 1;
      wrap(rx, (x) => {
        mid.ellipseShaded(x + 5, yw, 9, 2.5, darken(th.mid, 0.55));
        reeds(mid, x, yw, rh, lighten(th.mid, 0.12), rng(sd));
      });
    }
    reflect(mid, base - 64, yw, wc, 0.5);
  } else if (th.kind === 'arctic') {
    // the Arctic: a dark sea, ice cliffs and icebergs far away, snow drifts and ice shards near
    const hy = 176;
    const sea = 0x1c3660;
    for (let y = hy; y < H; y++) far.rect(0, y, W, 1, mix(sea, 0x3a5a90, Math.max(0, 0.5 - (y - hy) / 60)));
    // the ice shelf: a long cliff with vertical grooves
    for (let x = 0; x < W; x++) {
      const h = 12 + Math.round(Math.sin(x / 35) * 3 + Math.sin(x / 9) * 1.4);
      far.rect(x, hy - h, 1, h, x % 7 < 3 ? lighten(th.far, 0.1) : darken(th.far, 0.9));
      far.set(x, hy - h, 0xffffff);
    }
    for (const [bx, bw, bh] of [[20, 70, 64], [150, 46, 40], [250, 88, 78], [380, 54, 50]] as [number, number, number][]) wrap(bx, (x) => iceberg(far, x, hy, bw, bh, th.far, r, sea));
    for (let i = 0; i < 70; i++) far.rect(Math.floor(r() * W), hy + 4 + Math.floor(r() * 90), 3 + Math.floor(r() * 5), 1, Math.abs(r() - 0.5) < 0.2 ? mix(sea, 0xffffff, 0.55) : mix(sea, 0x5a7ab8, 0.5));
    for (let i = 0; i < 7; i++) {
      const fy = hy + 10 + r() * 60;
      const fr = 6 + r() * 7;
      wrap(Math.floor(r() * W), (x) => far.ellipse(x, fy, fr, 1.5, th.far)); // floating ice
    }
    // mid: snow drifts, dark rocks capped with snow, shards of ice, and snow blown to the left
    floor(0xe4ecfa);
    for (let x = 0; x < W; x++) {
      // drifts: lit on the slopes that face the sun, bluish in the shade
      const drift = (xx: number) => Math.round(base - 2 - (7 + 6 * Math.sin((xx / W) * Math.PI * 6 + 1) + 3 * Math.sin((xx / W) * Math.PI * 14)));
      const dh = drift(x);
      const slope = drift(x + 5) - drift(x - 5);
      mid.rect(x, dh, 1, base + 6 - dh, slope < -1 ? 0xffffff : slope > 1 ? 0xb8c8e8 : 0xe4ecfa);
      mid.set(x, dh, 0xffffff);
    }
    for (const [rx, rr] of [[96, 10], [310, 14]]) {
      mid.ellipseShaded(rx, base + 3, rr, rr * 0.6, 0x4a4a5c);
      mid.ellipseShaded(rx - 1, base - rr * 0.35, rr * 0.9, rr * 0.3, 0xf4f8ff);
    }
    for (const [sx, sw, sh, lean] of [[70, 10, 46, -4], [84, 8, 30, 2], [200, 12, 56, -5], [218, 8, 34, 3], [390, 10, 44, -3], [404, 7, 28, 2], [270, 9, 38, -2]] as [number, number, number, number][]) wrap(sx, (x) => shard(mid, x, base + 4, sw, sh, lean, th.mid));
    for (let i = 0; i < 34; i++) {
      const wx = Math.floor(r() * W);
      mid.rect(wx, base - 4 + Math.floor(r() * 7), 5 + Math.floor(r() * 7), 1, 0xffffff); // blown snow
    }
  } else if (th.kind === 'island') {
    // a tropical island village in a lagoon under a storm: a far sea, a squall, stilt houses, palms bent by the wind
    const hy = 168;
    for (let y = hy; y < H; y++) far.rect(0, y, W, 1, mix(0x3a5a78, 0x1e3e60, (y - hy) / (H - hy)));
    far.rect(0, hy, W, 1, 0xb0bcd0);
    for (const [ix, iw, ih] of [[60, 70, 12], [150, 30, 7], [420, 80, 16]] as [number, number, number][]) far.ellipse(ix, hy, iw / 2, ih, mix(th.far, 0x1a2a3a, 0.4));
    for (let x = 0; x < W; x++) {
      far.rect(x, hy - 2, 1, 2, mix(th.far, 0x1a2a3a, 0.4)); // a low far coast
    }
    for (let i = 0; i < 100; i++) {
      const x = Math.floor(r() * W);
      const y = hy + 4 + Math.floor(r() * 90);
      far.rect(x, y, 3 + Math.floor(r() * 6), 1, Math.abs(x - 120) < 60 && r() < 0.5 ? 0xffe9b8 : r() < 0.3 ? 0x8ea0c0 : 0x2a4a70); // whitecaps, glitter under the break in the clouds
    }
    // mid: sandy ends, a lagoon in the middle with three stilt houses joined by a walkway, palms, mangroves
    const wy = base + 4;
    const lagoon = 0x3a7a8a;
    mid.rect(0, wy, W, H - wy, mix(th.ground, 0x3a2a1a, 0.35));
    mid.rect(0, wy, W, 1, lighten(th.ground, 0.2));
    for (let y = wy - 1; y < H; y++) {
      const inset = Math.max(0, 10 - (y - wy) * 3);
      mid.rect(120 + inset, y, 270 - inset * 2, 1, mix(lagoon, 0x14344c, (y - wy) / (H - wy)));
    }
    mid.rect(130, wy - 1, 250, 1, lighten(lagoon, 0.3));
    for (let i = 0; i < 30; i++) mid.rect(130 + Math.floor(r() * 240), wy + 3 + Math.floor(r() * 30), 4 + Math.floor(r() * 5), 1, r() < 0.5 ? 0x7ab0c0 : 0x2a5a70);
    for (const hx of [140, 210, 310]) stiltHouse(mid, hx, base - 8);
    mid.rect(176, base - 9, 38, 2, 0x7a5a32); // the walkway
    mid.rect(246, base - 9, 64, 2, 0x7a5a32);
    for (let x = 178; x < 214; x += 6) mid.rect(x, base - 14, 1, 5, 0x5a4026);
    mid.rect(176, base - 14, 38, 1, 0x5a4026);
    mangrove(mid, 118, wy + 2, th.mid);
    mangrove(mid, 392, wy + 2, th.mid);
    for (const [px, ph, lean, v] of [[40, 66, 20, 0], [78, 44, 8, 1], [430, 72, 24, 2], [466, 50, 10, 4], [250, 38, 6, 3]] as [number, number, number, number][]) {
      wrap(px, (x) => bentPalm(mid, x, wy, ph, lean, th.mid, v));
    }
    bentPalm(mid, 360, base - 8, 56, 16, th.mid, 5);
    for (let i = 0; i < 10; i++) {
      const gx = Math.floor(r() * 120);
      mid.rect(gx, wy - 2, 1, 3, lighten(th.mid, 0.15));
    }
  } else if (th.kind === 'reef') {
    // under the sea: far reef silhouettes with coral heads and sea fans, a wreck, schools of fish as tiny dots
    const deep = th.sky[0];
    const sea = (c: number, t: number) => mix(c, deep, t);
    const bed = (x: number) => 192 + Math.sin((x / W) * Math.PI * 6) * 8 + Math.sin((x / W) * Math.PI * 14) * 3;
    for (let x = 0; x < W; x++) {
      const b0 = Math.round(170 + Math.sin((x / W) * Math.PI * 4 + 1) * 10 + Math.sin((x / W) * Math.PI * 10) * 4);
      far.rect(x, b0, 1, H - b0, sea(th.far, 0.6)); // the reef wall further back
      far.set(x, b0, sea(th.far, 0.35));
    }
    // a wreck lying on its side on the seabed: a tilted hull, a broken mast, dark portholes
    const hull = sea(0x4a5666, 0.5);
    for (let x = 0; x < 70; x++) {
      const y0 = 172 + Math.round(x * 0.18);
      const hh = 10 + Math.round(Math.sin((x / 70) * Math.PI) * 6);
      far.rect(300 + x, y0 - hh + 10, 1, hh + 6, x < 8 ? lighten(hull, 0.15) : hull);
    }
    far.line(328, 176, 322, 152, hull);
    far.line(322, 152, 331, 150, hull);
    for (let x = 310; x < 360; x += 8) far.rect(x, 184 + Math.round((x - 300) * 0.18), 2, 2, sea(0x9ab0c0, 0.6));
    for (let x = 0; x < W; x++) {
      const b = Math.round(bed(x));
      far.rect(x, b, 1, H - b, sea(th.far, 0.25));
      far.set(x, b, sea(lighten(th.far, 0.3), 0.3));
    }
    const hues = [0xe0708a, 0xf0a060, 0xb070d0, 0xe8c050];
    for (let i = 0; i < 30; i++) {
      const cx = Math.floor(r() * W);
      const cy = Math.round(bed(cx)) + 2;
      const c = sea(hues[Math.floor(r() * hues.length)], 0.5);
      const t = r();
      const sd = Math.floor(r() * 1e6) + 1;
      wrap(cx, (x) => {
        const q = rng(sd);
        if (t < 0.4) far.ellipseShaded(x, cy - 4, 4 + q() * 4, 4 + q() * 2, c);
        else if (t < 0.75) staghorn(far, x, cy, 24 + q() * 14, c, q);
        else seaFan(far, x, cy, 18 + q() * 10, c);
      });
    }
    for (let k = 0; k < 6; k++) {
      // a school of fish, each fish a dash
      const sx = Math.floor(r() * W);
      const sy = 60 + Math.floor(r() * 90);
      const n = 16 + Math.floor(r() * 14);
      for (let i = 0; i < n; i++) {
        const fx = sx + (r() - 0.5) * 36;
        const fy = sy + (r() - 0.5) * 14;
        wrap(fx, (x) => {
          far.set(x, fy, k % 2 ? 0xffe9a0 : 0xd8f4ff);
          far.set(x + 1, fy, sea(k % 2 ? 0xffe9a0 : 0xd8f4ff, 0.5));
        });
      }
    }
    // mid: coral garden on sandy seabed
    floor(darken(th.ground, 0.86));
    for (let x = 0; x < W; x++) if ((x * 3 + Math.floor(x / 7)) % 9 === 0) mid.rect(x, base + 6 + (x % 3) * 3, 3, 1, lighten(th.ground, 0.05)); // sand ripples
    const bright = [0xe0508a, 0xf08a40, 0xa060d0, 0xf0c040, 0x5ac8a0];
    for (let i = 0; i < 16; i++) {
      const cx = Math.floor(r() * W);
      const c = bright[Math.floor(r() * bright.length)];
      const t = r();
      const sd = Math.floor(r() * 1e6) + 1;
      wrap(cx, (x) => {
        const q = rng(sd);
        if (t < 0.34) staghorn(mid, x, base + 3, 34 + q() * 24, c, q);
        else if (t < 0.58) brainCoral(mid, x, base + 4, 7 + q() * 5, 6 + q() * 3, c);
        else if (t < 0.8) seaFan(mid, x, base + 3, 24 + q() * 16, c);
        else seagrass(mid, x, base + 3, 20 + q() * 22, 0x2fa070);
      });
    }
    for (let i = 0; i < 22; i++) {
      const gx = Math.floor(r() * W);
      seagrass(mid, gx, base + 4, 12 + Math.floor(r() * 18), r() < 0.5 ? 0x2a8a60 : 0x3ab078);
    }
    for (const tx of [130, 360]) {
      mid.shaded(tx, base - 14, 5, 18, 0xd8a060); // tube sponges
      mid.rect(tx + 1, base - 14, 3, 2, 0x5a3a2a);
    }
  } else if (th.kind === 'ruins') {
    // an abandoned city, its power plant switched off: cooling towers without smoke, cracked blocks
    // covered in ivy with trees growing through their roofs, under a quiet golden-hour sky
    for (let x = 0; x < W; x++) {
      const h = Math.round(176 + Math.sin(x / 60) * 3);
      far.rect(x, h, 1, H - h, th.far);
    }
    for (const tx of [90, 150, 410]) wrap(tx, (x) => coolingTower(far, x, 180, tx === 150 ? 84 : 100, 22, 12, mix(th.far, 0xffffff, 0.22)));
    far.rect(190, 150, 36, 30, mix(th.far, 0xffffff, 0.12)); // the plant's hall
    far.rect(206, 128, 4, 24, mix(th.far, 0xffffff, 0.1));
    let bx = 0;
    while (bx < W) {
      const w = 22 + Math.floor(r() * 22);
      const h = 36 + Math.floor(r() * 56);
      const hh = h - Math.floor(r() * 14);
      far.rect(bx, 190 - hh, w, hh, darken(th.far, 0.92));
      far.rect(bx, 190 - hh, 2, hh, th.far);
      for (let y = 196 - hh; y < 184; y += 8) for (let x = bx + 3; x < bx + w - 3; x += 6) if (r() < 0.7) far.rect(x, y, 3, 4, darken(th.far, 0.6));
      if (r() < 0.55) {
        // a tree on the roof
        far.rect(bx + 6, 190 - hh - 5, 1, 6, darken(th.far, 0.6));
        far.ellipseShaded(bx + 6, 190 - hh - 7, 6, 4, 0x4a7a5a);
      }
      bx += w + 2 + Math.floor(r() * 4);
    }
    // mid: the nearer shells, wrapped in ivy, with young trees between them
    floor(darken(th.ground, 0.62));
    const green = mix(th.mid, 0x5aa04a, 0.5);
    const blocks: [number, number, number][] = [[10, 52, 100], [88, 40, 70], [160, 56, 120], [250, 44, 84], [330, 58, 108], [410, 48, 76]];
    for (const [bx0, bw, bh] of blocks) ruinBlock(mid, bx0, base + 4, bw, bh, mix(th.ground, 0x8a8aa0, 0.3), green, r);
    for (const tx of [76, 144, 240, 308, 392]) {
      mid.rect(tx, base - 20, 3, 24, 0x4a3a2a);
      mid.line(tx + 1, base - 14, tx - 6, base - 22, 0x4a3a2a);
      mid.line(tx + 2, base - 16, tx + 9, base - 24, 0x4a3a2a);
      mid.ellipseShaded(tx + 1, base - 28, 9, 7, green);
      mid.ellipseShaded(tx - 7, base - 22, 5, 4, darken(green, 0.9));
      mid.ellipseShaded(tx + 10, base - 25, 5, 4, lighten(green, 0.05));
    }
    mid.line(200, base + 4, 224, base - 16, 0x5a4a44); // a leaning lamp post
    mid.rect(224, base - 17, 7, 2, 0x5a4a44);
    for (let i = 0; i < 50; i++) {
      const gx = Math.floor(r() * W);
      mid.rect(gx, base, 1, 4, r() < 0.5 ? green : lighten(green, 0.2)); // grass in the rubble
    }
  } else if (th.kind === 'space') {
    // orbit: the Earth's curve at the bottom, a thin glowing atmosphere, a few far satellites; asteroids with crystals in front
    const top = (x: number) => 170 + 24 * (1 + Math.cos(((x - 240) / W) * Math.PI * 2)) * 0.5;
    const ocean = th.far;
    for (let x = 0; x < W; x++) {
      const t = Math.round(top(x));
      for (let y = t; y < H; y++) far.set(x, y, mix(lighten(ocean, 0.25), darken(ocean, 0.55), Math.min(1, (y - t) / 70)));
    }
    // continents from a noise made of whole waves across the width, so the Earth tiles
    const land = (x: number, y: number): number =>
      Math.sin((x / W) * Math.PI * 6 + y * 0.07 + 1.3) + Math.sin((x / W) * Math.PI * 10 - y * 0.1) * 0.8 + Math.sin((x / W) * Math.PI * 18 + y * 0.21 + 2) * 0.45 + Math.sin(y * 0.13 + (x / W) * Math.PI * 4) * 0.5;
    for (let x = 0; x < W; x++)
      for (let y = Math.round(top(x)) + 2; y < H; y++) {
        const n = land(x, y);
        if (n > 1.2) far.set(x, y, n > 1.9 ? 0xc8b070 : n > 1.55 ? 0x4aa05a : 0x5ab868);
        else if (n > 1.0) far.set(x, y, 0x5ad0e0); // shallow water around the coast
      }
    for (let i = 0; i < 20; i++) {
      const cx = Math.floor(r() * W);
      const cy = 190 + Math.floor(r() * 74);
      const cr = 10 + r() * 28;
      const ch = 2 + r() * 2;
      wrap(cx, (x) => {
        far.ellipse(x, cy, cr, ch, 0xf6f8ff);
        far.ellipse(x + cr * 0.3, cy + 2, cr * 0.6, 1.5, 0xc0d0ee);
      });
    }
    for (let x = 0; x < W; x++) {
      const t = Math.round(top(x));
      // the atmosphere: a thin bright line, then a glow that thins out upwards
      far.set(x, t, 0xdaf8ff);
      far.set(x, t - 1, 0x8ad8ff);
      if ((x + 1) % 2 === 0) far.set(x, t - 2, 0x4aa0e8);
      if ((x + 2) % 4 === 0) far.set(x, t - 3, 0x3a78d0);
      if ((x + 3) % 7 === 0) far.set(x, t - 4, 0x2a58b0);
    }
    for (const [sx, sy, ss] of [[96, 96, 1], [230, 66, 1], [340, 118, 2], [436, 78, 1], [34, 140, 1]] as [number, number, number][]) satellite(far, sx, sy, ss, 0xb8b8c8);
    // mid: asteroids drifting at different heights, bigger ones lower down
    for (let i = 0; i < 9; i++) {
      const ax = Math.floor(r() * W);
      const ay = 90 + Math.floor(r() * 120);
      const ar = 6 + Math.floor(((ay - 90) / 120) * 14 + r() * 5);
      const sd = Math.floor(r() * 1e6) + 1;
      wrap(ax, (x) => asteroid(mid, x, ay, ar, ar * 0.7, th.mid, th.accent, rng(sd)));
    }
    for (let i = 0; i < 40; i++) mid.rect(Math.floor(r() * W), 70 + Math.floor(r() * 170), 1, 1, r() < 0.5 ? 0xa8a8c0 : th.accent); // dust and glints
  } else {
    // old town: rooftops and the library dome
    let x = 0;
    while (x < W) {
      const w = 30 + Math.floor(r() * 24);
      const h = 50 + Math.floor(r() * 50);
      far.rect(x, H - h - 30, w, h + 30, th.far);
      for (let k = 0; k < w / 2; k++) far.rect(x + k, H - h - 30 - k / 2, w - k * 2, 1, darken(th.far, 0.8));
      for (let i = 0; i < 3; i++) if (r() < 0.6) far.rect(x + 6 + i * 8, H - h - 16, 4, 5, 0xffd27a);
      x += w + 2;
    }
    mid.ellipseShaded(240, 160, 50, 36, th.mid);
    mid.rect(190, 160, 100, 110, th.mid);
    for (let i = 0; i < 6; i++) mid.shaded(196 + i * 16, 176, 8, 70, lighten(th.mid, 0.15));
    mid.rect(186, 168, 108, 6, darken(th.mid, 0.7));
    mid.rect(230, 112, 20, 14, darken(th.mid, 0.8));
  }
  // distance: the far layer sinks into haze, the near silhouettes catch light on one side
  if (th.kind !== 'space') far.haze(hazeC, 150, H, 0.3);
  mid.relief(0.14);
  addImage(scene, `far_${th.key}`, far);
  addImage(scene, `mid_${th.key}`, mid);
}

/* ---------- background pieces ---------- */

/** Small far school on a meadow, its base following the ground line. */
function drawSchool(far: Pix, sx: number, ground: (x: number) => number, c: number, H: number): void {
  let sy = 0;
  for (let x = sx; x <= sx + 30; x++) sy = Math.max(sy, Math.round(ground(x)) + 3);
  far.ellipse(sx + 15, sy + 1, 34, 7, lighten(c, 0.12));
  for (let y = sy + 2; y < H; y += 2) far.rect(sx + 14 - Math.round((y - sy) * 0.45 + Math.sin(y / 9) * 6), y, 3, 2, lighten(c, 0.22));
  far.shaded(sx, sy - 18, 30, 18, 0xe07a5a);
  far.rect(sx - 3, sy - 22, 36, 4, 0x9a3a3a);
  far.rect(sx + 11, sy - 28, 8, 6, 0x9a3a3a);
  far.rect(sx + 14, sy - 34, 1, 6, 0xffffff);
  far.rect(sx + 15, sy - 34, 4, 3, 0xffd23f);
  for (let i = 0; i < 3; i++) far.rect(sx + 3 + i * 9, sy - 13, 5, 5, 0xfff2a8);
  far.rect(sx + 13, sy - 6, 4, 6, 0x6a2a2a);
  for (const tx of [sx - 14, sx - 8, sx + 38, sx + 45]) {
    far.rect(tx, sy - 1, 1, 3, darken(c, 0.6));
    for (let k = 0; k < 3; k++) far.rect(tx - k, sy - 7 + k * 2, 1 + k * 2, 2, darken(c, 0.75));
  }
}

/** Pine: the trunk starts inside the lowest tier and reaches the ground. */
function pine(p: Pix, x: number, base: number, h: number, c: number): void {
  const top = base - h + 36;
  p.rect(x + 6, top, 3, base + 6 - top, darken(c, 0.6));
  for (let k = 0; k < 5; k++) {
    const w = 4 + k * 4 + 3;
    const x0 = x + 6 - k * 2 - 2;
    const y0 = base - h + k * 8;
    // each tier tapers, lit on the left and shaded underneath
    for (let y = 0; y < 8; y++) {
      const inset = Math.round(((7 - y) / 7) * 2);
      p.rect(x0 + inset, y0 + y, w - inset * 2, 1, y >= 6 ? darken(c, 0.7) : c);
      p.rect(x0 + inset, y0 + y, Math.max(1, Math.round((w - inset * 2) * 0.3)), 1, y >= 6 ? darken(c, 0.8) : lighten(c, 0.12));
    }
  }
}

/** Rainforest giant: tall trunk, layered canopy, hanging vines. */
function jungleTree(p: Pix, x: number, base: number, h: number, c: number, seed: number): void {
  const top = base - h;
  p.rect(x, top + 10, 5, h - 4, darken(c, 0.55));
  p.rect(x + 1, top + 10, 1, h - 4, darken(c, 0.7));
  p.rect(x - 3, base, 4, 6, darken(c, 0.55)); // buttress roots
  p.rect(x + 4, base, 4, 6, darken(c, 0.55));
  const w = 18 + Math.round(seed * 10);
  p.ellipseShaded(x + 2, top + 8, w, 11, c);
  p.ellipseShaded(x - w / 2, top + 14, w / 1.6, 8, darken(c, 0.9));
  p.ellipseShaded(x + w / 1.5, top + 15, w / 1.8, 7, lighten(c, 0.08));
  for (let v = 0; v < 4; v++) {
    const vx = x - w + 6 + v * ((w * 2 - 6) / 3);
    const len = 14 + ((v * 7 + Math.round(seed * 13)) % 24);
    p.rect(vx, top + 16, 1, len, darken(c, 0.75));
    p.set(vx + 1, top + 16 + len - 2, lighten(c, 0.2));
  }
}

function derrick(p: Pix, x: number, ground: number): void {
  const c = 0x3a3440;
  p.line(x, ground, x + 6, ground - 40, c);
  p.line(x + 12, ground, x + 6, ground - 40, c);
  for (let y = ground - 8; y > ground - 38; y -= 8) p.line(x + 1, y, x + 11, y - 4, c);
  p.rect(x + 4, ground - 44, 5, 4, 0xaa3a3a);
}

function crane(p: Pix, x: number, ground: number): void {
  const c = 0xe0a03a;
  p.rect(x, ground - 70, 3, 70, c);
  p.rect(x + 14, ground - 70, 3, 70, c);
  for (let y = ground - 66; y < ground; y += 10) p.line(x + 2, y, x + 14, y + 8, darken(c, 0.8));
  p.rect(x - 24, ground - 74, 64, 4, c);
  p.rect(x + 10, ground - 82, 8, 8, darken(c, 0.8));
  p.rect(x - 18, ground - 70, 1, 22, 0x3a3440); // cable
  p.rect(x - 22, ground - 48, 9, 4, 0x3a7ac0);
}

function acacia(p: Pix, x: number, ground: number, c: number): void {
  const t = darken(c, 0.7);
  p.rect(x, ground - 26, 2, 26, t);
  p.line(x + 1, ground - 26, x - 8, ground - 36, t);
  p.line(x + 1, ground - 24, x + 10, ground - 36, t);
  p.ellipseShaded(x + 1, ground - 40, 22, 5, 0x5a7a2a);
  p.rect(x - 18, ground - 38, 38, 2, darken(0x5a7a2a, 0.8));
}

function baobab(p: Pix, x: number, ground: number, c: number): void {
  p.shaded(x - 8, ground - 44, 16, 44, c);
  p.rect(x - 10, ground - 6, 20, 6, c);
  for (let k = 0; k < 6; k++) p.line(x, ground - 44, x - 14 + k * 6, ground - 56 - (k % 2) * 4, darken(c, 0.85));
  for (let k = 0; k < 6; k++) p.ellipse(x - 14 + k * 6, ground - 57 - (k % 2) * 4, 3, 2, 0x5a7a2a);
}

function hut(p: Pix, x: number, ground: number, library: boolean): void {
  const wall = library ? 0xe0c08a : 0xc8905a;
  p.shaded(x - 12, ground - 16, 24, 16, wall);
  for (let k = 0; k < 14; k++) p.rect(x - 15 + k, ground - 16 - k, 30 - k * 2, 1, k % 3 ? 0xb0904a : 0x8a6a30); // straw roof
  p.rect(x - 3, ground - 9, 6, 9, 0x4a2a1a);
  if (library) {
    // the library: a book sign over the door
    p.rect(x - 4, ground - 14, 8, 4, 0x3f7ae0);
    p.rect(x, ground - 14, 1, 4, 0xffffff);
  }
}

function palm(p: Pix, x: number, ground: number): void {
  const t = 0x8a6a3a;
  for (let y = 0; y < 40; y++) p.rect(x + Math.round(Math.sin(y / 14) * 3), ground - y, 3, 1, y % 4 ? t : darken(t, 0.8));
  const tx = x + Math.round(Math.sin(40 / 14) * 3) + 1;
  const ty = ground - 40;
  const leaf = 0x3f9a3a;
  for (const [dx, dy] of [[-12, 6], [12, 6], [-9, -4], [9, -4], [0, -8]]) p.line(tx, ty, tx + dx, ty + dy, leaf);
  for (const [dx, dy] of [[-12, 6], [12, 6]]) p.line(tx, ty + 1, tx + dx, ty + dy + 1, darken(leaf, 0.8));
  p.ellipse(tx, ty + 2, 2, 2, 0x6a4a2a);
}

/** Mirrors the rows above the water line y into the water below it, tinted and broken into ripples. */
function reflect(p: Pix, y0: number, yw: number, water: number, amount: number): void {
  for (let y = y0; y < yw; y++) {
    const ty = yw + (yw - 1 - y);
    for (let x = 0; x < p.w; x++) {
      const c = p.get(x, y);
      if (c === EMPTY) continue;
      if ((x + ty) % 2 === 0 || ty - yw < 6) p.set(x, ty, mix(c, water, amount));
    }
  }
}

/** Rainforest giant: a slim trunk with flared buttress roots, a flat crown and lianas hanging from it. */
function rainTree(p: Pix, x: number, base: number, h: number, c: number, seed: number): void {
  const top = base - h;
  const bark = darken(c, 0.5);
  for (let k = 0; k <= 20; k++) {
    const w = Math.round(9 * (1 - k / 20) ** 2);
    p.rect(x - w, base + 5 - k, w, 1, lighten(bark, 0.12)); // the roots on the lit side
    p.rect(x + 6, base + 5 - k, w, 1, darken(bark, 0.8));
  }
  p.rect(x, top + 14, 7, h - 9, bark);
  p.rect(x, top + 14, 2, h - 9, lighten(bark, 0.2));
  p.rect(x + 6, top + 14, 1, h - 9, darken(bark, 0.75));
  const w = 18 + Math.round(seed * 10);
  // a crown of lumps at different heights, held by two forks
  p.line(x + 3, top + 18, x + 3 - w * 0.6, top + 12, bark);
  p.line(x + 4, top + 18, x + 4 + w * 0.6, top + 13, bark);
  p.ellipseShaded(x + 3 - w * 0.65, top + 11, w * 0.45, 6, darken(c, 0.9));
  p.ellipseShaded(x + 4 + w * 0.7, top + 13, w * 0.4, 6, lighten(c, 0.06));
  p.ellipseShaded(x + 4 + w * 0.2, top + 3, w * 0.55, 6, lighten(c, 0.1));
  p.ellipseShaded(x + 3 - w * 0.25, top + 6, w * 0.7, 8, c);
  p.ellipseShaded(x + 4, top + 10, w * 0.6, 5, darken(c, 0.85));
  for (let v = 0; v < 6; v++) {
    const vx = Math.round(x + 3 - w * 0.9 + (v * (w * 1.8)) / 5);
    const len = 16 + ((v * 11 + Math.round(seed * 17)) % 34);
    for (let t = 0; t < len; t++) p.set(vx + Math.round(Math.sin(t / 4 + v) * 1.2), top + 13 + t, t % 6 === 5 ? lighten(c, 0.25) : darken(c, 0.7));
    p.ellipse(vx, top + 13 + len, 1.5, 1.5, lighten(c, 0.2));
  }
}

/** A bulldozer in a clearing, its blade towards the forest. */
function dozer(p: Pix, x: number, ground: number): void {
  const y = 0xd8a030;
  p.ellipse(x + 13, ground - 3, 14, 3.5, 0x2a2a32); // the track
  for (const wx of [x + 4, x + 13, x + 22]) p.ellipse(wx, ground - 3, 2, 2, 0x5a5a66);
  p.shaded(x + 4, ground - 14, 20, 8, y);
  p.shaded(x + 12, ground - 24, 10, 10, y);
  p.rect(x + 14, ground - 22, 6, 5, 0x3a4a5a);
  p.rect(x + 14, ground - 22, 2, 5, 0x7a9ab0);
  p.rect(x + 7, ground - 22, 2, 8, 0x3a3a44); // exhaust
  p.line(x + 22, ground - 8, x + 30, ground - 7, 0x6a6a76);
  p.shaded(x + 29, ground - 15, 4, 14, 0x8a8a96); // the blade
}

function stump(p: Pix, x: number, ground: number, w: number, h: number, c: number): void {
  p.shaded(x, ground - h, w, h + 3, c);
  p.ellipse(x + w / 2 - 0.5, ground - h, w / 2, 1.6, lighten(c, 0.5));
  p.ellipse(x + w / 2 - 0.5, ground - h, w / 4, 0.8, darken(lighten(c, 0.5), 0.8));
}

/** A column of smoke that widens as it rises and drifts to the left with the wind. */
function plume(p: Pix, x: number, y: number, n: number, c: number): void {
  for (let i = n - 1; i >= 0; i--) {
    const t = i / n;
    const rr = 3 + i * 0.55 + Math.sin(i * 2.1) * 1.2;
    const col = mix(c, 0xe8e6f0, t * 0.65);
    const cx = x - t * 40 - t * t * 20 + Math.sin(i * 1.7) * 2;
    const cy = y - i * 5.5;
    p.ellipse(cx, cy, rr, rr * 0.8, darken(col, 0.85));
    p.ellipse(cx - 1, cy - 1, rr - 1.5, rr * 0.8 - 1.5, col);
  }
}

/** Lattice pylon carrying wires. */
function pylon(p: Pix, x: number, ground: number, h: number, c: number): void {
  p.line(x, ground, x + 4, ground - h, c);
  p.line(x + 10, ground, x + 6, ground - h, c);
  for (let y = ground - 6; y > ground - h + 4; y -= 8) {
    p.line(x + 1 + (ground - y) * 0.04, y, x + 9 - (ground - y) * 0.04, y - 6, c);
    p.line(x + 9 - (ground - y) * 0.04, y, x + 1 + (ground - y) * 0.04, y - 6, c);
  }
  p.rect(x - 2, ground - h + 8, 14, 1, c);
  p.rect(x + 1, ground - h + 15, 8, 1, c);
}

function willow(p: Pix, x: number, ground: number, h: number, c: number): void {
  const bark = darken(c, 0.5);
  for (let t = 0; t < h; t++) p.rect(x + Math.round(-t * 0.12 + Math.sin(t / 9)), ground - t, t > h * 0.6 ? 3 : 4, 1, t % 5 ? bark : darken(bark, 0.8));
  const tx = x - h * 0.12 + 2;
  p.ellipseShaded(tx - 7, ground - h + 2, 9, 7, darken(c, 0.9));
  p.ellipseShaded(tx + 8, ground - h + 2, 9, 7, lighten(c, 0.05));
  p.ellipseShaded(tx, ground - h - 2, 12, 8, c);
  for (let i = 0; i < 22; i++) {
    const fx = tx - 19 + i * 1.8;
    const len = 18 + ((i * 7) % 5) * 5 - Math.abs(i - 11) * 0.5;
    for (let t = 0; t < len; t++) p.set(fx - t * 0.12, ground - h + 4 + t, i % 2 ? darken(c, 0.85) : t > len - 3 ? lighten(c, 0.25) : c);
  }
}

/** Reeds bent to the left by the wind; some carry a brown cattail head. */
function reeds(p: Pix, x: number, ground: number, h: number, c: number, r: () => number): void {
  for (let i = 0; i < 8; i++) {
    const bh = h * (0.55 + r() * 0.45);
    const bx = x + i * 1.5;
    const bend = 3 + r() * 5;
    let tx = bx;
    let ty = ground;
    for (let t = 0; t < bh; t++) {
      tx = bx - bend * (t / bh) ** 2;
      ty = ground - t;
      p.set(tx, ty, i % 3 === 0 ? lighten(c, 0.2) : i % 2 ? c : darken(c, 0.8));
    }
    if (i % 3 === 1) p.rect(tx - 1, ty - 1, 2, 5, 0x6a4a2a);
  }
}

/** Iceberg: lit faces on the left, shade on the right, and a dim, pale part under the water. */
function iceberg(p: Pix, x: number, hy: number, w: number, h: number, c: number, r: () => number, sea: number): void {
  const n = 5 + Math.floor(r() * 3);
  const pts: [number, number][] = [[0, 0]];
  for (let i = 1; i <= n; i++) pts.push([Math.round(((i + (r() - 0.5) * 0.7) * w) / (n + 1)), Math.round(h * (0.25 + r() * 0.75) * (i === 1 || i === n ? 0.6 : 1))]);
  pts.push([w, 0]);
  const top = (i: number): number => {
    for (let k = 0; k < pts.length - 1; k++)
      if (i <= pts[k + 1][0]) {
        const [x0, y0] = pts[k];
        const [x1, y1] = pts[k + 1];
        return y0 + ((y1 - y0) * (i - x0)) / Math.max(1, x1 - x0);
      }
    return 0;
  };
  for (let i = 0; i <= w; i++) {
    const t = Math.round(top(i));
    const tn = Math.round(top(i + 2));
    const lit = tn > t ? lighten(c, 0.28) : tn < t ? darken(c, 0.8) : c;
    p.rect(x + i, hy - t, 1, t, lit);
    p.set(x + i, hy - t, tn >= t ? 0xffffff : lighten(c, 0.5));
    const d = Math.round(t * 0.5);
    for (let y = 0; y < d; y++) if ((i + y) % 2 === 0 || y < 3) p.set(x + i, hy + y, mix(sea, c, 0.55 - (y / d) * 0.4));
  }
  for (const [px, py] of pts.slice(1, -1)) p.line(x + px, hy - py, x + px + 2, hy - py * 0.25, darken(c, 0.78));
}

/** A shard of ice: a lit left face and a shaded right face. */
function shard(p: Pix, x: number, ground: number, w: number, h: number, lean: number, c: number): void {
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const l = Math.round(x + lean * t);
    const rr = Math.round(x + w + (lean - w) * t);
    const m = Math.round((l + rr) / 2);
    p.rect(l, ground - y, m - l, 1, lighten(c, 0.35));
    p.rect(m, ground - y, rr - m, 1, darken(c, 0.82));
  }
  p.set(Math.round(x + lean), ground - h, 0xffffff);
}

/** A palm bent to the left by the storm, its fronds streaming in the wind. */
function bentPalm(p: Pix, x: number, ground: number, len: number, lean: number, leaf: number, v = 0): { x: number; y: number } {
  const trunk = 0x8a6a3a;
  let tx = x;
  let ty = ground;
  // no two alike: each bends, fans out and droops in its own way (`v`)
  const bend = 1.4 + (v % 3) * 0.35;
  for (let t = 0; t < len; t++) {
    tx = x - lean * (t / len) ** bend;
    ty = ground - t;
    const w = t < 3 ? 5 : t < len * 0.55 ? 4 : 3;
    p.rect(tx - (w - 3), ty, w, 1, t % 4 ? trunk : darken(trunk, 0.7)); // ringed, thicker at the foot
    p.set(tx - (w - 3), ty, lighten(trunk, 0.2));
  }
  const cx = tx + 1;
  const cy = ty;
  const r = rng(31 + v * 17);
  const n = 6 + (v % 3);
  for (let i = 0; i < n; i++) {
    // a fan from up-right, over the top, to down-left; the wind sweeps every frond to the left
    const a0 = 0.5 + (i / (n - 1)) * 3.0 + (r() - 0.5) * 0.3;
    const L = 12 + r() * 9 + (a0 > 1.4 ? 4 : 0);
    let fx = cx;
    let fy = cy;
    for (let u = 0; u < L; u++) {
      const a = a0 + (u / L) * (3.7 - a0) * 0.55;
      fx += Math.cos(a);
      fy -= Math.sin(a) * 0.9;
      p.set(fx, fy, lighten(leaf, 0.12));
      const hang = 1 + Math.round(3.4 * Math.sin((u / L) * Math.PI) ** 0.8); // leaflets hanging from the rib
      for (let k = 1; k <= hang; k++) if ((u + k) % 3 !== 2 || k === 1) p.set(fx - k * 0.3, fy + k, k === hang ? darken(leaf, 0.7) : leaf);
    }
  }
  p.ellipse(cx, cy + 1, 2, 2, 0x6a4a2a);
  if (v % 2) for (const dx of [-2, 2]) p.ellipse(cx + dx, cy + 4, 1.4, 1.4, 0x4a3220); // coconuts
  return { x: cx, y: cy };
}

/** A house on stilts: planks, a thatched gable roof, a warm lit window and a ladder. */
function stiltHouse(p: Pix, x: number, py: number): void {
  const wood = 0xb8864a;
  for (const sx of [2, 17, 32]) p.rect(x + sx, py + 3, 2, 22, 0x5a4026);
  p.line(x + 3, py + 8, x + 18, py + 22, 0x5a4026);
  p.line(x + 18, py + 8, x + 3, py + 22, 0x5a4026);
  p.shaded(x - 2, py, 40, 3, 0x9a6a3a);
  p.shaded(x + 3, py - 15, 30, 15, wood);
  for (let i = 5; i < 33; i += 4) p.rect(x + i, py - 14, 1, 14, darken(wood, 0.8));
  p.rect(x + 8, py - 11, 6, 6, 0xffd070);
  p.rect(x + 8, py - 11, 1, 6, 0xfff0b0);
  p.rect(x + 22, py - 9, 5, 9, 0x4a2a1a);
  for (let k = 0; k < 13; k++) p.rect(x - 1 + k, py - 15 - k, 38 - k * 2, 1, k % 3 ? 0xb0904a : 0x8a6a30);
  p.line(x + 38, py + 3, x + 44, py + 25, 0x6a4a2a); // ladder
  p.line(x + 41, py + 3, x + 47, py + 25, 0x6a4a2a);
  for (let y = py + 7; y < py + 24; y += 4) p.line(x + 38 + (y - py) * 0.27, y, x + 41 + (y - py) * 0.27, y, 0x6a4a2a);
}

/** A mangrove: a low, wide crown held up by arching stilt roots that walk into the water. */
function mangrove(p: Pix, x: number, ground: number, c: number): void {
  const bark = darken(c, 0.5);
  for (const [dx, bow] of [[-15, 3], [-10, 2], [-5, 1], [5, 1], [10, 2], [15, 3]] as [number, number][])
    for (let t = 0; t <= 16; t++) {
      const a = t / 16;
      p.set(x + dx * a + (dx < 0 ? -1 : 1) * Math.sin(a * Math.PI) * bow, ground - 13 + a * 16, a > 0.7 ? lighten(bark, 0.2) : bark);
    }
  p.rect(x - 1, ground - 20, 3, 8, bark);
  p.ellipseShaded(x - 7, ground - 17, 9, 6, darken(c, 0.88));
  p.ellipseShaded(x + 8, ground - 18, 8, 6, lighten(c, 0.05));
  p.ellipseShaded(x, ground - 23, 11, 7, c);
}

/** Branching coral that grows in forks. */
function staghorn(p: Pix, x: number, ground: number, h: number, c: number, r: () => number): void {
  const grow = (x0: number, y0: number, ang: number, len: number, d: number): void => {
    if (len < 3 || d > 3) return;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    p.line(x0, y0, x1, y1, c);
    p.line(x0 - 1, y0, x1 - 1, y1, lighten(c, 0.2));
    grow(x1, y1, ang - 0.55 - r() * 0.3, len * 0.72, d + 1);
    grow(x1, y1, ang + 0.55 + r() * 0.3, len * 0.72, d + 1);
    if (d < 2) grow(x1, y1, ang + (r() - 0.5) * 0.3, len * 0.78, d + 1);
  };
  grow(x, ground, -Math.PI / 2 + (r() - 0.5) * 0.3, h * 0.42, 0);
  p.ellipse(x, ground, 3, 1.5, darken(c, 0.75));
}

/** A sea fan, leaning with the current to the left. */
function seaFan(p: Pix, x: number, ground: number, h: number, c: number): void {
  p.rect(x, ground - 5, 1, 5, darken(c, 0.6));
  for (let a = -1.1; a <= 1.1; a += 0.1) {
    const len = h * (0.75 + 0.25 * Math.cos(a * 1.3));
    p.line(x, ground - 5, x + Math.sin(a) * len * 0.6 - len * 0.18, ground - 5 - Math.cos(a) * len, a < 0 ? c : darken(c, 0.88));
  }
  for (const k of [0.45, 0.75])
    for (let a = -0.9; a <= 0.9; a += 0.1) p.set(x + Math.sin(a) * h * 0.6 * k - h * k * 0.18, ground - 5 - Math.cos(a) * h * k, lighten(c, 0.3));
}

function seagrass(p: Pix, x: number, ground: number, len: number, c: number): void {
  for (let t = 0; t < len; t++) p.rect(x - Math.round(Math.sin(t / 5) * 1.5) - t * 0.1, ground - t, 2, 1, t % 7 === 6 ? lighten(c, 0.2) : c);
}

function brainCoral(p: Pix, x: number, ground: number, rx: number, ry: number, c: number): void {
  p.ellipseShaded(x, ground - ry * 0.6, rx, ry, c);
  for (let a = 0; a < 6; a++) for (let t = -rx + 2; t < rx - 2; t++) if ((t + a * 2) % 4 === 0) p.set(x + t, ground - ry * 0.6 - ry * 0.5 + a * (ry / 4), darken(c, 0.78));
}

/** Hyperbolic cooling tower, lit on the left, with a rim and a few green stains. */
function coolingTower(p: Pix, x: number, base: number, h: number, w0: number, w1: number, c: number): void {
  const k = (w0 - w1) / 0.3844;
  for (let y = 0; y < h; y++) {
    const t = y / h;
    const half = Math.round(w1 + k * (t - 0.62) ** 2);
    p.rect(x - half, base - y, half * 2, 1, c);
    p.rect(x - half, base - y, Math.max(2, Math.round(half * 0.4)), 1, lighten(c, 0.18));
    p.rect(x + half - Math.max(2, Math.round(half * 0.35)), base - y, Math.max(2, Math.round(half * 0.35)), 1, darken(c, 0.8));
    if (y % 9 === 0) p.rect(x - half, base - y, half * 2, 1, darken(c, 0.9));
  }
  const topHalf = Math.round(w1 + k * 0.1444);
  p.rect(x - topHalf, base - h, topHalf * 2, 2, darken(c, 0.7));
  p.ellipse(x - 3, base - h, 3, 1.5, 0x4a7a4a);
  p.ellipse(x + topHalf - 4, base - h, 2, 1.2, 0x5a9a4a);
}

/**
 * A shell of a building taken over by nature: broken roofline, empty windows, ivy hanging from the top,
 * and a tree growing out of the roof.
 */
function ruinBlock(p: Pix, x: number, ground: number, w: number, h: number, c: number, green: number, r: () => number): void {
  const tops: number[] = [];
  let i = 0;
  while (i < w) {
    const seg = 4 + Math.floor(r() * 6);
    const cut = r() < 0.55 ? Math.floor(r() * 16) : 0;
    for (let k = 0; k < seg && i < w; k++, i++) tops.push(h - cut + (k === 0 && cut ? -2 : 0));
  }
  for (let j = 0; j < w; j++) {
    const hh = tops[j];
    p.rect(x + j, ground - hh, 1, hh + 4, j < 3 ? lighten(c, 0.12) : j > w - 4 ? darken(c, 0.82) : c);
    p.set(x + j, ground - hh, lighten(c, 0.28));
  }
  for (let wy = ground - 14; wy > ground - h + 6; wy -= 14)
    for (let wx = 5; wx < w - 6; wx += 9) {
      if (tops[wx] < ground - wy + 8 || r() < 0.12) continue;
      p.rect(x + wx, wy - 3, 4, 7, darken(c, 0.4));
      p.rect(x + wx, wy - 3, 4, 1, lighten(c, 0.1));
    }
  // ivy: drapes from the top and patches on the wall
  for (let k = 0; k < Math.max(2, w / 7); k++) {
    const vx = 2 + Math.floor(r() * (w - 4));
    const len = 10 + Math.floor(r() * 36);
    for (let t = 0; t < len; t++) {
      const sx = x + vx + Math.round(Math.sin(t / 5 + k));
      p.rect(sx, ground - tops[Math.min(w - 1, vx)] + t, 2, 1, t % 4 === 1 ? lighten(green, 0.25) : green);
    }
  }
  for (let k = 0; k < 3; k++) p.ellipseShaded(x + 4 + r() * (w - 8), ground - 6 - r() * (h - 14), 4 + r() * 4, 3 + r() * 3, darken(green, 0.9));
  // a tree that grew through the roof
  const tj = Math.floor(w * (0.25 + r() * 0.5));
  const ty = ground - tops[tj];
  p.rect(x + tj, ty - 14, 2, 15, 0x4a3a2a);
  p.ellipseShaded(x + tj + 1, ty - 16, 9 + r() * 4, 6, green);
  p.ellipseShaded(x + tj - 6, ty - 11, 5, 4, darken(green, 0.88));
}

/** A satellite: a small body, two solar panels with a grid, and a glint. */
function satellite(p: Pix, x: number, y: number, s: number, c: number): void {
  const panel = 0x3a6ad0;
  for (const dir of [-1, 1]) {
    const px = dir < 0 ? x - 7 * s : x + 3 * s;
    p.rect(px, y - 1, 4 * s, 3 * s, panel);
    p.rect(px, y - 1, 4 * s, 1, lighten(panel, 0.4));
    for (let g = 1; g < 4 * s; g += 2) p.rect(px + g, y - 1, 1, 3 * s, darken(panel, 0.7));
    p.rect(dir < 0 ? x - 3 * s : x + 2 * s, y, s, 1, c);
  }
  p.shaded(x - 2 * s, y - s, 5 * s, 3 * s, c, lighten(c, 0.4));
  p.set(x, y - s - 2, 0xffffff);
  p.set(x - 2 * s, y - s, 0xffffff);
}

/** A small asteroid: lumpy, cratered, with crystals growing from its upper side. */
function asteroid(p: Pix, x: number, y: number, rx: number, ry: number, c: number, accent: number, r: () => number): void {
  p.ellipseShaded(x + rx * 0.5, y - ry * 0.2, rx * 0.6, ry * 0.8, lighten(c, 0.03));
  p.ellipseShaded(x - rx * 0.5, y + ry * 0.3, rx * 0.6, ry * 0.65, darken(c, 0.95));
  p.ellipseShaded(x, y, rx, ry, c);
  if (rx > 8) {
    const cx = x + (r() - 0.3) * rx * 0.6;
    const cy = y + (r() - 0.2) * ry * 0.5;
    p.ellipse(cx, cy, rx * 0.3, ry * 0.2, darken(c, 0.8));
    p.line(cx - rx * 0.2, cy + ry * 0.22, cx + rx * 0.2, cy + ry * 0.22, lighten(c, 0.25));
  }
  const n = rx > 8 ? 3 : 1;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI * (0.25 + 0.5 * r()) - 0.3;
    const ex = x + Math.cos(a) * rx * 0.9;
    const ey = y + Math.sin(a) * ry * 0.9;
    const len = 4 + Math.floor(r() * 5);
    p.line(ex, ey, ex + Math.cos(a) * len, ey + Math.sin(a) * len, k % 2 ? 0xc89aff : accent);
    p.line(ex + 1, ey, ex + 1 + Math.cos(a) * (len - 1), ey + Math.sin(a) * (len - 1), darken(accent, 0.7));
    p.set(ex + Math.cos(a) * len, ey + Math.sin(a) * len, 0xffffff);
  }
}

/* ---------- Living magic: spells, carpet, rain, bees, trees, heat ---------- */

/** People who can ride the carpet with you, and the carpet length for n of them. */
export const CARPET_SEATS = 8;
export const CARPET_SEAT = 13;
export const carpetLen = (n: number): number => 26 + n * CARPET_SEAT;

function makeMagic(scene: Phaser.Scene): void {
  // spell icons, 14x14: spark, rain, sprout, carpet, swarm, voice, ... and at the end the nature spells
  const icon = () => new Pix(14, 14);
  const spark = icon();
  spark.rect(6, 1, 2, 12, 0x9ff3ff);
  spark.rect(1, 6, 12, 2, 0x9ff3ff);
  spark.rect(4, 4, 6, 6, 0xffffff);
  spark.rect(3, 3, 1, 1, 0x9ff3ff);
  spark.rect(10, 10, 1, 1, 0x9ff3ff);
  const rain = icon();
  rain.ellipseShaded(7, 5, 6, 3.5, 0xd8e8ff);
  for (const [x, y] of [[3, 10], [7, 11], [11, 10], [5, 13], [9, 13]]) rain.rect(x, y, 1, 2, 0x4aa8ff);
  const sprout = icon();
  sprout.rect(6, 6, 2, 8, 0x3f9a3a);
  sprout.ellipseShaded(4, 5, 3.5, 2.5, 0x7ee05a);
  sprout.ellipseShaded(10, 3, 3.5, 2.5, 0x7ee05a);
  const carpet = icon();
  carpet.rect(1, 6, 12, 4, 0xd8386a);
  carpet.rect(1, 7, 12, 2, 0xffc93c);
  for (let x = 2; x < 13; x += 3) carpet.set(x, 7, 0x6a2a8a);
  carpet.rect(0, 10, 1, 2, 0xffc93c);
  carpet.rect(13, 10, 1, 2, 0xffc93c);
  const bee = icon();
  bee.ellipseShaded(7, 8, 5, 3.5, 0xffd23f);
  bee.rect(5, 5, 1, 7, 0x2a2030);
  bee.rect(8, 5, 1, 7, 0x2a2030);
  bee.ellipse(5, 3, 2.5, 2, 0xe8f8ff);
  bee.ellipse(9, 3, 2.5, 2, 0xe8f8ff);
  const voice = icon();
  voice.ellipseShaded(5, 7, 3, 4, 0xff9ad5);
  for (const r of [5, 8]) for (let a = -0.8; a <= 0.8; a += 0.2) voice.set(5 + Math.cos(a) * r, 7 + Math.sin(a) * r, 0xffd0ec);
  const lantern = icon();
  lantern.rect(5, 1, 4, 1, 0x6a5a3a);
  lantern.rect(4, 2, 6, 1, 0x8a7a5a);
  lantern.shaded(4, 3, 6, 8, 0xffe27a);
  lantern.rect(6, 5, 2, 4, 0xffffff);
  lantern.rect(3, 11, 8, 2, 0x8a7a5a);
  // Transform: a gear that becomes a leaf
  const transform = icon();
  transform.ellipseShaded(5, 7, 4, 4, 0x9a9aa8);
  for (const [x, y] of [[5, 2], [1, 7], [5, 12], [8, 4], [8, 10], [2, 4], [2, 10]]) transform.rect(x - 1 + (x > 5 ? 0 : 0), y - 1, 2, 2, 0x9a9aa8);
  transform.ellipse(5, 7, 1.5, 1.5, 0x5a5a68);
  transform.ellipseShaded(10, 6, 3.5, 5, 0x7ee05a);
  transform.line(10, 2, 10, 12, 0x3f9a3a);
  // Balance: a beam that takes from the full side and gives to the empty one
  const balance = icon();
  balance.rect(6, 2, 2, 11, 0xd8c8a0);
  balance.rect(4, 12, 6, 2, 0xb0a080);
  balance.line(1, 6, 12, 4, 0xffe27a);
  balance.rect(0, 7, 4, 2, 0xffd23f);
  balance.rect(10, 5, 4, 2, 0xffd23f);
  balance.rect(1, 5, 2, 2, 0xff6f5a);
  balance.rect(11, 3, 2, 2, 0x7ee05a);
  // Together: three people side by side, hand in hand
  const together = icon();
  for (const [x, c] of [[2, 0xff8fc8], [7, 0x7ad7ff], [12, 0xffd23f]] as [number, number][]) {
    together.ellipse(x, 4, 1.6, 1.6, 0xffe0c0);
    together.rect(x - 1, 6, 3, 5, c);
    together.rect(x - 1, 11, 1, 2, 0x4a3a5a);
    together.rect(x + 1, 11, 1, 2, 0x4a3a5a);
  }
  together.rect(3, 8, 3, 1, 0xffe0c0);
  together.rect(8, 8, 3, 1, 0xffe0c0);
  // Current: a wave that curls forward
  const current = icon();
  for (let x = 0; x < 14; x++) current.rect(x, 9 + Math.round(Math.sin(x / 2.2) * 1.5), 1, 3, 0x3a9ad0);
  current.ellipse(8, 6, 4, 3.5, 0x5ad0f0);
  current.ellipse(7, 7, 2, 1.8, 0xbff0ff);
  current.rect(1, 4, 3, 1, 0xbff0ff);
  current.rect(0, 7, 2, 1, 0xbff0ff);
  // Liana: a vine with leaves hanging from a branch
  const liana = icon();
  liana.rect(0, 1, 14, 2, 0x7a5a3a);
  liana.rect(0, 1, 14, 1, 0x9a7a4a);
  for (let y = 3; y < 13; y++) liana.set(7 + Math.round(Math.sin(y / 1.8) * 1.2), y, 0x3f9a3a);
  liana.set(2, 3, 0x3f9a3a);
  liana.set(2, 4, 0x3f9a3a);
  liana.set(11, 3, 0x3f9a3a);
  liana.set(11, 4, 0x3f9a3a);
  for (const [x, y] of [[4, 6], [10, 8], [4, 10], [10, 12], [2, 5], [11, 5]]) liana.ellipseShaded(x, y, 2.4, 1.6, 0x7ee05a);
  // Ninfea: a water-lily leaf with a pink flower on blue water
  const lily = icon();
  lily.rect(0, 9, 14, 5, 0x3a9ad0);
  for (const x of [1, 6, 11]) lily.rect(x, 12, 3, 1, 0x7ad0f0);
  lily.ellipseShaded(7, 9, 6, 2.5, 0x3fb05a);
  lily.set(12, 9, 0x3a9ad0);
  lily.set(11, 9, 0x3a9ad0);
  lily.ellipseShaded(4, 5, 1.6, 2.6, 0xff8fc8);
  lily.ellipseShaded(10, 5, 1.6, 2.6, 0xff8fc8);
  lily.ellipseShaded(7, 4, 2, 3, 0xffb0dc);
  lily.rect(6, 6, 2, 2, 0xffe066);
  // Brezza: a soft swirl of wind blowing to the left, carrying a leaf
  const breeze = icon();
  for (let x = 6; x <= 13; x++) breeze.set(x, 3 + Math.round(Math.sin(x / 2) * 0.6), 0xe8f6ff);
  for (const [x, y] of [[5, 4], [4, 5], [4, 6], [5, 7]]) breeze.set(x, y, 0xe8f6ff); // a curl at the head of the gust
  for (let x = 2; x <= 12; x++) breeze.set(x, 9 + Math.round(Math.sin(x / 2 + 1) * 0.6), 0xe8f6ff);
  for (const [x, y] of [[1, 8], [1, 7], [2, 6]]) breeze.set(x, y, 0xe8f6ff);
  for (let x = 8; x <= 13; x++) breeze.set(x, 12, 0x9ad0f0);
  breeze.ellipseShaded(8, 6, 2.2, 1.2, 0x7ee05a);
  breeze.line(10, 7, 11, 8, 0x3f9a3a);
  // Radice: a small tree whose glowing roots spread below the ground
  const root = icon();
  root.rect(6, 5, 2, 4, 0x7a5a3a);
  root.ellipseShaded(7, 3, 4.5, 3, 0x5ad05a);
  root.rect(0, 9, 14, 1, 0x6a4a32);
  root.line(7, 10, 7, 13, 0xffd23f);
  root.line(6, 10, 3, 12, 0xffd23f);
  root.line(3, 12, 2, 13, 0xffd23f);
  root.line(8, 10, 11, 12, 0xffd23f);
  root.line(11, 12, 12, 13, 0xffd23f);
  for (const [x, y] of [[7, 13], [2, 13], [12, 13]]) root.set(x, y, 0xfff6c0);
  // Brina: an ice crystal, pale blue
  const frost = icon();
  for (let k = 0; k < 6; k++) {
    const ang = (k * Math.PI) / 3;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    frost.line(7, 7, 7 + dx * 6, 7 + dy * 6, 0xbfe6ff);
    for (const t of [3, 4.5]) for (const s2 of [-1, 1]) frost.set(7 + dx * t - dy * s2 * 1.4, 7 + dy * t + dx * s2 * 1.4, 0xe8f6ff);
    frost.set(7 + dx * 6, 7 + dy * 6, 0xffffff);
  }
  frost.ellipse(7, 7, 1.5, 1.5, 0xffffff);
  // Mangrovia: a small mangrove on arching stilt roots in water
  const mangrove2 = icon();
  mangrove2.rect(0, 10, 14, 4, 0x3a9ad0);
  mangrove2.rect(1, 12, 3, 1, 0x7ad0f0);
  mangrove2.rect(9, 13, 3, 1, 0x7ad0f0);
  mangrove2.rect(6, 4, 2, 4, 0x7a5a3a);
  mangrove2.ellipseShaded(7, 3, 5, 3, 0x3f9a3a);
  for (const [dx, bow] of [[-6, 1], [-3, 1], [3, 1], [6, 1]] as [number, number][])
    for (let t = 0; t <= 6; t++) mangrove2.set(7 + dx * (t / 6) + Math.sign(dx) * Math.sin((t / 6) * Math.PI) * bow, 7 + t * 0.95, 0x9a7a4a);
  // Brace: a warm ember with a small flame leaning to the left
  const brace = icon();
  brace.ellipse(7, 11, 5, 2, 0x5a3a2a);
  brace.ellipse(7, 10, 3.5, 1.5, 0xff7a2a);
  brace.ellipse(6, 6, 3, 4.5, 0xff7a2a);
  brace.ellipse(6, 7, 2, 3, 0xffc83a);
  brace.set(5, 1, 0xff9a3a);
  brace.set(6, 8, 0xfff6c0);
  brace.set(7, 9, 0xfff6c0);
  brace.set(11, 4, 0xffc83a);
  brace.set(2, 5, 0xffc83a);
  const all = [spark, rain, sprout, carpet, bee, voice, lantern, transform, balance, together, current, liana, lily, breeze, root, frost, mangrove2, brace];
  for (const p of all) p.outline(0.4);
  addSheet(scene, 'spellIcons', all);

  // flying carpet, 2 frames of a gentle wave; it grows longer for every person riding with you
  const rug = (ph: number, len: number) => {
    const p = new Pix(len + 4, 9);
    for (let x = 0; x < len; x++) {
      const y = 2 + Math.round(Math.sin(x / 4 + ph) * 1);
      p.rect(x + 2, y, 1, 4, 0xd8386a);
      p.set(x + 2, y + 1, 0xffc93c);
      p.set(x + 2, y + 2, x % 4 === 0 ? 0x6a2a8a : 0xffc93c);
      p.set(x + 2, y + 3, darken(0xd8386a, 0.75));
    }
    for (const x of [0, 1, len + 2, len + 3]) p.set(x, 4 + Math.round(Math.sin(x + ph)), 0xffe27a); // tassels
    p.outline(0.45);
    return p;
  };
  for (let n = 0; n <= CARPET_SEATS; n++) addSheet(scene, `carpet${n}`, [rug(0, carpetLen(n)), rug(Math.PI, carpetLen(n))]);

  // heat shimmer over hot asphalt (tileable)
  const heat = new Pix(16, 12);
  for (let x = 0; x < 16; x++) {
    const y = 4 + Math.round(Math.sin(x / 2.5) * 2);
    heat.set(x, y, 0xffb070);
    heat.set(x, y + 4, 0xff7a4a);
  }
  addImage(scene, 'heat', heat);
}

/* ---------- Touch buttons ---------- */

/** Round pixel buttons with a lit rim and a thick base: frame 0 up, frame 1 pressed down. */
function makeTouchButtons(scene: Phaser.Scene): void {
  type Icon = (p: Pix, oy: number, c: number) => void;
  const tri = (dir: 'l' | 'r' | 'u' | 'd', cy = 15): Icon => (p, oy, c) => {
    for (let i = 0; i < 7; i++) {
      if (dir === 'l') p.rect(11 + i, cy - i + oy, 1, i * 2 + 1, c);
      if (dir === 'r') p.rect(19 - i, cy - i + oy, 1, i * 2 + 1, c);
      if (dir === 'u') p.rect(15 - i, cy - 3 + i + oy, i * 2 + 1, 1, c);
      if (dir === 'd') p.rect(15 - i, cy + 3 - i + oy, i * 2 + 1, 1, c);
    }
  };
  const icons: Record<string, [number, Icon]> = {
    left: [0x6a4fd8, tri('l')],
    right: [0x6a4fd8, tri('r')],
    up: [0x2fb6a6, tri('u')],
    down: [0x2fb6a6, tri('d')],
    jump: [0x2fb6a6, (p, oy, c) => {
      for (let i = 0; i < 6; i++) p.rect(15 - i, 8 + i + oy, i * 2 + 1, 1, c);
      p.rect(14, 14 + oy, 3, 5, c);
      p.rect(10, 21 + oy, 11, 2, c);
    }],
    // the two magic buttons are blank: the scene draws the icon of their spell on them
    magic0: [0xb48cff, () => {}],
    magic1: [0x7a8cff, () => {}],
    cycle: [0x5a4a9a, (p, oy, c) => {
      for (let a = 40; a < 330; a += 6) {
        const x = 15 + Math.cos((a * Math.PI) / 180) * 6;
        const y = 15 + Math.sin((a * Math.PI) / 180) * 6 + oy;
        p.rect(Math.round(x), Math.round(y), 2, 2, c);
      }
      p.rect(19, 10 + oy, 5, 2, c);
      p.rect(22, 10 + oy, 2, 5, c);
    }],
    carpet: [0xd8386a, (p, oy, c) => {
      for (const y of [10, 15, 20]) for (let x = 7; x < 24; x++) p.rect(x, y + Math.round(Math.sin(x * 0.8)) + oy, 1, 2, c);
    }],
    morph: [0x3f9a5a, (p, oy, c) => {
      // a paw print
      p.rect(12, 16 + oy, 7, 6, c);
      for (const [x, y] of [[9, 12], [13, 9], [17, 9], [21, 12]]) p.rect(x, y + oy, 3, 4, c);
    }],
    talk: [0xffa53c, (p, oy, c) => {
      p.rect(8, 9 + oy, 15, 10, c);
      p.rect(10, 19 + oy, 3, 2, c);
      p.rect(10, 21 + oy, 1, 1, c);
      if (c === 0xffffff) for (const x of [11, 15, 19]) p.rect(x, 13 + oy, 2, 2, 0xb06a1a);
    }],
  };
  for (const [name, [color, icon]] of Object.entries(icons)) {
    addSheet(
      scene,
      `tb_${name}`,
      [0, 1].map((f) => {
        const p = new Pix(32, 34);
        const oy = f ? 3 : 0;
        const face = f ? darken(color, 0.82) : color;
        p.ellipse(15.5, 18.5, 14, 14, darken(color, 0.45)); // the base it sinks into
        for (let y = 0; y < 34; y++)
          for (let x = 0; x < 32; x++) {
            const dx = (x - 15.5) / 14;
            const dy = (y - 15.5 - oy) / 14;
            const d = dx * dx + dy * dy;
            if (d > 1) continue;
            const rim = d > 0.74;
            p.set(x, y, rim && dy < -0.25 ? lighten(face, 0.4) : rim && dy > 0.35 ? darken(face, 0.75) : d < 0.5 && dy < -0.1 ? lighten(face, 0.1) : face);
          }
        icon(p, oy + 2, darken(color, 0.45));
        icon(p, oy + 1, 0xffffff);
        p.outline(0, 0x140c24);
        return p;
      }),
    );
  }
}

export function generateAll(scene: Phaser.Scene): void {
  makeFx(scene);
  makeTouchButtons(scene);
  makeLumi(scene);
  makeEnemies(scene);
  makeOilPool(scene);
  makeProps(scene);
  makeGrown(scene);
  makeGates(scene);
  makeHome(scene);
  makePrologue(scene);
  makeAnimals(scene);
  makeMagic(scene);
  makeAtmosphere(scene);
  makeTitleArt(scene);
  for (const th of THEMES) {
    makeTiles(scene, th);
    makeBackgrounds(scene, th);
    makeThemeAtmosphere(scene, th);
  }
}
