/**
 * The great ones: what the Shadow made of each place, big as a house. Machines and pollution, never animals.
 * Three pictures each: 0 as it is, 1 gathering itself to strike (its eyes and its edges burn), 2 worn out and
 * open, with the light it was before showing through. Light comes from the upper left.
 */
import Phaser from 'phaser';
import { Pix, addSheet, darken, lighten, mix, rng } from './pixel';

const INK = 0x14121c;
const GLOW = 0xfff29a;
const HOT = 0xff9a4a;

/** Two burning eyes under a heavy brow; wider and hotter when it gathers itself, half closed when it is worn out. */
function eyes(p: Pix, cx: number, cy: number, gap: number, f: number, w = 5): void {
  for (const s of [-1, 1]) {
    const x = cx + s * gap - Math.floor(w / 2);
    if (f === 2) {
      p.rect(x, cy + 1, w, 1, darken(GLOW, 0.7));
      continue;
    }
    p.rect(x, cy - (f === 1 ? 1 : 0), w, f === 1 ? 4 : 3, f === 1 ? 0xffffff : GLOW);
    p.rect(x, cy + 1, w, 1, f === 1 ? HOT : 0xffc85a);
    p.line(x - (s < 0 ? 1 : -w), cy - 4, x + (s < 0 ? w : -1), cy - 2, INK);
  }
}

/** The heart of light that shows when it is worn out: a warm core with a pale ring. */
function core(p: Pix, cx: number, cy: number, r: number): void {
  p.ellipse(cx, cy, r + 2, r + 2, 0xffe6a0);
  p.ellipse(cx, cy, r, r, 0xfff8d8);
  p.ellipse(cx - 1, cy - 1, r * 0.45, r * 0.45, 0xffffff);
}

/** The Great Slick: a hill of black oil standing out of the river, with a rainbow sheen on its skin. */
function chiazza(f: number): Pix {
  const p = new Pix(96, 60);
  const oil = 0x2a2238;
  const sag = f === 2 ? 5 : 0;
  p.ellipseShaded(48, 44 + sag / 2, 44, 14 - sag / 3, oil);
  p.ellipseShaded(46, 30 + sag, 32, 20 - sag / 2, oil);
  p.ellipseShaded(30, 38 + sag, 18, 13, oil);
  p.ellipseShaded(68, 38 + sag, 18, 12, oil);
  // the sheen: thin bands of colour sliding over the skin
  const bands = [0x7a4ab0, 0x3a8a9a, 0xb07a3a, 0x4a6ab0];
  for (let i = 0; i < 4; i++) for (let x = -14; x <= 14; x++) p.set(34 + i * 7 + x, 19 + sag + i * 3 + Math.round(Math.sin((x + i * 5) / 5) * 2 + (x * x) / 60), bands[i]);
  // it drips back into the water
  for (const [x, h] of [[12, 5], [24, 8], [40, 4], [58, 7], [74, 5], [86, 3]]) p.rect(x, 54, 2, h - (f === 1 ? 2 : 0), darken(oil, 0.8));
  if (f === 2) core(p, 47, 36, 6);
  else {
    eyes(p, 46, 28, 9, f, 6);
    // a mouth of tar, open when it is about to spit
    if (f === 1) p.ellipse(46, 40, 7, 4, INK);
    else p.rect(40, 39, 13, 1, INK);
  }
  p.outline(0.5);
  return p;
}

