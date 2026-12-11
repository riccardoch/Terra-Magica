import { Pix, darken, lighten, addSheet } from './pixel';
import type { Look } from '../state';

// human tones first, then fantasy tones (green, blue, lilac, pink, grey, gold)
export const SKINS = [
  0xf6d3b3, 0xe9b48a, 0xc98b5e, 0xa0673f, 0x7a4a2c, 0x4f2f1d,
  0x7fd38a, 0x7ab8f0, 0xb89af0, 0xf59ac0, 0xa8b0c0, 0xe8c25a,
];
export const HAIR_COLORS = [
  0x2a1b14, 0x5a3420, 0x9b5a2a, 0xd88a3a, 0xefd27a, 0xe8e2da,
  0xc8342c, 0xe0569b, 0x4a7fe0, 0x8e5bd9, 0x3fc9b4, 0x7ed957,
  0xff8a1f, 0x2f3a8f, 0x1e1e2a, 0xff5ce0,
];
export const OUTFITS: [number, number][] = [
  [0x2fb6a6, 0x2b3a67], // teal / navy
  [0xff6f61, 0x3b5a8f], // coral / denim
  [0xffc93c, 0x6b4a32], // sunflower / brown
  [0x8e5bd9, 0x33313f], // violet / charcoal
  [0x5bbf4a, 0x8a7a55], // green / khaki
  [0xeeeef4, 0x46619c], // white / denim
];
export const HAIR_STYLES = 12;
export const ACCESSORIES = 5;
/** 0 none, 1 wheelchair, 2 prosthetic leg, 3 hearing aid, 4 white cane, 5 prosthetic arm. */
export const AIDS = 6;
/** Skin details: 0 none, 1 freckles, 2 vitiligo, 3 birthmark. */
export const MARKS = 4;
export const BUILDS = 2;
export const SCARF = 0xffd23f;

export const PRESETS: Look[] = [
  { preset: 0, skin: 1, hairStyle: 0, hairColor: 1, outfit: 0, accessory: 0, build: 0 },
  { preset: 1, skin: 3, hairStyle: 3, hairColor: 0, outfit: 1, accessory: 4, build: 0 },
  { preset: 2, skin: 4, hairStyle: 4, hairColor: 0, outfit: 2, accessory: 1, build: 1, aid: 1 },
  { preset: 3, skin: 0, hairStyle: 2, hairColor: 3, outfit: 3, accessory: 2, build: 0 },
];

export const FRAME_W = 24;
export const FRAME_H = 32;

/** Frame order inside every character sheet. */
export const F = { idle0: 0, idle1: 1, run0: 2, run1: 3, run2: 4, run3: 5, jump: 6, fall: 7, cast: 8, hurt: 9, runA: 10, runB: 11, apex: 12, land: 13, climb0: 14, climb1: 15, idle2: 16, idle3: 17 };

type Arm = 'down' | 'fwd' | 'back' | 'up' | 'cast';
interface Pose {
  dy: number; // body bob
  legF: [number, number]; // front leg: dx, lift
  legB: [number, number];
  armF: Arm;
  armB: Arm;
  hurt?: boolean;
  scarf: number; // scarf tail phase
}

const POSES: Pose[] = [
  { dy: 0, legF: [0, 0], legB: [0, 0], armF: 'down', armB: 'down', scarf: 0 },
  { dy: 1, legF: [0, 0], legB: [0, 0], armF: 'down', armB: 'down', scarf: 1 },
  { dy: 0, legF: [2, 1], legB: [-2, 0], armF: 'back', armB: 'fwd', scarf: 2 },
  { dy: -1, legF: [0, 0], legB: [0, 2], armF: 'down', armB: 'down', scarf: 3 },
  { dy: 0, legF: [-2, 0], legB: [2, 1], armF: 'fwd', armB: 'back', scarf: 2 },
  { dy: -1, legF: [0, 2], legB: [0, 0], armF: 'down', armB: 'down', scarf: 3 },
  { dy: -1, legF: [1, 3], legB: [-1, 1], armF: 'up', armB: 'up', scarf: 3 },
  { dy: 0, legF: [2, 0], legB: [-2, 0], armF: 'up', armB: 'fwd', scarf: 1 },
  { dy: 0, legF: [1, 0], legB: [-1, 0], armF: 'cast', armB: 'back', scarf: 2 },
  { dy: 0, legF: [-1, 0], legB: [-2, 0], armF: 'back', armB: 'up', hurt: true, scarf: 0 },
  // the steps in between: the foot that landed takes the weight (the body dips) before the other leg comes through
  { dy: 1, legF: [1, 0], legB: [-1, 1], armF: 'down', armB: 'down', scarf: 3 },
  { dy: 1, legF: [-1, 1], legB: [1, 0], armF: 'down', armB: 'down', scarf: 3 },
  // the top of a jump: knees drawn up, arms out for balance
  { dy: -1, legF: [1, 2], legB: [-1, 2], armF: 'fwd', armB: 'back', scarf: 2 },
  // landing: knees give
  { dy: 2, legF: [2, 0], legB: [-2, 0], armF: 'back', armB: 'back', scarf: 3 },
  // climbing: one hand up and the opposite knee, then the others
  { dy: 0, legF: [0, 2], legB: [0, 0], armF: 'down', armB: 'up', scarf: 0 },
  { dy: -1, legF: [0, 0], legB: [0, 2], armF: 'up', armB: 'down', scarf: 1 },
  // standing: the scarf goes on moving between the two breaths
  { dy: 0, legF: [0, 0], legB: [0, 0], armF: 'down', armB: 'down', scarf: 1 },
  { dy: 1, legF: [0, 0], legB: [0, 0], armF: 'down', armB: 'down', scarf: 2 },
];

