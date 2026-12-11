/**
 * Enemies of the Shadow (machines and pollution, never animals) and the scenery objects that the levels
 * and spells transform: stumps, giant trees, mounds, springs, ice, corals, houses on stilts.
 * Everything faces right, light comes from the upper left, and each sprite ends with an outline.
 */
import Phaser from 'phaser';
import { Pix, EMPTY, addImage, addSheet, darken, lighten, mix, rng } from './pixel';

const INK = 0x1a1a24;
const GLOW = 0xfff29a; // the Shadow's eyes

/** A dark purple-grey tint for things the Shadow has taken over. */
const shadowed = (c: number, t = 0.22): number => mix(c, 0x4a3a6a, t);

/** Fills a rotated rectangle (centre cx,cy, size w x h, angle in radians); `col` picks the colour per local point. */
function rotRect(p: Pix, cx: number, cy: number, w: number, h: number, ang: number, col: (u: number, v: number) => number | undefined): void {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const r = Math.ceil(Math.hypot(w, h) / 2) + 1;
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      const dx = x - cx;
      const dy = y - cy;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      if (Math.abs(u) > w / 2 || Math.abs(v) > h / 2) continue;
      const c = col(u, v);
      if (c !== undefined) p.set(x, y, c);
    }
}

/** Nearest-neighbour upscale. */
function scale(src: Pix, k: number): Pix {
  const p = new Pix(src.w * k, src.h * k);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) p.data[y * p.w + x] = src.get(Math.floor(x / k), Math.floor(y / k));
  return p;
}

// ------------------------------------------------------------------------------------------ enemies

/** The bulldozer body on a 32x24 grid, without outline. */
function dozer(f: number): Pix {
  const p = new Pix(32, 24);
  const yel = shadowed(0xc0a448);
  const grey = shadowed(0x8a8a98);
  const dk = 0x2e2a3a;
  // tracks: the tread ticks roll between frames
  p.ellipse(5, 19, 3.5, 3.5, dk);
  p.ellipse(24, 19, 3.5, 3.5, dk);
  p.rect(5, 15, 20, 8, dk);
  for (let x = 2; x < 28; x++) {
    if ((x + f) % 3 === 0) {
      p.set(x, 15, 0x5a5468);
      p.set(x, 22, 0x14121c);
    }
  }
  for (const x of [5, 13, 21]) {
    p.ellipseShaded(x + 1, 19, 2, 2, 0x6a6478);
    p.set(x + 1, 19, 0x2a2638);
  }
  // hull and cabin
  p.shaded(4, 12, 22, 4, yel);
  p.shaded(6, 2, 12, 11, yel);
  p.shaded(16, 8, 10, 5, shadowed(0xb09840));
  p.rect(5, 2, 14, 1, lighten(yel, 0.3)); // roof lip
  // the window with the Shadow's eyes
  p.rect(8, 4, 8, 6, 0x1c1628);
  p.rect(8, 4, 8, 1, 0x3a3050);
  p.rect(9, 6, 2, 2, GLOW);
  p.rect(13, 6, 2, 2, GLOW);
  p.set(9, 6, 0xffffff);
  p.set(13, 6, 0xffffff);
  p.rect(9, 8, 2, 1, 0x8a7a30); // glow trail
  p.rect(13, 8, 2, 1, 0x8a7a30);
  // exhaust and a puff of smoke
  p.rect(21, 4, 2, 5, 0x3a3644);
  p.rect(21, 3, 2, 1, 0x5a566a);
  p.ellipse(22 + (f === 1 ? 1 : 0), 1 + (f === 2 ? 1 : 0), 2, 1, 0x8a7a9a);
  // blade and its arm
  p.line(24, 15, 27, 16, 0x5a5668);
  p.line(24, 16, 27, 17, 0x4a4658);
  p.shaded(27, 7, 4, 14, grey);
  p.rect(27, 7, 4, 1, lighten(grey, 0.35));
  p.rect(30, 8, 1, 12, darken(grey, 0.6));
  // rust
  for (const [x, y] of [[8, 12], [12, 13], [20, 10], [10, 11], [23, 14], [28, 14], [29, 10]]) p.set(x, y, 0x9a5a30);
  p.rect(14, 13, 2, 1, 0x7a4a30);
  return p;
}

function ruspa(f: number): Pix {
  // a bulldozer stands taller than a person: drawn at twice the size of the first sketch
  const p = scale(dozer(f), 2);
  p.outline(0.5);
  return p;
}

/** The boss Great Bulldozer: bigger, with stacks, a spiked blade and fierce (never cruel) eyes. Frame 2 is stuck in mud. */
function granruspa(f: number): Pix {
  return half(scale(granruspa0(f), 3));
}

/** A sprite at half its size: with `scale(p, 3)` before it, one and a half times the first one. */
function half(src: Pix): Pix {
  const p = new Pix(src.w >> 1, src.h >> 1);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) p.set(x, y, src.get(x * 2, y * 2));
  return p;
}