/** The Great Pump: a rusted tank on iron legs, a wide mouth that drinks the marsh, a chimney, a gauge. */
function idrovora(f: number): Pix {
  const p = new Pix(88, 92);
  const rust = 0x8a5a3a;
  const iron = 0x4a4658;
  // legs planted in the mud
  for (const x of [18, 40, 62]) {
    p.shaded(x, 62, 7, 30, iron);
    p.rect(x - 2, 88, 11, 4, darken(iron, 0.8));
  }
  p.line(20, 66, 44, 86, darken(iron, 0.8));
  p.line(44, 66, 66, 86, darken(iron, 0.8));
  // the tank
  p.ellipseShaded(46, 44, 30, 24, rust);
  p.rect(18, 40, 58, 3, darken(rust, 0.7)); // a riveted band
  for (let x = 20; x < 76; x += 6) p.set(x, 41, lighten(rust, 0.4));
  for (const [x, y] of [[30, 30], [58, 52], [36, 58], [62, 34]]) p.ellipse(x, y, 4, 3, darken(rust, 0.78)); // rust blooms
  // the chimney, and the smoke of the fire inside
  p.shaded(52, 4, 10, 20, iron);
  p.rect(50, 4, 14, 3, darken(iron, 0.8));
  for (const [x, y, r] of f === 1 ? [[56, 0, 5], [62, 2, 4], [50, 1, 3]] : [[57, 1, 3]]) p.ellipse(x, y, r, r - 1, 0x5a566a);
  // the mouth: a funnel towards the water it drinks, on the left
  p.ellipseShaded(12, 50, 11, 15, iron);
  p.ellipse(10, 50, 7, 11, f === 1 ? 0x3a1a4a : INK);
  if (f === 1) for (const y of [42, 50, 58]) p.rect(2, y, 8, 1, 0x9a7ad0); // what it draws in
  // the gauge: its one eye
  p.ellipse(46, 30, 8, 8, 0xd8d4c8);
  p.ellipse(46, 30, 6, 6, f === 2 ? 0x8a8690 : f === 1 ? 0xff6a4a : GLOW);
  p.line(46, 30, f === 1 ? 51 : 43, f === 1 ? 27 : 26, INK);
  if (f === 2) {
    // the hatch has sprung open: the clean water it holds shines inside
    p.rect(34, 44, 24, 16, INK);
    core(p, 46, 52, 5);
    p.rect(58, 42, 3, 20, darken(rust, 0.6));
    for (const [x, y] of [[30, 20], [64, 16], [70, 26]]) p.ellipse(x, y, 4, 3, 0xe8e8f0); // steam
  }
  p.outline(0.5);
  return p;
}

/** The Great Drought: a ball of dust and heat with a skin of cracked earth and a crown of burning air. */
function arsura(f: number): Pix {
  const p = new Pix(84, 84);
  const r = rng(41);
  const earth = 0xa8683a;
  const c = 42;
  // the crown: tongues of hot air all around, longer when it gathers itself
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const len = (f === 1 ? 40 : f === 2 ? 30 : 35) + (i % 2) * 3;
    for (let k = 26; k < len; k++) {
      const wdt = Math.max(0, 3 - (k - 26) / 4);
      for (let w = -wdt; w <= wdt; w++) p.set(c + Math.cos(a) * k - Math.sin(a) * w, c + Math.sin(a) * k + Math.cos(a) * w, k > len - 4 ? 0xffe27a : f === 1 ? 0xff8a3a : 0xe07a3a);
    }
  }
  p.ellipseShaded(c, c, 27, 27, earth);
  // cracks in the dry skin
  for (let i = 0; i < 9; i++) {
    let x = c + (r() - 0.5) * 36;
    let y = c + (r() - 0.5) * 36;
    for (let k = 0; k < 9; k++) {
      if ((x - c) ** 2 + (y - c) ** 2 < 24 * 24) p.set(x, y, f === 2 ? 0xfff2b0 : f === 1 ? 0xffb04a : darken(earth, 0.55));
      x += r() < 0.5 ? 1 : -1;
      y += 1;
    }
  }
  if (f === 2) core(p, c, c + 2, 7);
  else eyes(p, c, c - 4, 9, f, 6);
  if (f !== 2) p.rect(c - 6, c + 9, 12, f === 1 ? 3 : 1, INK);
  p.outline(0.5);
  return p;
}