export interface Palette {
  skin: number;
  hair: number;
  shirt: number;
  pants: number;
  shoes: number;
  eye: number;
  scarf: number | null;
}

export function paletteFor(look: Look): Palette {
  const [shirt, pants] = OUTFITS[look.outfit];
  return {
    skin: SKINS[look.skin],
    hair: HAIR_COLORS[look.hairColor],
    shirt,
    pants,
    shoes: 0x3a2c3a,
    eye: 0x1c1428,
    scarf: SCARF,
  };
}

function drawArm(p: Pix, x: number, y: number, a: Arm, shirt: number, skin: number, front: boolean): void {
  const s = front ? shirt : darken(shirt, 0.8);
  const k = front ? skin : darken(skin, 0.85);
  switch (a) {
    case 'down':
      p.rect(x, y, 2, 5, s);
      p.rect(x, y + 5, 2, 2, k);
      break;
    case 'fwd':
      p.rect(x + 1, y, 2, 4, s);
      p.rect(x + 2, y + 3, 2, 2, s);
      p.rect(x + 3, y + 4, 2, 2, k);
      break;
    case 'back':
      p.rect(x - 1, y, 2, 4, s);
      p.rect(x - 2, y + 3, 2, 2, s);
      p.rect(x - 3, y + 4, 2, 2, k);
      break;
    case 'up':
      p.rect(x, y - 3, 2, 4, s);
      p.rect(x, y - 5, 2, 2, k);
      break;
    case 'cast':
      p.rect(x, y, 5, 2, s);
      p.rect(x + 5, y - 1, 2, 3, k);
      break;
  }
}

function drawHair(p: Pix, style: number, hx: number, hy: number, c: number, back: boolean): void {
  const d = darken(c, 0.7);
  const l = lighten(c, 0.3);
  if (back) {
    // parts drawn behind head and body
    if (style === 2) {
      p.rect(hx - 1, hy + 2, 4, 12, d);
      p.rect(hx + 9, hy + 2, 2, 6, d);
    }
    if (style === 3) {
      p.rect(hx - 3, hy + 2, 3, 3, c);
      p.rect(hx - 4, hy + 4, 3, 5, d);
      p.rect(hx - 3, hy + 9, 2, 2, d);
    }
    if (style === 4) p.ellipseShaded(hx + 4.5, hy + 2.5, 7, 6, c);
    if (style === 6) p.rect(hx - 1, hy + 1, 3, 7, d); // bob
    if (style === 7) p.ellipseShaded(hx + 1, hy - 2, 2.6, 2.6, c); // bun
    if (style === 8) {
      // locs / braids
      for (let i = 0; i < 4; i++) p.rect(hx - 2 + i * 2, hy + 2, 1, 9 + (i % 2) * 3, i % 2 ? d : c);
    }
    if (style === 11) {
      // head scarf: round shape around the head and a drape on the shoulders
      p.ellipseShaded(hx + 4.5, hy + 4, 6.5, 7, c);
      p.rect(hx - 1, hy + 7, 9, 5, d);
    }
    return;
  }
  if (style === 10) return; // bald
  if (style === 11) {
    p.rect(hx, hy - 2, 10, 3, c);
    p.rect(hx + 1, hy - 2, 5, 1, l);
    p.rect(hx - 1, hy, 5, 10, c);
    p.rect(hx + 4, hy + 9, 6, 2, c);
    p.rect(hx + 4, hy + 1, 6, 1, d);
    return;
  }
  if (style === 9) {
    // mohawk: short sides, tall strip on top
    p.rect(hx, hy, 10, 1, d);
    p.rect(hx + 2, hy - 4, 6, 4, c);
    p.rect(hx + 3, hy - 4, 3, 1, l);
    return;
  }
  if (style === 5) {
    p.rect(hx, hy - 1, 10, 2, d);
    p.rect(hx, hy + 1, 2, 3, d);
    return;
  }
  if (style === 4) {
    // curly texture on top of the afro shape
    for (let i = 0; i < 9; i++) p.set(hx - 1 + ((i * 5) % 12), hy - 3 + ((i * 3) % 5), l);
    p.rect(hx + 7, hy + 1, 3, 1, c);
    return;
  }
  // cap
  p.rect(hx + 1, hy - 2, 8, 1, c);
  p.rect(hx, hy - 1, 10, 2, c);
  p.rect(hx + 2, hy - 2, 4, 1, l);
  p.rect(hx, hy + 1, 3, 3, c);
  p.rect(hx, hy + 4, 2, 1, d);
  // fringe
  p.rect(hx + 3, hy + 1, 5, 1, c);
  p.set(hx + 8, hy + 1, d);
  p.set(hx + 9, hy + 1, d);
  if (style === 1) {
    for (let i = 0; i < 4; i++) {
      p.set(hx + 1 + i * 2, hy - 3, c);
      p.set(hx + 2 + i * 2, hy - 4, l);
    }
    p.set(hx + 9, hy - 2, c);
  }
  if (style === 3) p.rect(hx - 1, hy + 1, 2, 2, 0xff5c8a); // hair tie
  if (style === 6) p.rect(hx, hy + 1, 2, 6, c); // bob sides
  if (style === 7) p.set(hx + 1, hy - 3, 0xff5c8a); // bun pin
}