function granruspa0(f: number): Pix {
  const base = scale(dozer(f % 2 === 0 ? f : 1), 2);
  const p = new Pix(64, 48);
  p.blit(base, 0, 0);
  // a second exhaust stack and bigger puffs of smoke
  p.shaded(33, 6, 4, 14, 0x3a3644);
  p.rect(32, 4, 6, 3, 0x5a566a);
  p.ellipse(35, 1, 4, 2, 0x7a6a8a);
  p.ellipse(44, -1, 3, 2, 0x6a5a7a);
  // rivets and panel lines on the cabin
  for (const [x, y] of [[14, 6], [34, 6], [14, 24], [34, 24], [10, 28], [44, 28]]) p.set(x, y, 0x6a5a3a);
  p.line(12, 24, 34, 24, 0x7a6a30);
  // spikes along the blade
  for (let y = 16; y <= 40; y += 6) {
    p.rect(62, y, 2, 3, 0xb0b0c0);
    p.set(63, y + 1, 0xe8e8f4);
  }
  // wider eyes, a soft glow
  p.rect(18, 12, 4, 4, GLOW);
  p.rect(26, 12, 4, 4, GLOW);
  p.rect(18, 12, 2, 2, 0xffffff);
  p.rect(26, 12, 2, 2, 0xffffff);
  p.rect(17, 17, 6, 1, 0x6a5a28);
  p.rect(25, 17, 6, 1, 0x6a5a28);
  p.line(16, 10, 22, 11, 0x1c1628); // heavy brow
  p.line(32, 10, 26, 11, 0x1c1628);
  p.relief(0.12);
  if (f === 2) {
    // stuck: tilted back (the nose lifts), the tracks buried in mud
    const q = new Pix(64, 48);
    for (let x = 0; x < 64; x++) {
      const dy = Math.round(-(x - 14) * 0.16) + 8;
      for (let y = 0; y < 48; y++) {
        const c = p.get(x, y);
        if (c !== EMPTY) q.set(x, y + dy, c);
      }
    }
    // the eyes droop: a tired line over the glow
    q.rect(18, 22, 4, 2, 0x1c1628);
    q.rect(26, 20, 4, 2, 0x1c1628);
    const mud = 0x6a4a34;
    q.ellipseShaded(30, 47, 32, 9, mud);
    for (const [x, y, r] of [[6, 40, 4], [20, 38, 5], [40, 38, 5], [54, 41, 4], [30, 36, 4]] as [number, number, number][]) q.ellipseShaded(x, y + 5, r, 3, mud);
    for (const [x, y] of [[10, 41], [26, 40], [44, 39], [34, 43], [16, 44]]) q.rect(x, y, 3, 1, 0x4a3224); // wet swirls
    for (const [x, y] of [[12, 40], [30, 38], [48, 40]]) q.set(x, y, 0x9a7a5a);
    q.ellipse(52, 32, 1, 2, 0x6a4a34); // a splash of mud in the air
    q.set(52, 29, 0x8a6a4a);
    q.outline(0.5);
    return q;
  }
  p.outline(0.5);
  return p;
}

/** A water pump on a tripod: the piston goes up and down, a hose runs into the ground. */
function pompa(f: number): Pix {
  const p = new Pix(24, 28);
  const metal = shadowed(0x7a8090, 0.28);
  const dk = 0x2e2a3a;
  p.rect(1, 27, 22, 1, 0x4a3a34); // ground
  // tripod
  p.line(12, 13, 4, 26, 0x4a4658);
  p.line(13, 13, 21, 26, 0x3a3648);
  p.line(12, 14, 12, 26, 0x5a5668);
  p.rect(3, 26, 3, 1, dk);
  p.rect(19, 26, 3, 1, dk);
  // hose into the ground on the left
  p.line(8, 16, 3, 19, 0x34303e);
  p.line(8, 17, 3, 20, 0x4a4658);
  p.line(3, 19, 2, 26, 0x34303e);
  p.line(4, 19, 3, 26, 0x4a4658);
  // piston rod and cap
  const py = [3, 5, 7][f];
  p.rect(11, py + 2, 2, 9, 0xa8a8b8);
  p.rect(11, py + 2, 1, 9, 0xd8d8e8);
  p.shaded(8, py, 8, 3, 0x6a6678);
  // pump body, with a dull purple window
  p.shaded(7, 11, 10, 8, metal);
  p.rect(9, 13, 6, 4, 0x2a1e44);
  p.rect(9, 13, 6, 1, 0x4a3a78);
  p.set(10, 15, 0xd8a0ff);
  p.set(13, 15, 0xd8a0ff);
  p.set(10, 14, 0xffffff);
  p.set(13, 14, 0xffffff);
  p.set(8, 12, 0x9a5a30); // rust
  p.set(15, 18, 0x9a5a30);
  // a dull purple glow seeping out
  for (const [x, y] of [[6, 10], [17, 10], [5, 14], [18, 15], [12, 20]]) p.set(x, y, (x + y + f) % 2 ? 0x6a4a9a : 0x8a6ab8);
  p.outline(0.5);
  return p;
}

/** A heat wave: a shimmering orange-red blob with soft edges and two small eyes; it wobbles. */
function caldana(f: number): Pix {
  const p = new Pix(20, 20);
  const ph = f * 2.1;
  for (let y = 0; y < 20; y++)
    for (let x = 0; x < 20; x++) {
      const dx = (x - 10) / 8;
      const dy = (y - 10.5) / 8.5;
      const r = Math.hypot(dx, dy);
      const wob = 0.13 * Math.sin(Math.atan2(dy, dx) * 3 + ph) + 0.07 * Math.sin(y * 0.8 + ph);
      if (r < 1 + wob) p.set(x, y, r < 0.4 ? 0xffc060 : r < 0.68 ? 0xff9040 : r < 0.88 ? 0xee5a30 : 0xd03a2a);
      else if (r < 1.16 + wob && (x + y) % 2 === 0) p.set(x, y, 0xff8a50); // soft, shimmering edge
    }
  // lighter streaks, as if the air bends
  for (const [x, y] of [[7, 5], [8, 5], [12, 13], [13, 13], [6, 14]]) p.set(x + (f === 1 ? 1 : 0), y, 0xffe090);
  p.rect(7, 9, 2, 2, 0x3a1410);
  p.rect(12, 9, 2, 2, 0x3a1410);
  p.set(7, 9, 0xffe8c0);
  p.set(12, 9, 0xffe8c0);
  p.rect(9, 13, 3, 1, 0x7a2a20);
  return p;
}