/** The Great Drill: a tower of girders on a box of engines, a flame on top, a bit that bites the ice. */
function trivella(f: number): Pix {
  const p = new Pix(84, 100);
  const iron = 0x5a5870;
  const red = 0x9a4a3a;
  // the tower: two legs meeting at the top, braced with crosses
  for (let y = 12; y < 70; y++) {
    const half = 4 + ((y - 12) / 58) * 20;
    p.rect(42 - half, y, 3, 1, iron);
    p.rect(42 + half - 2, y, 3, 1, darken(iron, 0.75));
  }
  for (let y = 18; y < 66; y += 12) {
    const h0 = 4 + ((y - 12) / 58) * 20;
    const h1 = 4 + ((y - 0) / 58) * 20;
    p.line(42 - h0, y, 42 + h1, y + 12, darken(iron, 0.85));
    p.line(42 + h0, y, 42 - h1, y + 12, iron);
    p.rect(42 - h1, y + 12, h1 * 2, 1, lighten(iron, 0.2));
  }
  // the flame that never goes out
  const fl = f === 1 ? 12 : f === 2 ? 3 : 8;
  p.ellipse(42, 10 - fl / 2, 4 + fl / 4, fl / 2 + 2, 0xff8a3a);
  p.ellipse(42, 11 - fl / 3, 2 + fl / 6, fl / 3 + 1, 0xffe27a);
  p.rect(39, 10, 7, 3, darken(iron, 0.7));
  // the drill string and the bit
  p.rect(41, 14, 3, 76, 0x3a3848);
  for (let k = 0; k < 6; k++) p.rect(39 + (k % 2), 88 + k * 2, 7 - k, 2, k % 2 ? 0x8a8898 : 0x5a5868);
  // the engine house on its sledge
  p.shaded(10, 66, 64, 22, red);
  p.rect(10, 74, 64, 2, darken(red, 0.7));
  p.rect(4, 88, 76, 5, iron);
  p.rect(4, 92, 76, 2, darken(iron, 0.7));
  for (const x of [14, 30, 58]) p.rect(x, 69, 8, 4, f === 1 ? HOT : 0x2a2838); // windows: lit when the engines roar
  if (f === 2) {
    p.rect(30, 70, 24, 16, INK); // a panel has blown off
    core(p, 42, 78, 5);
  } else eyes(p, 42, 80, 8, f, 5);
  p.outline(0.5);
  return p;
}

/** The Island of Plastic: bags, bottles, nets and floats knotted into one drifting heap. */
function isola(f: number): Pix {
  const p = new Pix(108, 60);
  const r = rng(77);
  const pale = [0xc8d0e0, 0xb8c0d8, 0xd8d0c8, 0xa8b8d0];
  const caps = [0xe05a5a, 0x5a9ae0, 0xe0c04a, 0x5ac08a, 0xe08a3a];
  const open = f === 2 ? 7 : 0;
  // the heap: pale bags like blisters, two lobes that part when it is worn out
  for (let i = 0; i < 26; i++) {
    const left = i % 2 === 0;
    const x = 54 + (left ? -1 : 1) * (6 + open + r() * 38);
    const y = 34 + (r() - 0.5) * 30 + Math.abs(x - 54) * 0.12;
    p.ellipseShaded(x, y, 7 + r() * 6, 5 + r() * 5, shadow(pale[i % 4]));
  }
  // bottles, each with its cap
  for (let i = 0; i < 9; i++) {
    const x = 12 + r() * 80;
    const y = 16 + r() * 30;
    p.shaded(x, y, 9, 4, shadow(0x9ad0c8));
    p.rect(x + 9, y + 1, 2, 2, caps[i % 5]);
  }
  // a net thrown over it all
  for (let x = 8; x < 100; x += 7) for (let k = 0; k < 22; k++) if ((k + x) % 3) p.set(x + k * 0.5, 14 + k * 1.6, 0x4a5a6a);
  // floats on its rim
  for (const x of [10, 30, 78, 98]) p.ellipseShaded(x, 46, 4, 4, shadow(0xe07a3a));
  if (f === 2) {
    p.ellipse(54, 34, 9, 14, INK);
    core(p, 54, 34, 6);
  } else {
    p.ellipse(54, 32, 20, 10, 0x2a2838);
    eyes(p, 54, 31, 8, f, 6);
  }
  p.outline(0.5);
  return p;
}
function shadow(c: number): number {
  return mix(c, 0x4a3a6a, 0.28);
}

