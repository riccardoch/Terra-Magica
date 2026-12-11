/** The things of the world, drawn one by one: what pollutes, what blocks the way, what helps. */
import { Pix, EMPTY, darken, lighten, mix, rng, addSheet, addImage } from './pixel';

const OIL = 0x241b36;
const OIL_RIM = 0x5a4a8c;
const OIL_DEEP = 0x0e0916;
const EYE = 0xff8a1f;
const EYE_CORE = 0xfff0a0;
const SHEEN = [0x8ff0e0, 0xd98cff, 0xffd23f];

/** Rim light from the upper left: the edge pixels that face it take the given colour. */
function rim(p: Pix, c: number, x0 = 0, x1 = p.w): void {
  const hits: [number, number][] = [];
  for (let y = 0; y < p.h; y++)
    for (let x = x0; x < x1; x++)
      if (p.get(x, y) !== EMPTY && (p.get(x, y - 1) === EMPTY || p.get(x - 1, y) === EMPTY)) hits.push([x, y]);
  for (const [x, y] of hits) p.set(x, y, c);
}

/* ---------- What pollutes ---------- */

export function makeEnemies(scene: Phaser.Scene): void {
  // Melmoso: a blob of oil, heaving and dripping, with burning eyes
  const blob = [0, 1, 2].map((f) => {
    const p = new Pix(22, 18);
    const rx = f === 1 ? 10 : 8.5;
    const ry = f === 1 ? 6 : 7.5;
    const cy = Math.round(17 - ry);
    const top = Math.round(cy - ry);
    p.ellipseShaded(11, cy, rx, ry, OIL);
    // the puddle spreading at its feet
    p.rect(Math.round(11 - rx) + 2, 15, Math.round(rx * 2) - 3, 1, OIL);
    p.rect(Math.round(11 - rx), 16, Math.round(rx * 2) + 1, 2, OIL_DEEP);
    rim(p, OIL_RIM, 0, 11);
    // an oily rainbow on its side
    [[5, cy - 1], [5, cy - 2], [6, cy - 3], [7, cy - 4], [8, cy - 4]].forEach(([x, y], i) => p.set(x, y, SHEEN[Math.floor(i / 2)]));
    // a bubble about to burst
    if (f === 2) {
      p.rect(15, top, 2, 2, OIL);
      p.set(15, top, OIL_RIM);
    }
    // glowing eyes, slanted in a frown
    for (const ex of [11, 16]) {
      p.rect(ex, cy - 2, 3, 3, EYE);
      p.rect(ex + 1, cy - 1, 1, 2, EYE_CORE);
    }
    p.set(13, cy - 2, OIL);
    p.set(16, cy - 2, OIL);
    p.rect(12, cy + 3, 6, 1, OIL_DEEP);
    p.set(13, cy + 3, 0xffb35a);
    p.set(16, cy + 3, 0xffb35a);
    // drips
    p.rect(3 + f, 14, 1, 2, OIL);
    p.outline(0.3, 0x0a0612);
    return p;
  });
  addSheet(scene, 'melmoso', blob);

  // Fumarola: a ghost of smog, billowing, with ember eyes and a trail of soot
  const smog = [0, 1].map((f) => {
    const p = new Pix(22, 22);
    const c = 0x6e636c;
    const dk = 0x2a2028;
    // wisps trailing underneath
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 4;
      const len = 3 + ((i + f) % 2) * 3;
      p.rect(x, 14, 2, len, darken(c, 0.72));
      p.set(x + ((i + f) % 2 ? 1 : 0), 14 + len, darken(c, 0.6));
    }
    p.ellipseShaded(5.5, 11 + f, 4.5, 4, darken(c, 0.84));
    p.ellipseShaded(16.5, 11 - f, 4.5, 4.5, darken(c, 0.9));
    p.ellipseShaded(11, 9, 7.5, 6.5, c);
    p.ellipseShaded(7, 4 + f, 3, 2.5, lighten(c, 0.1));
    p.ellipseShaded(14, 3 + (1 - f), 3, 2.5, lighten(c, 0.05));
    // soot
    for (const [x, y] of [[4, 8], [17, 6], [10, 3], [15, 13]]) p.set(x, y + f, dk);
    for (const ex of [7, 13]) {
      p.rect(ex, 8, 3, 2, 0xff3b30);
      p.set(ex + 1, 8, 0xffc070);
    }
    p.set(9, 8, dk);
    p.set(13, 8, dk);
    p.rect(10, 12, 3, 2, dk);
    p.set(11, 12, 0x5a3a44);
    p.outline(0.45);
    return p;
  });
  addSheet(scene, 'fumarola', smog);

  // Foglio muto: a grey sheet of paper that lost its words, bending in the wind (not an animal)
  const sheet = [0, 1].map((f) => {
    const p = new Pix(20, 14);
    const w = 0xa8a2b6;
    // frame 0 lies flat, frame 1 billows: the middle of the sheet rises like paper in the wind
    const lift = (x: number) => (f === 0 ? 0 : Math.max(0, 2 - Math.round(Math.abs(x - 6) / 3)));
    for (let x = 0; x < 13; x++) {
      const torn = x % 3 === 1 ? 9 : 10; // a torn lower edge
      const tone = x === 12 ? darken(w, 0.78) : x > 6 ? darken(w, 0.92) : w; // a crease down the middle
      p.rect(3 + x, 3 - lift(x), 1, torn, tone);
      p.set(3 + x, 3 - lift(x), lighten(w, 0.3));
    }
    // the folded corner
    p.rect(13, 3 - lift(10), 3, 3, lighten(w, 0.25));
    p.set(15, 3 - lift(10), EMPTY);
    p.set(13, 5 - lift(10), darken(w, 0.7));
    // faded, unreadable lines and two small blank eyes
    for (const y of [8, 10]) for (let x = 1; x < 10; x++) if (x !== 5) p.set(3 + x, y - lift(x), darken(w, 0.78));
    p.rect(6, 5 - lift(3), 2, 2, 0x2e2a38);
    p.rect(11, 5 - lift(8), 2, 2, 0x2e2a38);
    p.set(6, 5 - lift(3), 0xd8d4e4);
    p.set(11, 5 - lift(8), 0xd8d4e4);
    p.outline(0.4);
    return p;
  });
  addSheet(scene, 'tarma', sheet);

  // Re Catrame: the boss, a king of tar with a crown of rusty pipes
  const boss = [0, 1].map((f) => {
    const p = new Pix(52, 60);
    const dk = darken(OIL, 0.55);
    // legs sunk in a puddle of tar
    p.rect(12, 46 + f, 10, 13 - f, OIL);
    p.rect(30, 46 + (1 - f), 10, 13 - (1 - f), OIL);
    p.rect(9, 56, 34, 1, OIL);
    p.rect(5, 57, 42, 3, OIL_DEEP);
    // arms, then the body
    p.ellipseShaded(6, 34 + f * 2, 6, 10, OIL);
    p.ellipseShaded(46, 34 - f * 2, 6, 10, OIL);
    p.ellipseShaded(26, 32, 20, 18, OIL);
    for (let i = 0; i < 5; i++) p.rect(10 + i * 8, 48 + ((i + f) % 3), 2, 3, OIL);
    rim(p, OIL_RIM, 0, 22);
    // the crown: each pipe has a dark mouth, a band and a rivet
    for (let i = 0; i < 4; i++) {
      const x = 14 + i * 7;
      const h = 9 + (i % 2) * 4;
      const top = 16 - h;
      p.shaded(x, top, 5, h, 0x8a5230);
      p.rect(x, top, 5, 2, 0xc07a40);
      p.rect(x + 1, top, 3, 1, 0x1a0e12);
      p.rect(x, top + 4, 5, 1, 0x5a3220);
      p.set(x + 1, top + 4, 0xd8a060);
      // smoke leaving the pipes, one after the other
      if ((i + f) % 2 === 0) p.rect(x + 1, top - 2, 2, 1, 0x6e636c);
    }
    // a long oily rainbow across the chest
    [[11, 27], [12, 25], [13, 23], [14, 22], [15, 21], [17, 20], [19, 19]].forEach(([x, y], i) => p.rect(x, y, 2, 1, SHEEN[Math.floor(i / 3)]));
    // eyes under a heavy brow
    p.rect(16, 26, 7, 5, 0xff7a1a);
    p.rect(30, 26, 7, 5, 0xff7a1a);
    p.rect(18, 27, 3, 3, EYE_CORE);
    p.rect(32, 27, 3, 3, EYE_CORE);
    for (let i = 0; i < 7; i++) {
      if (i >= 3) p.set(16 + i, 26, dk);
      if (i >= 5) p.set(16 + i, 27, dk);
      if (i <= 3) p.set(30 + i, 26, dk);
      if (i <= 1) p.set(30 + i, 27, dk);
    }
    // a furnace of a mouth
    p.rect(18, 37, 18, 5 + f, 0x0a060e);
    p.rect(20, 39, 14, 1 + f, 0x8a2a1a);
    for (let i = 0; i < 4; i++) p.rect(19 + i * 4, 37, 2, 2, 0xffb35a);
    for (let i = 0; i < 3; i++) p.rect(21 + i * 4, 40 + f, 2, 2, 0xffb35a);
    p.outline(0.3, 0x08050c);
    return p;
  });
  addSheet(scene, 'boss', boss);

  // a cannon (immune to sparks): an iron barrel on a wooden carriage
  const cannon = new Pix(24, 18);
  cannon.shaded(3, 11, 16, 5, 0x7a5236);
  cannon.rect(3, 13, 16, 1, 0x5a3a26);
  cannon.ellipse(5.5, 7, 1.5, 3, 0x4a4a58);
  cannon.shaded(6, 4, 15, 6, 0x5c5c6c);
  cannon.rect(6, 5, 15, 1, 0x9a9aac);
  cannon.rect(6, 8, 15, 1, 0x3c3c4a);
  cannon.rect(10, 4, 1, 6, 0x3c3c4a);
  cannon.rect(15, 4, 1, 6, 0x3c3c4a);
  cannon.shaded(20, 3, 4, 8, 0x4a4a58);
  cannon.rect(22, 5, 2, 4, 0x14121a);
  for (const wx of [7, 16]) {
    cannon.ellipseShaded(wx, 14, 3.5, 3.5, 0x4a3426);
    cannon.ellipse(wx, 14, 1.5, 1.5, 0x8a6a4a);
    cannon.set(wx, 14, 0x2a1c14);
  }
  cannon.outline(0.45);
  addImage(scene, 'cannon', cannon);
}