/** A small whirl of dark smoke, spinning between frames. */
function vortice(f: number): Pix {
  const p = new Pix(20, 28);
  const ph = f * 2.094;
  for (let y = 1; y < 27; y++) {
    const t = y / 26;
    const cx = 10 + Math.sin(y * 0.45 + ph) * 2.2;
    const w = 1.6 + (1 - t) * 6.5;
    for (let x = Math.floor(cx - w); x <= Math.ceil(cx + w); x++) {
      const u = (x - cx) / w;
      if (Math.abs(u) > 1) continue;
      const s = Math.sin(u * 2.2 + y * 0.55 - ph * 1.3);
      p.set(x, y, s > 0.45 ? 0x8a7a70 : s > -0.3 ? 0x6a5a54 : 0x4a3e3c);
    }
  }
  p.set(8, 10, GLOW);
  p.set(12, 10, GLOW);
  p.set(8, 11, 0x8a7a30);
  p.set(12, 11, 0x8a7a30);
  for (const [x, y] of [[3, 6], [17, 12], [4, 20], [16, 3]]) p.set(x + (f === 1 ? 1 : f === 2 ? -1 : 0), y, 0x7a6a64); // flying dust
  p.outline(0.5);
  return p;
}

/** The Eye of the Storm: a dark cloud with one big eye. Frame 0 closed, 1 half open, 2 wide open (vulnerable). */
function occhio(f: number): Pix {
  const p = new Pix(96, 64);
  const cl = 0x4a4e6a;
  for (const [x, y, rx, ry] of [
    [48, 42, 34, 15], [20, 40, 17, 12], [76, 40, 17, 12], [30, 28, 18, 15], [66, 28, 18, 15], [48, 20, 24, 15], [12, 46, 10, 8], [84, 46, 10, 8],
  ] as [number, number, number, number][])
    p.ellipseShaded(x, y, rx, ry, cl);
  // soft lighter puffs on the top-left, deeper at the bottom
  p.ellipse(30, 18, 8, 3, 0x6a6e8a);
  p.ellipse(52, 9, 10, 2, 0x6a6e8a);
  // the eye socket
  const ex = 48;
  const ey = 31;
  p.ellipse(ex, ey, 22, 14, 0x2a2438);
  if (f === 0) {
    // closed: the lid fills the socket, a dark line and two soft lashes of cloud
    p.ellipse(ex, ey, 21, 13, 0x3e4260);
    p.ellipse(ex - 4, ey - 4, 12, 4, 0x4e5270);
    for (let x = -18; x <= 18; x++) p.set(ex + x, ey + 2 + Math.round((x * x) / 120), 0x1a1624);
    for (let x = -18; x <= 18; x++) p.set(ex + x, ey + 3 + Math.round((x * x) / 120), 0x2a2438);
    p.set(ex - 21, ey - 1, 0x1a1624);
    p.set(ex + 21, ey - 1, 0x1a1624);
  } else {
    // the eyeball, with the lid covering the top (more as it opens less)
    const lid = f === 1 ? 0 : -9; // y below which the eyeball is visible
    for (let y = ey - 13; y <= ey + 13; y++)
      for (let x = ex - 21; x <= ex + 21; x++) {
        const d = ((x - ex) / 21) ** 2 + ((y - ey) / 13) ** 2;
        if (d > 1) continue;
        const open = y >= ey + lid + Math.round(((x - ex) * (x - ex)) / 90);
        if (open) p.set(x, y, d > 0.8 ? 0xb8b4d0 : 0xe8e4f4);
        else p.set(x, y, 0x3e4260);
      }
    // the iris
    const ir = f === 1 ? 0x9a8ab8 : 0xfff4c0;
    const ring = f === 1 ? 0x6a5a88 : 0xc8a8f0;
    if (f === 2) p.ellipse(ex, ey, 14, 11, 0xf8f0ff); // glow around the iris
    p.ellipse(ex, ey + (f === 1 ? 3 : 0), 9, f === 1 ? 6 : 9, ring);
    p.ellipse(ex, ey + (f === 1 ? 3 : 0), 7.5, f === 1 ? 5 : 7.5, ir);
    p.ellipse(ex + 1, ey + (f === 1 ? 4 : 1), 3, f === 1 ? 2 : 4, 0x2a2438); // pupil
    p.set(ex - 4, ey + (f === 1 ? 1 : -3), 0xffffff);
    p.set(ex - 3, ey + (f === 1 ? 1 : -3), 0xffffff);
    // lid line
    if (f === 1) for (let x = -20; x <= 20; x++) p.set(ex + x, ey + lid + Math.round((x * x) / 90) - 1, 0x1a1624);
    else for (let x = -19; x <= 19; x++) p.set(ex + x, ey - 12 + Math.round((x * x) / 60), 0x1a1624);
  }
  // gentle rain under the cloud (shifts between frames)
  for (const x of [18, 30, 42, 54, 66, 78]) {
    const y = 57 + ((f + (x / 12) | 0) % 3) * 2;
    p.line(x, y, x - 1, y + 2, 0x6a8ab8);
  }
  p.outline(0.55);
  return p;
}

/** A broken solar panel with a bolt, tumbling. */
function rottameDraw(p: Pix, cx: number, cy: number, ang: number, k = 1): void {
  rotRect(p, cx, cy, 13 * k, 8 * k, ang, (u, v) => {
    const edge = Math.abs(u) > 6.2 * k || Math.abs(v) > 3.2 * k;
    if (u > 3 * k && v < -0.5 * k + (u - 3 * k)) return undefined; // the broken corner
    if (edge) return shadowed(0x9a9aa6, 0.3);
    const cell = Math.floor((u + 7 * k) / (3 * k)) + Math.floor((v + 4 * k) / (3 * k));
    return (Math.round(u + 7 * k) % Math.max(2, Math.round(3 * k)) === 0 || Math.round(v + 4 * k) % Math.max(2, Math.round(3 * k)) === 0)
      ? shadowed(0x8a9ac8, 0.3)
      : shadowed(cell % 2 ? 0x4a5a8a : 0x3e4e7e, 0.3);
  });
  p.set(cx + Math.cos(ang) * 4.5 * k, cy + Math.sin(ang) * 4.5 * k, 0xe8e8f4); // the bolt
  p.set(cx - Math.cos(ang) * 4.5 * k, cy - Math.sin(ang) * 4.5 * k, 0x6a6a78);
}
function rottame(f: number): Pix {
  const p = new Pix(20, 20);
  rottameDraw(p, 10, 10, (f * Math.PI) / 3 + 0.3, 1.2);
  p.outline(0.5);
  return p;
}