function drawAccessory(p: Pix, acc: number, hx: number, hy: number, hairStyle: number): void {
  switch (acc) {
    case 1: {
      const f = 0x2a2a3a;
      p.rect(hx + 4, hy + 4, 3, 1, f);
      p.rect(hx + 7, hy + 4, 3, 1, f);
      p.set(hx + 5, hy + 5, 0x9fe6ff);
      p.set(hx + 8, hy + 5, 0x9fe6ff);
      p.set(hx + 4, hy + 5, f);
      p.set(hx + 7, hy + 5, f);
      break;
    }
    case 2:
      p.rect(hx, hy + 1, 10, 1, 0xff3d6e);
      p.rect(hx - 2, hy + 1, 2, 2, 0xff3d6e);
      break;
    case 3: {
      const b = 0x3e8ef7;
      const top = hairStyle === 4 ? hy - 4 : hy - 3;
      p.rect(hx, top, 10, hy + 1 - top, b);
      p.rect(hx - 1, hy, 12, 2, darken(b, 0.75));
      p.rect(hx + 2, top, 4, 1, lighten(b, 0.35));
      p.rect(hx + 4, top - 2, 2, 2, 0xffffff);
      break;
    }
    case 4:
      p.rect(hx + 6, hy - 3, 3, 3, 0xff8fc8);
      p.set(hx + 7, hy - 2, 0xffe066);
      p.set(hx + 5, hy - 2, 0xff8fc8);
      p.set(hx + 9, hy - 2, 0xff8fc8);
      break;
  }
}

/** Wheel seen from the side: tyre, rim and two spokes that turn with the animation phase. */
function drawWheel(p: Pix, cx: number, cy: number, r: number, phase: number): void {
  for (let a = 0; a < 360; a += 4) {
    const rad = (a * Math.PI) / 180;
    p.set(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r, 0x26232f);
    p.set(cx + Math.cos(rad) * (r - 1), cy + Math.sin(rad) * (r - 1), 0xb8c2d8);
  }
  for (let k = 0; k < 2; k++) {
    const rad = phase * (Math.PI / 4) + k * (Math.PI / 2);
    const dx = Math.cos(rad) * (r - 1);
    const dy = Math.sin(rad) * (r - 1);
    p.line(cx - dx, cy - dy, cx + dx, cy + dy, 0x8a93a8);
  }
  p.rect(cx - 1, cy - 1, 2, 2, 0x5ad1ff);
}