/* ---------- What blocks the way ---------- */

export function makeGates(scene: Phaser.Scene): void {
  // each gate is 32x64 and blocks the path until enough people join
  const r = rng(7);

  // a pillar of sludge, pouring down, with a face
  const sludge = new Pix(32, 64);
  for (let y = 0; y < 64; y++) {
    const w = 12 + Math.round(Math.sin(y * 0.35) * 2 + r() * 2);
    sludge.rect(16 - w, y, w * 2, 1, OIL);
    sludge.rect(16 - w, y, 2, 1, 0x4a3a78);
    sludge.rect(16 + w - 4, y, 4, 1, OIL_DEEP);
  }
  for (const [x, y0, len] of [[9, 4, 14], [13, 32, 18], [21, 8, 9], [18, 44, 12], [7, 42, 10], [23, 34, 14]]) {
    for (let i = 0; i < len; i++) sludge.set(x, y0 + i, mix(OIL, SHEEN[(x + i) % 3], i === 0 ? 0.8 : 0.3));
    sludge.rect(x, y0 + len, 1, 2, OIL_RIM); // the drop at the end of the streak
  }
  for (let i = 0; i < 6; i++) {
    const bx = 7 + Math.floor(r() * 18);
    const by = 34 + Math.floor(r() * 26);
    sludge.ellipse(bx, by, 1.5, 1.5, OIL_DEEP);
    sludge.set(bx - 1, by - 1, 0xd98cff);
  }
  for (const ex of [9, 19]) {
    sludge.rect(ex, 19, 4, 4, EYE);
    sludge.rect(ex + 1, 20, 2, 2, EYE_CORE);
  }
  sludge.set(12, 19, OIL_DEEP);
  sludge.set(19, 19, OIL_DEEP);
  sludge.rect(12, 27, 8, 1, 0x08060c);
  sludge.set(11, 26, 0x08060c);
  sludge.set(20, 26, 0x08060c);
  sludge.outline(0.3, 0x08060c);
  addImage(scene, 'gate_sludge', sludge);

  // a heap of rubbish: bags, boxes, a barrel, a tyre
  const trash = new Pix(32, 64);
  trash.ellipseShaded(15, 12, 5, 4, 0x4e4e5c);
  trash.rect(14, 6, 2, 3, 0x3a3a46); // the knot of the bag
  trash.rect(19, 13, 3, 10, 0x5a9a7c); // a bottle
  trash.rect(20, 10, 1, 3, 0x5a9a7c);
  trash.set(19, 14, 0xb8e8d0);
  trash.shaded(11, 19, 6, 9, 0xb84a3a); // a tin
  trash.rect(11, 22, 6, 2, 0xe8e0d0);
  trash.ellipseShaded(22, 29, 7, 6, 0x5e4870);
  trash.shaded(5, 27, 12, 9, 0xb08a5a);
  trash.rect(10, 27, 2, 9, 0xd8c098);
  trash.shaded(18, 35, 11, 15, 0x3a6a9a); // a barrel
  trash.rect(18, 39, 11, 1, 0x26486c);
  trash.rect(18, 45, 11, 1, 0x26486c);
  trash.rect(20, 36, 1, 13, 0x6a9ac8);
  trash.ellipseShaded(10, 43, 8, 7, 0x3e5044);
  trash.rect(9, 35, 3, 2, 0x2c3a32);
  trash.shaded(15, 50, 15, 14, 0x9a7048);
  trash.rect(21, 50, 2, 14, 0xc8b088);
  trash.rect(16, 56, 13, 1, 0x7a5636);
  trash.ellipseShaded(8, 57, 7, 6, 0x30303c); // a tyre
  trash.ellipse(8, 57, 3, 2.5, 0x14121a);
  trash.outline(0.45);
  addImage(scene, 'gate_trash', trash);

  // a barred door: planks under an arch, iron bands, a brass padlock
  const door = new Pix(32, 64);
  for (let y = 0; y < 64; y++) {
    const hw = y < 10 ? Math.round(14 * Math.sqrt(1 - ((10 - y) / 10) ** 2)) : 14;
    for (let x = 16 - hw; x < 16 + hw; x++) {
      const gap = (x - 2) % 7 === 0 && x > 2;
      const plank = Math.floor((x - 2) / 7) % 2 ? 0x5c3a22 : 0x6a4428;
      door.set(x, y, gap ? 0x3a2414 : r() < 0.06 ? darken(plank, 0.82) : plank);
    }
    door.set(16 - hw, y, 0x8a5e3a);
    door.set(15 + hw, y, 0x3a2414);
  }
  for (const y of [13, 47]) {
    door.shaded(2, y, 28, 4, 0x5a5a66, 0x9a9aa8);
    for (let x = 4; x < 30; x += 6) door.set(x, y + 2, 0xc8c8d4);
  }
  door.shaded(0, 28, 32, 6, 0x6a6a76, 0xa8a8b6);
  door.rect(13, 22, 6, 1, 0xb0b0bc); // the shackle
  door.rect(13, 22, 1, 6, 0xb0b0bc);
  door.rect(18, 22, 1, 6, 0x8a8a96);
  door.shaded(11, 27, 10, 9, 0xd8a83a);
  door.rect(15, 30, 2, 2, 0x3a2a14);
  door.rect(15, 32, 2, 2, 0x5a4018);
  door.outline(0.45);
  addImage(scene, 'gate_door', door);

  // a bridge still to build: a stack of planks, a coil of rope and a sign
  const planks = new Pix(32, 64);
  for (let i = 0; i < 6; i++) {
    const x = 2 + (i % 2) * 2;
    const y = 40 + i * 4;
    const tone = i % 2 ? 0x9a6a3a : 0xb47e48;
    planks.shaded(x, y, 26, 4, tone);
    planks.rect(x + 4, y + 2, 9, 1, darken(tone, 0.86)); // grain
    planks.rect(x + 18, y + 1, 5, 1, darken(tone, 0.86));
    planks.rect(x + 24, y + 1, 2, 2, 0xe0b880); // the sawn end
    planks.set(x + 2, y + 1, 0x4a3424);
  }
  planks.ellipseShaded(22, 36, 6, 3.5, 0xc8a878);
  planks.rect(21, 36, 3, 1, 0x7a6040);
  planks.rect(6, 20, 2, 20, 0x7a5a3a);
  planks.rect(6, 20, 1, 20, 0x9a7a52);
  planks.shaded(0, 10, 18, 11, 0xe0d0a8);
  planks.rect(3, 18, 12, 1, 0x7a6a52); // on the sign: a little bridge
  planks.rect(4, 14, 1, 4, 0x7a6a52);
  planks.rect(13, 14, 1, 4, 0x7a6a52);
  for (let x = 4; x <= 13; x++) planks.set(x, 14 + Math.round(Math.sin(((x - 4) / 9) * Math.PI) * -2), 0x7a6a52);
  planks.outline(0.45);
  addImage(scene, 'gate_bridge', planks);

  // a wall that divides people: cold bricks, cracked, with a heavy coping
  const wall = new Pix(32, 64);
  for (let row = 0; row < 10; row++) {
    const y = 4 + row * 6;
    const off = row % 2 ? -4 : 0;
    for (let bx = off; bx < 30; bx += 8) {
      const tone = [0x7a7a88, 0x6e6e7e, 0x86869a, 0x747486][Math.floor(r() * 4)];
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 7; i++) {
          const x = 2 + bx + i;
          if (x < 2 || x > 29) continue;
          wall.set(x, y + j, j === 0 ? lighten(tone, 0.22) : j === 4 || i === 6 ? darken(tone, 0.78) : tone);
        }
    }
    wall.rect(2, y + 5, 28, 1, 0x3e3e4c);
    for (let x = 2; x < 30; x++) if (wall.get(x, y) === EMPTY) wall.rect(x, y, 1, 5, 0x3e3e4c);
  }
  wall.line(20, 8, 17, 16, 0x2a2a36);
  wall.line(17, 16, 21, 23, 0x2a2a36);
  wall.line(21, 23, 19, 31, 0x2a2a36);
  wall.line(9, 40, 11, 50, 0x2a2a36);
  wall.shaded(0, 0, 32, 4, 0x9a9aac, 0xc8c8d8);
  wall.outline(0.45);
  addImage(scene, 'gate_wall', wall);
}