/** The Cloud of Junk: panels, bolts and a dish circling a dark core. */
function nuberottami(f: number): Pix {
  const p = new Pix(80, 56);
  const cx = 40;
  const cy = 28;
  const pieces: { a: number; kind: number }[] = [];
  for (let i = 0; i < 9; i++) pieces.push({ a: (i / 9) * Math.PI * 2 + f * 0.3 + (i % 2) * 0.1, kind: i % 3 });
  const draw = (back: boolean) => {
    for (const pc of pieces) {
      const s = Math.sin(pc.a);
      if ((s < 0) !== back) continue;
      const k = back ? 0.75 : 1;
      const x = cx + Math.cos(pc.a) * (30 + (pc.kind === 2 ? 4 : 0));
      const y = cy + s * (17 + (pc.kind === 1 ? 3 : 0)) + Math.sin(pc.a * 2 + f) * 1.5;
      if (pc.kind === 0) rottameDraw(p, x, y, pc.a * 2 + f * 0.6, k * 1.15);
      else if (pc.kind === 1) {
        // a big bolt
        p.ellipseShaded(x, y, 3 * k, 3 * k, shadowed(0xa8a8b8, 0.3));
        p.rect(x - 1, y - 1, 2, 2, 0x4a4658);
        p.rect(x - 4 * k, y - 1, 2, 2, shadowed(0x8a8a98, 0.3));
      } else {
        // a satellite dish on a stub
        p.ellipseShaded(x, y, 5 * k, 3.5 * k, shadowed(0xc8c8d8, 0.3));
        p.ellipse(x - 1, y - 1, 3 * k, 1.5 * k, 0x6a6a84);
        p.line(x, y, x + 3 * k, y - 4 * k, 0x6a6a78);
        p.set(x + 3 * k, y - 5 * k, 0xff8a8a);
      }
    }
  };
  draw(true);
  // the dark grey core
  p.ellipseShaded(cx, cy, 13, 11, 0x3a3a48);
  p.ellipse(cx - 4, cy - 5, 5, 2, 0x5a5a6e);
  p.rect(cx - 6, cy - 2, 4, 3, GLOW);
  p.rect(cx + 2, cy - 2, 4, 3, GLOW);
  p.set(cx - 6, cy - 2, 0xffffff);
  p.set(cx + 2, cy - 2, 0xffffff);
  p.line(cx - 6, cy - 5, cx - 2, cy - 4, 0x14121c); // heavy brow
  p.line(cx + 6, cy - 5, cx + 2, cy - 4, 0x14121c);
  p.rect(cx - 3, cy + 5, 6, 1, 0x5a5a6e);
  draw(false);
  p.outline(0.5);
  return p;
}

/** A gentle grey mist puff with two sleepy half-closed eyes. */
function nebbia(f: number): Pix {
  const p = new Pix(24, 16);
  const c = 0xc4c8d8;
  const w = [0, 1, -1][f];
  p.ellipseShaded(12, 8, 10 + w, 5, c);
  p.ellipseShaded(7 - w, 9, 5, 4, c);
  p.ellipseShaded(17 + w, 7, 5, 4, c);
  p.ellipseShaded(11, 5, 5, 3, lighten(c, 0.1));
  // wispy bottom edge that drifts
  for (const x of [4, 8, 12, 16, 20]) p.rect(x + (f === 1 ? 1 : f === 2 ? -1 : 0), 13, 2, 1, 0xa4a8bc);
  // sleepy eyes: a pale lid over a dark crescent
  for (const x of [8, 14]) {
    p.rect(x, 8, 3, 2, 0x2a2a3e);
    p.rect(x - 1, 7, 5, 1, 0x6a6a86); // the heavy lid
    p.set(x + 1, 8, 0x8a8aa6);
  }
  p.rect(11, 11, 2, 1, 0x8a8aa2); // a small, sleepy mouth
  p.outline(0.55);
  return p;
}

// ------------------------------------------------------------------------------------------ items

function stump(): Pix {
  const p = new Pix(16, 10);
  const bark = 0x6a4a2e;
  p.rect(2, 4, 12, 6, bark);
  p.rect(1, 8, 14, 2, bark); // the root flare
  p.rect(2, 4, 3, 6, 0x8a6240);
  p.rect(11, 4, 3, 6, 0x4a3220);
  p.rect(13, 8, 2, 2, 0x4a3220);
  for (const [x, y] of [[5, 6], [7, 7], [9, 5], [10, 8], [4, 9]]) p.set(x, y, 0x3a2818);
  p.ellipse(8, 4, 6.5, 2.7, 0x9a7048);
  p.ellipse(8, 4, 5.5, 2.2, 0xe8c88a);
  p.ellipse(8, 4, 3.5, 1.4, 0xd8b070);
  p.ellipse(8, 4, 1.5, 0.6, 0xc89a5a);
  p.set(5, 3, 0xfaeab0);
  p.set(6, 2, 0xfaeab0);
  p.outline();
  return p;
}