/** The Great Pallor: a hot white current wound around the bare bones of a reef. */
function pallore(f: number): Pix {
  const p = new Pix(92, 80);
  const r = rng(23);
  const bone = 0xe8e4d8;
  // the bones of dead coral, branching up and out
  const branch = (x: number, y: number, a: number, len: number, w: number) => {
    for (let k = 0; k < len; k++) {
      const px = x + Math.cos(a) * k;
      const py = y + Math.sin(a) * k;
      p.ellipse(px, py, w, w, k % 5 === 4 ? darken(bone, 0.82) : bone);
    }
    if (len > 9) {
      branch(x + Math.cos(a) * len, y + Math.sin(a) * len, a - 0.5 - r() * 0.3, len * 0.62, Math.max(1, w - 0.6));
      branch(x + Math.cos(a) * len, y + Math.sin(a) * len, a + 0.45 + r() * 0.3, len * 0.62, Math.max(1, w - 0.6));
    }
  };
  for (const [x, a] of [[26, -2.0], [46, -1.57], [66, -1.15]] as [number, number][]) branch(x, 66, a, 20, 2.6);
  p.ellipseShaded(46, 68, 30, 9, darken(bone, 0.8));
  // the warm current: a pale veil coiled around them, thicker when it gathers itself
  const veil = f === 1 ? 0xffd0c0 : 0xf4e8f0;
  for (let k = 0; k < 150; k++) {
    const a = k / 11;
    const rad = 10 + k * 0.17;
    const x = 46 + Math.cos(a) * rad * 1.25;
    const y = 38 + Math.sin(a) * rad * 0.8;
    if ((k >> 2) % 3 !== 0 || f === 1) p.ellipse(x, y, f === 1 ? 2 : 1.4, 1.2, veil);
  }
  if (f === 2) core(p, 46, 38, 7);
  else {
    p.ellipse(46, 38, 14, 9, 0x6a5a78);
    eyes(p, 46, 37, 7, f, 5);
  }
  // a dark rim: bone white would melt into pale water
  p.outline(0.45, 0x3a2e58);
  return p;
}

/** The Great Silence: a wall of grey mist that swallows every sound, with two heavy eyes that never blink. */
function silenzio(f: number): Pix {
  const p = new Pix(96, 84);
  const fog = f === 2 ? 0x8a8a9e : 0x6a6a80;
  for (const [x, y, rx, ry] of [
    [48, 50, 40, 22], [24, 58, 22, 16], [72, 58, 22, 16], [36, 32, 24, 20], [62, 30, 24, 20], [48, 18, 18, 14], [14, 68, 12, 9], [82, 68, 12, 9], [48, 70, 34, 10],
  ] as [number, number, number, number][])
    p.ellipseShaded(x, y, rx, ry, fog);
  // tatters hanging from its hem
  for (let x = 10; x < 88; x += 6) p.rect(x, 76, 3, 3 + ((x * 7) % 5), darken(fog, 0.8));
  // the grey swallows colour: faint ghosts of windows and signs, washed out
  for (const [x, y] of [[20, 52], [70, 48], [58, 62], [30, 66]]) p.rect(x, y, 5, 4, lighten(fog, 0.12));
  if (f === 2) {
    p.ellipse(48, 42, 12, 12, 0xa8a4b4);
    core(p, 48, 42, 7);
  } else {
    p.ellipse(48, 38, 24, 11, darken(fog, 0.62));
    eyes(p, 48, 37, 10, f, 7);
    // no mouth: where it should be, a seam
    p.rect(40, 54, 16, 1, darken(fog, 0.5));
    if (f === 1) for (let x = 41; x < 56; x += 3) p.rect(x, 53, 1, 3, darken(fog, 0.5));
  }
  p.outline(0.45);
  return p;
}