/* ---------- What helps ---------- */

/** A wooden crate of goods: the same picture for the flying crate and for tile 9. */
export function cratePix(): Pix {
  const p = new Pix(16, 16);
  p.rect(0, 0, 16, 16, 0xb88450);
  for (const x of [5, 10]) p.rect(x, 2, 1, 12, 0x8a5a30);
  for (let i = 2; i < 14; i++) p.rect(i, 15 - i, 2, 1, 0x9a6a3a);
  p.rect(0, 0, 16, 2, 0x9a6a3a);
  p.rect(0, 0, 2, 16, 0x9a6a3a);
  p.rect(0, 14, 16, 2, 0x7a4e2a);
  p.rect(14, 0, 2, 16, 0x7a4e2a);
  p.rect(0, 0, 15, 1, 0xdcae74);
  p.rect(0, 0, 1, 15, 0xdcae74);
  p.rect(0, 15, 16, 1, 0x5a3a20);
  p.rect(15, 0, 1, 16, 0x5a3a20);
  for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) p.set(x, y, 0x3a2a20);
  // what is inside: a label with a heart of grain
  p.rect(6, 6, 4, 4, 0xfff0c8);
  p.rect(7, 7, 2, 2, 0xffb03a);
  return p;
}

export function makeProps(scene: Phaser.Scene): void {
  // clean water (one tile wide, tiled by width): a bright crest, then deeper and deeper blue
  const water = new Pix(16, 8);
  for (let x = 0; x < 16; x++) {
    const crest = Math.sin((x / 16) * Math.PI * 2) > 0.2 ? 2 : 3;
    water.rect(x, crest, 1, 8 - crest, 0x3fa9f5);
    water.set(x, crest, 0xeafcff);
    water.set(x, crest + 1, 0x8fdcff);
    water.rect(x, 6, 1, 2, 0x2f86d8);
    if ((x + 1) % 4 === 0) water.set(x, 5, 0x2f86d8);
  }
  water.set(4, 5, 0xffffff);
  water.set(12, 6, 0xbdf2ff);
  addImage(scene, 'water', water);

  // magic orb: glass with a swirl of light inside
  const orb = new Pix(10, 10);
  orb.ellipseShaded(5, 5, 4, 4, 0xa77cff);
  orb.set(6, 6, 0xe0c8ff);
  orb.set(5, 7, 0xc8a8ff);
  orb.set(7, 5, 0xc8a8ff);
  orb.rect(3, 3, 2, 1, 0xffffff);
  orb.set(3, 4, 0xffffff);
  orb.outline(0.5);
  addImage(scene, 'orb', orb);

  // book: a cover with its title, a darker spine, the pages showing, a ribbon
  const books = [0xff5c5c, 0x3fa9f5, 0x5bbf4a, 0xffc93c].map((c) => {
    const p = new Pix(12, 10);
    p.shaded(1, 1, 10, 7, c);
    p.rect(1, 1, 2, 7, darken(c, 0.68));
    p.set(1, 3, lighten(c, 0.3));
    p.set(1, 5, lighten(c, 0.3));
    p.rect(5, 3, 4, 1, 0xfff6dd); // the title
    p.rect(5, 5, 3, 1, lighten(c, 0.45));
    p.rect(2, 8, 9, 1, 0xfff6dd);
    p.rect(10, 2, 1, 6, 0xe8dcc0);
    p.rect(8, 8, 1, 2, 0xff4d6d);
    p.outline(0.45);
    return p;
  });
  addSheet(scene, 'book', books);

  // checkpoint lantern: off / lit
  const lantern = [false, true].map((lit) => {
    const p = new Pix(10, 22);
    const iron = 0x5a4a56;
    p.rect(4, 9, 2, 11, iron);
    p.rect(4, 9, 1, 11, lighten(iron, 0.25));
    p.rect(3, 19, 4, 1, iron);
    p.rect(2, 20, 6, 2, darken(iron, 0.8));
    p.rect(4, 0, 2, 1, lighten(iron, 0.25));
    p.rect(3, 1, 4, 1, iron);
    p.rect(1, 2, 8, 1, lighten(iron, 0.15));
    p.rect(2, 3, 6, 5, darken(iron, 0.7));
    p.rect(3, 3, 4, 5, lit ? 0xffe27a : 0x2a2634);
    if (lit) {
      p.rect(4, 4, 2, 3, 0xffffff);
      p.rect(4, 7, 2, 1, 0xff9a3a);
    } else p.set(3, 3, 0x4a4658);
    p.rect(2, 8, 6, 1, iron);
    p.outline(0.5);
    return p;
  });
  addSheet(scene, 'lantern', lantern);

  // exit: a sprout of light, its flower turning slowly
  const exit = [0, 1].map((f) => {
    const p = new Pix(28, 40);
    for (let y = 13; y < 40; y++) {
      const x = 13 + Math.round(Math.sin(((y - 13) / 27) * Math.PI) * 1.5);
      p.rect(x, y, 2, 1, 0x5bbf4a);
      p.set(x + 1, y, 0x3f9a3a);
    }
    p.ellipseShaded(7, 21 + f, 6, 3, 0x7ee36a);
    p.rect(3, 21 + f, 9, 1, 0x4aa844);
    p.ellipseShaded(21, 16 - f, 6, 3, 0x7ee36a);
    p.rect(17, 16 - f, 9, 1, 0x4aa844);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + (f ? Math.PI / 6 : 0);
      p.ellipse(14 + Math.cos(a) * 5, 7 + Math.sin(a) * 5, 2.2, 2.2, k % 2 ? 0xfff2a8 : 0xffe27a);
    }
    p.ellipse(14, 7, 3.5, 3.5, 0xfffbe0);
    p.ellipse(13.5, 6.5, 1.5, 1.5, 0xffffff);
    p.outline(0.5);
    return p;
  });
  addSheet(scene, 'exit', exit);

  // indifference bubble "…" and talk bubble "!"
  const dots = new Pix(14, 10);
  dots.rect(1, 0, 12, 8, 0x8a8698);
  dots.rect(0, 1, 14, 6, 0x8a8698);
  dots.rect(1, 1, 12, 6, 0xe4e0ec);
  dots.rect(1, 6, 12, 1, 0xc4c0d0);
  for (const x of [3, 6, 9]) dots.rect(x, 3, 2, 2, 0x5a566a);
  dots.rect(3, 8, 3, 1, 0x8a8698);
  dots.set(3, 9, 0x8a8698);
  addImage(scene, 'bubbleDots', dots);
  const bang = new Pix(10, 12);
  bang.rect(1, 0, 8, 10, 0xffc21f);
  bang.rect(0, 1, 10, 8, 0xffc21f);
  bang.rect(1, 1, 8, 8, 0xfff6c2);
  bang.rect(1, 8, 8, 1, 0xffe58a);
  bang.rect(4, 2, 2, 4, 0xff6f3c);
  bang.rect(4, 7, 2, 1, 0xff6f3c);
  bang.rect(3, 10, 3, 1, 0xffc21f);
  bang.set(3, 11, 0xffc21f);
  addImage(scene, 'bubbleTalk', bang);

  // hearts for the HUD: full with a shine and a shaded side, empty as a dark hollow
  const heart = (full: boolean) => {
    const p = new Pix(11, 10);
    const c = full ? 0xff4d6d : 0x3a2a44;
    p.rect(1, 1, 3, 1, c);
    p.rect(6, 1, 3, 1, c);
    p.rect(0, 2, 10, 3, c);
    p.rect(1, 5, 8, 1, c);
    p.rect(2, 6, 6, 1, c);
    p.rect(3, 7, 4, 1, c);
    p.rect(4, 8, 2, 1, c);
    for (let y = 0; y < 10; y++)
      for (let x = 0; x < 11; x++)
        if (p.get(x, y) !== EMPTY && (x >= 8 || y >= 6 || (x >= 6 && y >= 4))) p.set(x, y, full ? 0xd42f5c : 0x2a1c34);
    if (full) {
      p.rect(1, 2, 2, 1, 0xffffff);
      p.set(1, 3, 0xffb3c1);
      p.set(6, 2, 0xff8fa6);
    }
    p.outline(0.4, 0x1a0e1e);
    return p;
  };
  addImage(scene, 'heart', heart(true));
  addImage(scene, 'heartEmpty', heart(false));
}