function bigtree(): Pix {
  const p = new Pix(48, 96);
  const R = rng(7);
  const bark = 0x6e4a30;
  // trunk with buttress roots: half-width grows towards the base
  for (let y = 14; y < 96; y++) {
    const t = Math.max(0, y - 70);
    const hw = 4.5 + (y < 30 ? (30 - y) * 0.1 : 0) + Math.pow(t, 1.5) * 0.095;
    for (let x = Math.floor(24 - hw); x <= Math.ceil(24 + hw); x++) {
      const u = (x - 24) / hw;
      let c = u < -0.45 ? lighten(bark, 0.2) : u > 0.45 ? darken(bark, 0.7) : bark;
      if (t > 0 && Math.abs(Math.abs(u) - 0.55 - ((y % 7) / 7) * 0.05) < 0.07 && Math.abs(u) < 0.9) c = darken(bark, 0.62); // crevices between buttresses
      p.set(x, y, c);
    }
  }
  for (let i = 0; i < 40; i++) {
    const y = 18 + Math.floor(R() * 60);
    const x = 21 + Math.floor(R() * 7);
    p.set(x, y, darken(bark, 0.7));
    p.set(x, y + 1, darken(bark, 0.7));
  }
  for (const [x, y] of [[21, 50], [22, 52], [20, 62], [26, 40], [22, 70]]) p.rect(x, y, 2, 1, 0x5fa04a); // moss
  // branches up into the crown
  p.line(22, 28, 8, 16, bark);
  p.line(23, 28, 9, 16, darken(bark, 0.8));
  p.line(26, 28, 40, 16, darken(bark, 0.8));
  p.line(25, 28, 39, 16, bark);
  // the broad flat crown
  const g = 0x3f9a4a;
  p.ellipseShaded(24, 10, 23, 8, g);
  p.ellipseShaded(9, 14, 9, 6, g);
  p.ellipseShaded(39, 14, 9, 6, g);
  p.ellipseShaded(24, 5, 15, 5, lighten(g, 0.05));
  for (let i = 0; i < 28; i++) p.set(4 + R() * 40, 3 + R() * 14, i % 3 ? lighten(g, 0.28) : darken(g, 0.7));
  // lianas
  for (const [x, y0, len] of [[8, 18, 36], [14, 18, 22], [19, 17, 14], [30, 17, 18], [35, 18, 30], [42, 18, 40], [6, 18, 20]] as [number, number, number][]) {
    for (let i = 0; i < len; i++) p.set(x + Math.round(Math.sin(i / 4 + x) * 1), y0 + i, i % 6 === 5 ? 0x7ad05a : 0x2f7a3a);
    p.set(x, y0 + len, 0x7ad05a);
  }
  p.outline();
  return p;
}

function mound(): Pix {
  const p = new Pix(32, 18);
  p.ellipseShaded(16, 17, 15, 10, 0x7a5a3a);
  for (const [x, y] of [[8, 14], [14, 15], [22, 14], [26, 16], [18, 12]]) p.set(x, y, 0x5a4028);
  for (const [x, y] of [[6, 13], [12, 11], [20, 10]]) p.set(x, y, 0x9a7a52);
  for (const [x, h] of [[8, 8], [16, 11], [24, 7]]) {
    p.line(x, 9, x, 9 - h + 3, 0x4fae4a);
    p.ellipseShaded(x - 2, 9 - h + 3, 2, 1, 0x7ae05a);
    p.ellipseShaded(x + 2, 9 - h + 2, 2, 1, 0x7ae05a);
    p.set(x, 9 - h + 1, 0xa8f08a);
  }
  for (const x of [3, 12, 21, 29]) p.set(x, 13 + (x % 3), 0x6ad06a); // grass
  p.outline();
  return p;
}

function spring(): Pix {
  const p = new Pix(24, 14);
  p.ellipseShaded(5, 10, 5, 3.5, 0x8a8a96);
  p.ellipseShaded(19, 10, 5, 3.5, 0x7a7a88);
  p.ellipseShaded(12, 12, 8, 2, 0x9a9aa6);
  p.ellipse(12, 10, 6, 2.5, 0x4a9ad0);
  p.ellipse(11, 9, 3, 1, 0x9fe0ff);
  // clear water welling up
  p.line(12, 8, 12, 4, 0xaee8ff);
  p.line(12, 4, 9, 6, 0x9fe0ff);
  p.line(12, 4, 15, 6, 0x9fe0ff);
  for (const [x, y] of [[8, 7], [16, 7], [11, 2], [13, 3]]) p.set(x, y, 0xe8f8ff);
  p.set(12, 3, 0xffffff);
  p.rect(7, 11, 1, 1, 0x5aa04a);
  p.outline();
  return p;
}

function lilypad(): Pix {
  const p = new Pix(20, 6);
  p.ellipse(9.5, 4.5, 9, 1.5, 0x3a8a4a);
  p.ellipse(9.5, 4, 8.5, 1.2, 0x4fae5a);
  p.rect(3, 3, 6, 1, 0x7ad07a);
  p.set(10, 5, 0x2a6a3a);
  // a small pink flower on the right
  for (const [x, y] of [[15, 2], [17, 2], [16, 1], [14, 3], [18, 3]]) p.set(x, y, 0xf890b8);
  p.set(16, 3, 0xf8c8d8);
  p.set(16, 2, 0xffe070);
  p.set(16, 0, 0xfcc0d8);
  p.outline(0.5);
  return p;
}

function iceblock(f: number): Pix {
  const p = new Pix(16, 16);
  p.rect(0, 0, 16, 16, 0xb4dcf4);
  p.rect(0, 0, 16, 1, 0xf4fcff);
  p.rect(0, 0, 1, 16, 0xf4fcff);
  p.rect(1, 1, 1, 14, 0xdcf0fc);
  p.rect(1, 1, 14, 1, 0xdcf0fc);
  p.rect(15, 0, 1, 16, 0x7ab0d8);
  p.rect(0, 15, 16, 1, 0x7ab0d8);
  p.rect(14, 2, 1, 13, 0x98c8e8);
  p.rect(2, 14, 13, 1, 0x98c8e8);
  p.line(3, 5, 6, 3, 0xe8f8ff); // glints inside
  p.line(4, 8, 5, 7, 0xe8f8ff);
  p.set(11, 10, 0x8cc0e4);
  p.set(10, 11, 0x8cc0e4);
  if (f === 1) {
    for (const [x0, y0, x1, y1] of [[6, 1, 7, 6], [7, 6, 5, 9], [5, 9, 8, 12], [8, 12, 8, 15], [7, 6, 11, 8], [11, 8, 13, 11]])
      p.line(x0, y0, x1, y1, 0x4a82b0);
    p.line(8, 1, 8, 5, 0xf4fcff);
  }
  return p;
}