/** Draws one frame. All coordinates face right; Phaser flips sprites for the other side. */
export function drawCharacterFrame(look: Look, pal: Palette, pose: Pose): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const sturdy = look.build === 1;
  const y0 = pose.dy;
  const hx = 7;
  const hy = 5 + y0;
  const tx = sturdy ? 7 : 8;
  const tw = sturdy ? 10 : 8;
  const ty = 14 + y0;

  const aid = look.aid ?? 0;
  const chair = aid === 1;
  const frame = 0x4a5a8a;

  drawHair(p, look.hairStyle, hx, hy, pal.hair, true);

  // back arm + back leg
  drawArm(p, tx - 2, ty + 1, pose.armB, pal.shirt, pal.skin, false);
  const legY = 22;
  const drawLeg = (lx: number, lift: number, front: boolean) => {
    const c = front ? pal.pants : darken(pal.pants, 0.8);
    const h = 7 - lift;
    if (front && aid === 2) {
      // prosthetic leg below the knee
      p.rect(lx, legY, 3, 3, c);
      p.rect(lx, legY + 3, 3, 1, 0x6a7488);
      p.rect(lx + 1, legY + 4, 1, Math.max(1, h - 4), 0xc4ccdc);
    } else {
      p.rect(lx, legY, 3, h, c);
      p.rect(lx + 2, legY, 1, h, darken(c, 0.8));
    }
    p.rect(lx - (front ? 0 : 1), legY + h, 4, 2, front ? pal.shoes : darken(pal.shoes, 0.8));
    p.set(lx + 3 - (front ? 0 : 1), legY + h, lighten(pal.shoes, 0.3));
  };
  if (chair) {
    // wheelchair: backrest, frame and small front wheel behind the body, seated legs
    p.rect(tx - 2, ty + 1, 1, 22 - ty, frame);
    p.rect(tx - 3, ty + 1, 2, 1, 0x26232f); // push handle
    p.rect(tx, 24, tw + 5, 1, frame);
    p.line(tx + tw + 3, 24, tx + tw + 3, 28, frame);
    p.ellipse(tx + tw + 3, 30, 1.5, 1.5, 0x26232f);
    p.rect(tx + 1, 21, tw + 2, 3, pal.pants);
    p.rect(tx + 1, 23, tw + 2, 1, darken(pal.pants, 0.8));
    p.rect(tx + tw + 1, 23, 3, 5, pal.pants);
    p.rect(tx + tw + 1, 28, 4, 2, pal.shoes);
  } else {
    drawLeg(tx + 1 + pose.legB[0], pose.legB[1], false);
    drawLeg(tx + tw - 4 + pose.legF[0], pose.legF[1], true);
  }

  // torso
  p.shaded(tx, ty, tw, 8, pal.shirt);
  p.rect(tx, ty + 6, tw, 1, darken(pal.shirt, 0.6)); // belt
  p.set(tx + tw - 3, ty + 6, 0xffe9a8);
  p.set(tx + 3, ty + 3, lighten(pal.shirt, 0.5)); // little star emblem
  p.set(tx + 2, ty + 3, lighten(pal.shirt, 0.3));
  p.set(tx + 4, ty + 3, lighten(pal.shirt, 0.3));
  p.set(tx + 3, ty + 2, lighten(pal.shirt, 0.3));
  p.set(tx + 3, ty + 4, lighten(pal.shirt, 0.3));

  // neck + head
  p.rect(hx + 3, hy + 8, 4, 2, darken(pal.skin, 0.85));
  p.shaded(hx, hy, 10, 9, pal.skin, lighten(pal.skin, 0.2));
  p.rect(hx, hy + 8, 10, 1, darken(pal.skin, 0.8));
  p.set(hx + 9, hy + 6, darken(pal.skin, 0.85)); // ear shading
  // face
  if (pose.hurt) {
    p.set(hx + 5, hy + 4, pal.eye);
    p.set(hx + 6, hy + 5, pal.eye);
    p.set(hx + 8, hy + 4, pal.eye);
    p.set(hx + 7, hy + 5, pal.eye);
  } else {
    p.rect(hx + 5, hy + 4, 1, 2, pal.eye);
    p.rect(hx + 8, hy + 4, 1, 2, pal.eye);
    p.set(hx + 5, hy + 4, 0xffffff);
    p.set(hx + 8, hy + 4, 0xffffff);
    p.set(hx + 5, hy + 5, pal.eye);
  }
  const marks = look.marks ?? 0;
  if (marks === 1) {
    // freckles
    const f = darken(pal.skin, 0.6);
    [[4, 6], [6, 6], [8, 6], [7, 5], [5, 7]].forEach(([dx, dy]) => p.set(hx + dx, hy + dy, f));
  }
  if (marks === 2) {
    // vitiligo: lighter patches on face, neck and hand
    const v = lighten(pal.skin, 0.75);
    [[1, 2], [2, 2], [1, 3], [2, 4], [3, 3], [7, 7], [8, 7], [8, 6]].forEach(([dx, dy]) => p.set(hx + dx, hy + dy, v));
    p.rect(hx + 4, hy + 8, 2, 2, v);
  }
  if (marks === 3) {
    // birthmark on the cheek
    const b = darken(pal.skin, 0.5);
    p.rect(hx + 6, hy + 5, 2, 1, b);
    p.set(hx + 7, hy + 6, b);
  }
  p.set(hx + 9, hy + 6, 0xf08a8a);
  p.set(hx + 4, hy + 6, mixBlush(pal.skin));
  p.rect(hx + 6, hy + 7, 2, 1, darken(pal.skin, 0.55));

  drawHair(p, look.hairStyle, hx, hy, pal.hair, false);
  drawAccessory(p, look.accessory, hx, hy, look.hairStyle);
  if (aid === 3 && look.hairStyle !== 11) {
    // hearing aid behind the ear
    p.rect(hx + 3, hy + 3, 2, 4, 0xff8a3d);
    p.set(hx + 3, hy + 3, 0xffc89a);
  }

  // magic scarf
  if (pal.scarf !== null) {
    const sc = pal.scarf;
    p.rect(tx, ty - 1, tw, 2, sc);
    p.rect(tx, ty, tw, 1, darken(sc, 0.8));
    const ph = pose.scarf;
    const tail = [
      [-1, 1],
      [-2, 1 + (ph % 2)],
      [-3, 2 + (ph === 3 ? -1 : 0)],
      [-4, 2 + (ph % 2)],
    ];
    for (const [dx, dy] of tail) p.rect(tx + dx, ty + dy - 1, 1, 2, dx < -2 ? darken(sc, 0.85) : sc);
  }

  if (chair) drawWheel(p, tx + 3, 25, 6, pose.scarf + (pose.dy & 1));
  if (aid === 4) {
    // white cane with a red tip, held in front
    p.line(tx + tw, ty + 7, tx + tw + 4, 29, 0xf4f4f8);
    p.rect(tx + tw + 4, 29, 1, 2, 0xe8434a);
  }
  drawArm(p, tx + tw - 2, ty + 1, pose.armF, pal.shirt, aid === 5 ? 0xc4ccdc : pal.skin, true);
  p.outline();
  return p;
}