/** The Great Landslide: boulders, mud and broken trunks rolled into one, where the frozen ground let go. */
function frana(f: number): Pix {
  const p = new Pix(100, 84);
  const rock = 0x7a7480;
  const mud = 0x6a4a38;
  const split = f === 2 ? 5 : 0;
  p.ellipseShaded(50, 62, 44, 18, mud);
  // trunks snapped and carried along
  for (const [x, y, a] of [[18, 40, -0.5], [78, 34, 0.6], [52, 16, 1.4]] as [number, number, number][])
    for (let k = -12; k <= 12; k++) for (let w = -2; w <= 2; w++) p.set(x + Math.cos(a) * k - Math.sin(a) * w, y + Math.sin(a) * k + Math.cos(a) * w, w === -2 ? 0x9a7a52 : Math.abs(k) === 12 ? 0xd8b888 : 0x6a4a30);
  // the boulders
  for (const [x, y, rx, ry] of [
    [30 - split, 44, 20, 18], [66 + split, 46, 22, 19], [48 - split, 26, 18, 15], [70 + split, 26, 12, 10], [22 - split, 64, 12, 9], [82 + split, 62, 12, 10],
  ] as [number, number, number, number][]) {
    p.ellipseShaded(x, y, rx, ry, rock);
    p.line(x - rx * 0.5, y - ry * 0.2, x + rx * 0.1, y + ry * 0.5, darken(rock, 0.6));
  }
  // a last patch of old snow on its back
  p.ellipse(44 - split, 14, 10, 3, 0xe8f0f8);
  if (f === 2) {
    p.ellipse(50, 44, 7, 16, INK);
    core(p, 50, 44, 6);
  } else {
    p.ellipse(48, 46, 15, 8, INK);
    eyes(p, 48, 45, 7, f, 5);
    if (f === 1) for (const [x, y] of [[20, 30], [80, 50], [56, 14], [34, 60]]) p.line(x, y, x + 5, y + 4, HOT); // seams glowing
  }
  p.outline(0.5);
  return p;
}

/** The Great Tangle: dead roots knotted under the cave's roof, weeping oil, with a dim heart in the middle. */
function groviglio(f: number): Pix {
  const p = new Pix(100, 58);
  const r = rng(12);
  // pale dead wood: it must read against the dark of a cave
  const root = 0x8e6c80;
  // roots falling from the roof and curling back on themselves
  const strand = (x: number, y: number, a: number, len: number, w: number, bend: number) => {
    for (let k = 0; k < len; k++) {
      p.ellipse(x, y, w, w, k % 4 === 0 ? lighten(root, 0.14) : k % 4 === 2 ? darken(root, 0.75) : root);
      a += bend + Math.sin(k / 5) * 0.05;
      x += Math.cos(a) * 1.4;
      y += Math.sin(a) * 1.4;
      w = Math.max(0.8, w - 0.05);
    }
  };
  for (let i = 0; i < 13; i++) strand(6 + i * 7.3, 0, 1.57 + (i - 6) * 0.07, 26 + r() * 16, 2.6, (r() - 0.5) * 0.09);
  // the knot
  p.ellipseShaded(50, 24, 30, 17, root);
  for (let i = 0; i < 10; i++) strand(26 + r() * 48, 12 + r() * 20, r() * 6.28, 16, 1.8, 0.16);
  // oil weeping from the tips
  for (const [x, y] of [[14, 44], [34, 50], [66, 52], [84, 42], [50, 46]]) {
    p.ellipse(x, y, 1.6, 2.4, 0x5a2a7a);
    if (f === 1) p.ellipse(x, y + 5, 1.2, 1.8, 0xa860d8);
  }
  if (f === 2) core(p, 50, 24, 7);
  else {
    p.ellipse(50, 24, 15, 8, INK);
    eyes(p, 50, 23, 7, f, 5);
  }
  p.outline(0.5);
  return p;
}

export const GREAT_ART: Record<string, (f: number) => Pix> = { chiazza, idrovora, arsura, trivella, isola, pallore, silenzio, frana, groviglio };

export function makeGreats(scene: Phaser.Scene): void {
  for (const [key, draw] of Object.entries(GREAT_ART)) addSheet(scene, key, [0, 1, 2].map(draw));
}