function icesheet(): Pix {
  const p = new Pix(16, 6);
  p.rect(0, 0, 16, 6, 0xcdeaf8);
  p.rect(0, 0, 16, 1, 0xf4fcff);
  p.rect(0, 1, 16, 1, 0xe2f4fc);
  p.rect(0, 4, 16, 1, 0xa8d4ec);
  p.rect(0, 5, 16, 1, 0x8ec0e0);
  for (const [x, y] of [[3, 2], [4, 2], [10, 3], [13, 2], [7, 4]]) p.set(x, y, 0xffffff);
  p.line(6, 2, 8, 3, 0xaed8f0);
  return p;
}

function floe(): Pix {
  const p = new Pix(48, 12);
  for (let x = 1; x < 47; x++) {
    const round = x < 3 || x > 44 ? 1 : 0;
    const depth = 6 + Math.round(1.2 * Math.sin(x * 0.22) + 0.6 * Math.sin(x * 0.5 + 1)) - (x < 6 || x > 41 ? 2 : 0);
    for (let y = 3 + round; y < 3 + depth; y++) {
      const t = (y - 3) / depth;
      let c = y < 5 ? 0xf0faff : t < 0.45 ? 0xcdeaf8 : t < 0.75 ? 0xa8d4ec : 0x80b4d8;
      if (x > 40 && y >= 5) c = darken(c, 0.88);
      if (y === 3 + round) c = 0xffffff;
      p.set(x, y, c);
    }
  }
  p.line(14, 6, 16, 9, 0xe4f4fc);
  p.line(30, 5, 31, 8, 0x8cc0e4);
  p.set(8, 5, 0xe8f6ff);
  p.set(24, 4, 0xe8f6ff);
  p.outline(0.6);
  return p;
}

function mangrove(): Pix {
  const p = new Pix(40, 56);
  const bark = 0x7a5a3a;
  // arching stilt roots, reaching the bottom row
  const root = (x1: number, curve: number) => {
    for (let t = 0; t <= 1.0001; t += 0.02) {
      const x = 20 + (x1 - 20) * t + curve * Math.sin(t * Math.PI) * -0.0;
      const y = 28 + 27 * (1 - Math.pow(1 - t, 2.1)) * 1 + 0;
      const bx = 20 + (x1 - 20) * Math.pow(t, 0.8);
      p.set(bx, 28 + 27 * t - Math.sin(t * Math.PI) * 4 * (curve > 0 ? 1 : 1), bark);
      p.set(bx + 1, 28 + 27 * t - Math.sin(t * Math.PI) * 4, darken(bark, 0.74));
      p.set(bx - 1, 28 + 27 * t - Math.sin(t * Math.PI) * 4, lighten(bark, 0.15));
      void x;
      void y;
    }
  };
  for (const [x1, c] of [[3, 1], [9, 1], [31, 1], [37, 1], [20, 1], [14, 1], [26, 1]] as [number, number][]) root(x1, c);
  p.shaded(17, 18, 6, 16, bark);
  p.rect(17, 18, 1, 16, lighten(bark, 0.22));
  p.rect(22, 18, 1, 16, darken(bark, 0.65));
  // the rounded crown
  const g = 0x3f9a5a;
  p.ellipseShaded(20, 13, 17, 12, g);
  p.ellipseShaded(10, 19, 9, 7, g);
  p.ellipseShaded(30, 19, 9, 7, g);
  p.ellipseShaded(18, 8, 10, 6, lighten(g, 0.06));
  const R = rng(11);
  for (let i = 0; i < 24; i++) p.set(5 + R() * 30, 3 + R() * 22, i % 3 ? lighten(g, 0.3) : darken(g, 0.7));
  p.outline();
  return p;
}

function roottree(): Pix {
  const p = new Pix(40, 52);
  const bark = 0x7a6040;
  // thick trunk, a little curved, flaring at the foot
  for (let y = 14; y < 50; y++) {
    const cxx = 20 + Math.sin(y / 9) * 1.2;
    const hw = 3.3 + (y > 42 ? (y - 42) * 0.45 : 0);
    for (let x = Math.floor(cxx - hw); x <= Math.ceil(cxx + hw); x++) {
      const u = (x - cxx) / hw;
      p.set(x, y, u < -0.4 ? lighten(bark, 0.2) : u > 0.45 ? darken(bark, 0.68) : bark);
    }
  }
  p.line(19, 20, 8, 11, bark); // forks into the umbrella
  p.line(20, 20, 9, 11, darken(bark, 0.8));
  p.line(21, 20, 32, 11, darken(bark, 0.8));
  p.line(20, 20, 31, 11, bark);
  // flat umbrella crown, dry olive
  const g = 0x7a9a42;
  p.ellipseShaded(20, 9, 19, 6, g);
  p.ellipseShaded(9, 12, 9, 4, g);
  p.ellipseShaded(31, 12, 9, 4, g);
  p.ellipse(15, 6, 8, 1.5, lighten(g, 0.15));
  const R = rng(5);
  for (let i = 0; i < 16; i++) p.set(3 + R() * 34, 5 + R() * 9, i % 2 ? lighten(g, 0.28) : darken(g, 0.7));
  p.outline();
  // a few glowing green roots creep out along the ground
  for (const [x0, x1, y1] of [[17, 4, 51], [18, 10, 50], [23, 31, 50], [22, 37, 51], [20, 20, 51]] as [number, number, number][]) {
    p.line(x0, 46, x1, y1, 0x5aff8a);
    p.line(x0 + 1, 46, x1 + 1, y1, 0x2fcf6a);
  }
  for (const [x, y] of [[8, 49], [14, 49], [27, 49], [33, 50], [6, 50]]) p.set(x, y, 0xd0ffe0);
  for (const [x, y] of [[3, 49], [37, 49], [12, 51], [28, 51]]) p.set(x, y, 0x8affb0);
  return p;
}