function mixBlush(skin: number): number {
  return ((((skin >> 16) & 255) * 0.9 + 25) << 16) | (((((skin >> 8) & 255) * 0.85) | 0) << 8) | ((skin & 255) * 0.85);
}

export function buildCharacterSheet(scene: Phaser.Scene, key: string, look: Look, pal = paletteFor(look)): void {
  addSheet(
    scene,
    key,
    POSES.map((pose) => drawCharacterFrame(look, pal, pose)),
  );
  const a = scene.anims;
  const mk = (name: string, frames: number[], rate: number, repeat = -1) => {
    const k = `${key}-${name}`;
    if (a.exists(k)) a.remove(k);
    a.create({ key: k, frames: frames.map((f) => ({ key, frame: f })), frameRate: rate, repeat });
  };
  mk('idle', [F.idle0, F.idle2, F.idle1, F.idle3], 4);
  mk('run', [F.run0, F.runA, F.run1, F.run2, F.runB, F.run3], 13);
  mk('jump', [F.jump], 1);
  mk('apex', [F.apex], 1);
  mk('land', [F.land], 1);
  mk('climb', [F.climb0, F.climb1], 6);
  mk('fall', [F.fall], 1);
  mk('cast', [F.cast], 1);
  mk('hurt', [F.hurt], 1);
}

export function randomLook(r = Math.random): Look {
  const i = (n: number) => Math.floor(r() * n);
  return {
    preset: i(PRESETS.length),
    skin: i(SKINS.length),
    hairStyle: i(HAIR_STYLES),
    hairColor: i(HAIR_COLORS.length),
    outfit: i(OUTFITS.length),
    accessory: r() < 0.5 ? 0 : i(ACCESSORIES),
    build: i(2),
    aid: r() < 0.2 ? 1 + i(AIDS - 1) : 0,
    marks: r() < 0.3 ? 1 + i(MARKS - 1) : 0,
  };
}

/** Shadow of Indifference: a person drawn only in dark violet tones. */
export function shadowPalette(): Palette {
  return {
    skin: 0x2b2140,
    hair: 0x1a1428,
    shirt: 0x231a35,
    pants: 0x181225,
    shoes: 0x120d1c,
    eye: 0xe9e6ff,
    scarf: null,
  };
}

/** NPC palettes: no magic scarf. */
export function npcPalette(look: Look): Palette {
  return { ...paletteFor(look), scarf: null };
}