/** What the spells make: the planter, the crate, the vine, the cloud, the bee, the tree. */
export function makeGrown(scene: Phaser.Scene): void {
  // the flower planter a cannon becomes: a terracotta pot, dark earth, five flowers
  const planter = new Pix(24, 22);
  for (let y = 13; y < 22; y++) {
    const inset = Math.floor((y - 13) / 3);
    const w = 18 - inset * 2;
    planter.rect(3 + inset, y, w, 1, 0xc06a3a);
    planter.set(3 + inset, y, 0xe08a54);
    planter.rect(3 + inset + w - 2, y, 2, 1, 0x8a4426);
  }
  planter.shaded(2, 11, 20, 3, 0xd8844a);
  planter.rect(4, 10, 16, 1, 0x4a3020);
  ([[6, 0xff6fa8], [9, 0xb48cff], [12, 0xffd23f], [15, 0xff8f5a], [18, 0x7fd8ff]] as [number, number][]).forEach(([x, c], i) => {
    const ty = 2 + (i % 2) * 2;
    planter.rect(x, ty + 2, 1, 8 - ty, 0x3fae4f);
    planter.set(x + (i % 2 ? 1 : -1), ty + 5, 0x5ad05a);
    for (const [dx, dy] of [[0, 0], [-1, 1], [1, 1], [0, 2]]) planter.set(x + dx, ty + dy, c);
    planter.set(x, ty + 1, 0xfff6c2);
  });
  planter.outline(0.45);
  addImage(scene, 'planter', planter);

  addImage(scene, 'crate', cratePix());

  // the outline of a place that needs something (Balance fills it)
  const need = new Pix(16, 16);
  for (let i = 0; i < 16; i += 3) {
    need.rect(i, 0, 2, 1, 0xffe27a);
    need.rect(i, 15, 2, 1, 0xffe27a);
    need.rect(0, i, 1, 2, 0xffe27a);
    need.rect(15, i, 1, 2, 0xffe27a);
  }
  addImage(scene, 'need', need);

  // a vine growing where the barbed wire was: it twists, with leaves and a flower
  const vine = new Pix(8, 16);
  for (let y = 0; y < 16; y++) {
    const x = 3 + Math.round(Math.sin((y / 16) * Math.PI * 2));
    vine.rect(x, y, 2, 1, 0x3f9a3a);
    vine.set(x, y, 0x5ac85a);
  }
  vine.ellipse(1.5, 5, 1.5, 1.5, 0x5ad05a);
  vine.set(1, 4, 0x9af08a);
  vine.ellipse(6, 12, 1.5, 1.5, 0x7ee05a);
  vine.set(6, 11, 0xb8f89a);
  for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) vine.set(6 + dx, 3 + dy, 0xff8fc8);
  vine.set(6, 3, 0xfff6c2);
  addImage(scene, 'vine', vine);

  // rain cloud: bright on top, heavy and grey underneath
  const cloud = new Pix(44, 18);
  for (const [x, y, rx, ry] of [[10, 11, 8, 5], [37, 12, 6, 4.5], [30, 8, 8, 6], [20, 7, 9, 6.5]]) cloud.ellipse(x, y, rx, ry, 0xe6ecf8);
  rim(cloud, 0xffffff);
  for (const [x, y, rx, ry] of [[12, 12, 5, 2], [24, 10, 6, 2], [33, 11, 4, 1.5]]) cloud.ellipse(x, y, rx, ry, 0xd0dae9); // the folds between the puffs
  cloud.rect(4, 13, 36, 3, 0xaebcd6);
  cloud.rect(6, 16, 32, 1, 0x8a9ab8);
  cloud.outline(0.5);
  addImage(scene, 'cloud', cloud);
  const drop = new Pix(2, 5);
  drop.rect(0, 0, 1, 4, 0x8ad0ff);
  drop.rect(1, 1, 1, 4, 0x4aa8ff);
  addImage(scene, 'drop', drop);

  // a page of light: what a mute sheet becomes when it finds its words again
  const page = new Pix(12, 14);
  page.shaded(1, 1, 10, 12, 0xfffbe8);
  for (let y = 4; y < 11; y += 2) page.rect(3, y, 6 - (y % 4 ? 2 : 0), 1, 0x7a8ad0);
  page.outline(0.5, 0xffd23f);
  addImage(scene, 'pagelit', page);

  // bee, 2 frames (wings up / down): it flies to the right, head first
  const beeF = (up: boolean) => {
    const p = new Pix(9, 8);
    p.ellipseShaded(4, 5, 3.5, 2.5, 0xffd23f);
    p.rect(2, 3, 1, 5, 0x2a2030);
    p.rect(4, 3, 1, 5, 0x2a2030);
    p.rect(6, 4, 2, 3, 0x3a2a20);
    p.set(7, 4, 0xffffff);
    p.set(0, 5, 0x2a2030);
    p.ellipse(3, up ? 1 : 3, 2, 1.5, 0xe8f8ff);
    p.ellipse(6, up ? 1 : 3, 2, 1.5, 0xc8e8ff);
    return p;
  };
  addSheet(scene, 'bee', [beeF(true), beeF(false)]);

  // magic tree grown by the Sprout spell: 48x56, standing on its bottom edge
  const tree = new Pix(48, 56);
  const tr = rng(31);
  for (let y = 22; y < 56; y++) {
    const hw = 3 + (y > 50 ? y - 50 : 0); // the roots spread at the foot
    tree.rect(24 - hw, y, hw * 2, 1, 0x7a4a2a);
    tree.rect(24 - hw + 1, y, 1, 1, 0xa06e40);
    tree.rect(24 + hw - 2, y, 2, 1, 0x5a3420);
    if (y % 6 === 2) tree.rect(23, y, 2, 1, 0x5a3420); // bark
  }
  tree.line(24, 34, 14, 26, 0x7a4a2a);
  tree.line(24, 30, 34, 23, 0x7a4a2a);
  tree.ellipseShaded(11, 20, 10, 8, 0x2f9040);
  tree.ellipseShaded(37, 20, 10, 8, 0x44b850);
  tree.ellipseShaded(24, 14, 21, 12, 0x3aa648);
  tree.ellipseShaded(17, 9, 8, 5, 0x56c860);
  tree.ellipseShaded(31, 11, 7, 4, 0x4cbc56);
  // leaves catching the light, and the gaps between them
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(tr() * 46) + 1;
    const y = Math.floor(tr() * 26) + 2;
    const c = tree.get(x, y);
    if (c !== EMPTY && tree.get(x, y - 2) !== EMPTY && tree.get(x, y + 2) !== EMPTY) tree.set(x, y, tr() < 0.55 ? lighten(c, 0.22) : darken(c, 0.8));
  }
  for (const [x, y] of [[14, 10], [28, 7], [34, 16], [20, 19], [9, 18], [39, 21]]) {
    tree.rect(x, y, 2, 2, 0xff8fc8);
    tree.set(x, y, 0xffd0e6);
  }
  tree.outline(0.45);
  addImage(scene, 'tree', tree);
}