function smog(): Pix {
  const p = new Pix(32, 28);
  const puffs: [number, number, number, number][] = [[16, 15, 10, 8]];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    puffs.push([16 + Math.cos(a) * 10.5, 14 + Math.sin(a) * 8.5, 5.2 - (i % 2), 4.4 - (i % 2) * 0.8]);
  }
  for (const [x, y, rx, ry] of puffs) p.ellipse(x, y, rx, ry, 0x9a8e84); // lighter, fluffy edges
  for (const [x, y, rx, ry] of puffs) p.ellipse(x + 0.6, y + 0.9, rx - 1.6, ry - 1.4, 0x6e625a); // the thick dark body
  p.ellipse(16, 15, 9, 7, 0x6e625a);
  p.ellipse(16, 15, 6, 5, 0x8a7e74); // a bit lighter in the middle
  p.ellipse(14, 13, 3, 2, 0x978b80);
  p.outline(0.6);
  return p;
}

function anemone(): Pix {
  const p = new Pix(24, 16);
  p.shaded(8, 10, 8, 6, 0xe8e4f0);
  p.rect(9, 11, 1, 5, 0xf8f4ff);
  // many soft tentacles fanning out, each with a swollen tip
  const n = 13;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI * (0.08 + (0.84 * i) / (n - 1));
    const len = 7 + (i % 3);
    const sway = (i % 2) * 0.35;
    for (let t = 0; t <= len; t++) {
      const x = 12 - Math.cos(a) * t * 1.3 * 0.95 + Math.sin(t / 2) * sway;
      const y = 11 + Math.sin(a) * t * 0.95;
      p.set(x, y, i % 2 ? 0xf8f4ff : 0xe4dcf2);
    }
    p.set(12 - Math.cos(a) * len * 1.24, 11 + Math.sin(a) * len * 0.95, 0xfff0f8);
  }
  p.ellipse(12, 11, 3, 1.5, 0xd8cce8); // the mouth
  p.set(12, 11, 0xb8a8d0);
  p.outline(0.8);
  return p;
}

function coral(f: number): Pix {
  const p = new Pix(16, 16);
  const c = 0xf6eef2;
  if (f === 0) {
    // branching
    p.shaded(6, 10, 4, 6, c);
    for (const [x0, y0, x1, y1] of [[7, 10, 3, 5], [8, 10, 8, 2], [9, 10, 13, 5], [4, 7, 1, 6], [12, 7, 14, 4], [8, 6, 5, 3], [8, 6, 11, 3]])
      for (const d of [0, 1]) p.line(x0 + d, y0, x1 + d, y1, d ? 0xdccedc : c);
    for (const [x, y] of [[3, 4], [8, 1], [13, 4], [1, 5], [14, 3], [5, 2], [11, 2]]) p.ellipseShaded(x + 0.5, y + 0.5, 1.2, 1.2, 0xffffff);
  } else if (f === 1) {
    // a lace fan
    p.rect(7, 12, 3, 4, 0xdccedc);
    p.ellipseShaded(8, 8, 7, 6, c);
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (1.1 + (0.8 * i) / 8);
      p.line(8, 13, 8 + Math.cos(a) * 8, 13 + Math.sin(a) * 9, 0xdccedc);
    }
    for (let y = 2; y < 13; y += 3) for (let x = 2; x < 15; x += 2) if (Math.hypot((x - 8) / 7, (y - 8) / 6) < 0.9 && (x + y) % 2 === 0) p.set(x, y, 0xffffff);
  } else {
    // a brain coral dome
    p.ellipseShaded(8, 11, 7, 5, c);
    p.rect(2, 14, 12, 2, 0xdccedc);
    for (const [x0, y0, x1, y1] of [[4, 9, 7, 8], [7, 8, 10, 9], [9, 11, 12, 11], [4, 12, 8, 12], [6, 10, 6, 11], [10, 9, 10, 10]]) p.line(x0, y0, x1, y1, 0xd2c2d6);
    p.set(5, 8, 0xffffff);
    p.set(6, 8, 0xffffff);
  }
  p.outline(0.82);
  return p;
}

function clock(): Pix {
  const p = new Pix(12, 12);
  p.ellipseShaded(3, 1.5, 2, 1.5, 0xe0b040); // bells
  p.ellipseShaded(8, 1.5, 2, 1.5, 0xe0b040);
  p.set(5, 2, 0x8a6a20);
  p.set(6, 2, 0x8a6a20);
  p.ellipseShaded(6, 6.5, 5, 4.5, 0xd8483a); // case
  p.ellipse(6, 6.5, 3.6, 3.4, 0xf8f4e8); // face
  p.set(6, 4, INK); // 12
  p.set(9, 7, 0x8a8a96);
  p.set(6, 9, 0x8a8a96);
  p.set(3, 7, 0x8a8a96);
  p.line(6, 7, 6, 4, INK); // hour hand, nearly at 12
  p.line(6, 7, 5, 4, 0xd8483a); // minute hand, one minute short
  p.set(6, 7, INK);
  p.rect(2, 11, 2, 1, 0x4a3a34); // feet
  p.rect(8, 11, 2, 1, 0x4a3a34);
  p.outline();
  return p;
}

function stilthouse(): Pix {
  const p = new Pix(48, 48);
  const wood = 0x8a6a42;
  // stilts, braced
  for (const x of [7, 18, 29, 40]) {
    p.rect(x, 30, 3, 18, wood);
    p.rect(x, 30, 1, 18, lighten(wood, 0.2));
    p.rect(x + 2, 30, 1, 18, darken(wood, 0.66));
  }
  p.line(8, 44, 19, 36, darken(wood, 0.8));
  p.line(19, 44, 8, 36, darken(wood, 0.8));
  p.line(30, 44, 41, 36, darken(wood, 0.8));
  p.line(41, 44, 30, 36, darken(wood, 0.8));
  // a ladder at the left
  p.line(2, 47, 6, 31, 0xa8844c);
  p.line(4, 47, 8, 31, 0xa8844c);
  for (let y = 33; y < 47; y += 3) p.rect(3 + Math.round((47 - y) * -0.25) + 1, y, 3, 1, 0xc8a468);
  // the floor
  p.shaded(4, 28, 41, 3, 0xa8844c);
  // walls of light planks
  p.rect(7, 16, 35, 12, 0xe8cc98);
  for (let x = 9; x < 42; x += 4) p.rect(x, 16, 1, 12, 0xc8aa78);
  p.rect(7, 16, 3, 12, 0xf4dcae);
  p.rect(39, 16, 3, 12, 0xc8aa78);
  p.rect(7, 27, 35, 1, 0xb8986a);
  // door and a window with warm light
  p.rect(14, 19, 6, 9, 0x6a4a30);
  p.rect(14, 19, 1, 9, 0x8a6a42);
  p.set(18, 24, 0xe0b040);
  p.rect(27, 19, 8, 6, 0x5a3a28);
  p.rect(28, 20, 6, 4, 0xffe08a);
  p.rect(28, 20, 6, 1, 0xfff4c0);
  p.rect(30, 20, 1, 4, 0x8a6a42);
  p.rect(27, 25, 8, 1, 0x8a6a42);
  // the thatched roof with palm-leaf fronds
  const th = 0xc4aa58;
  for (let y = 3; y <= 17; y++) {
    const hw = 3 + (y - 3) * 1.55;
    for (let x = Math.floor(24.5 - hw); x <= Math.ceil(24.5 + hw); x++) {
      const u = (x - 24.5) / hw;
      let c = u < -0.5 ? lighten(th, 0.2) : u > 0.5 ? darken(th, 0.74) : th;
      if ((x + y * 2) % 4 === 0) c = darken(c, 0.82);
      p.set(x, y, c);
    }
  }
  for (let x = 1; x < 48; x += 3) p.line(x, 17, x - 1, 19, darken(th, 0.8)); // fringe of fronds
  p.rect(0, 16, 48, 1, lighten(th, 0.1));
  p.line(24, 3, 24, 1, darken(th, 0.8));
  p.line(24, 2, 21, 4, th);
  p.line(24, 2, 27, 4, darken(th, 0.8));
  p.outline();
  return p;
}

function halfmoon(): Pix {
  const p = new Pix(32, 10);
  // the dug basin floor, then the berm that curves around its back
  p.ellipse(16, 7, 13, 2.6, 0x8a4a30);
  p.ellipse(15, 6.5, 10, 1.6, 0x6a3622);
  for (let y = 0; y < 10; y++)
    for (let x = 0; x < 32; x++) {
      const outer = ((x - 16) / 15.5) ** 2 + ((y - 7) / 6.5) ** 2;
      const inner = ((x - 16) / 12.5) ** 2 + ((y - 7.8) / 4.2) ** 2;
      if (outer > 1 || inner < 1 || y > 7) continue;
      const lit = x < 14 && y < 5;
      p.set(x, y, lit ? 0xd8785a : y < 3 ? 0xc8683a : x > 24 ? 0x9a4a2c : 0xb8583a);
    }
  p.rect(5, 8, 22, 1, 0x7a3a26); // the front lip of the basin
  for (const [x, y] of [[9, 7], [13, 7], [18, 6], [22, 7], [11, 6]]) p.set(x, y, 0x4a2418); // dry cracks
  p.set(8, 3, 0xe8a07a);
  p.set(12, 2, 0xe8a07a);
  p.outline(0.55);
  return p;
}

// ------------------------------------------------------------------------------------------ registration

export function makeWild(scene: Phaser.Scene): void {
  const sheets: [string, number, (f: number) => Pix][] = [
    ['ruspa', 3, ruspa],
    ['granruspa', 3, granruspa],
    ['pompa', 3, pompa],
    ['caldana', 3, caldana],
    ['vortice', 3, vortice],
    ['occhio', 3, occhio],
    ['rottame', 3, rottame],
    ['nuberottami', 3, nuberottami],
    ['nebbia', 3, nebbia],
  ];
  for (const [key, n, draw] of sheets) {
    addSheet(scene, key, Array.from({ length: n }, (_, f) => draw(f)));
    const anim = `${key}-loop`;
    if (!scene.anims.exists(anim)) scene.anims.create({ key: anim, frames: scene.anims.generateFrameNumbers(key, {}), frameRate: 6, repeat: -1 });
  }
  addImage(scene, 'stump', stump());
  addImage(scene, 'bigtree', bigtree());
  addImage(scene, 'mound', mound());
  addImage(scene, 'spring', spring());
  addImage(scene, 'lilypad', lilypad());
  addSheet(scene, 'iceblock', [0, 1].map(iceblock));
  addImage(scene, 'icesheet', icesheet());
  addImage(scene, 'floe', floe());
  addImage(scene, 'mangrove', mangrove());
  addImage(scene, 'roottree', roottree());
  addImage(scene, 'smog', smog());
  addImage(scene, 'anemone', anemone());
  addSheet(scene, 'coral', [0, 1, 2].map(coral));
  addImage(scene, 'clock', clock());
  addImage(scene, 'stilthouse', stilthouse());
  addImage(scene, 'halfmoon', halfmoon());
}
