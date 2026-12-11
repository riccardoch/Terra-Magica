/**
 * Atmosphere: fog banks, light shafts, a vignette, dark silhouettes in the foreground,
 * small plants on the ground and glowing flora. All pixel art, drawn at startup like the rest.
 */
import { Pix, darken, lighten, mix, rng, addSheet, addImage, soften } from './pixel';
import type { Theme } from './sprites';

const W = 480;
const H = 270;

/** Shared textures: fog, light shaft, vignette, waterfall, glowing flora. */
export function makeAtmosphere(scene: Phaser.Scene): void {
  // fog: soft blobs, alpha in a few hard steps so it still reads as pixel art
  const fog = document.createElement('canvas');
  fog.width = 256;
  fog.height = 40;
  const fc = fog.getContext('2d')!;
  const r = rng(71);
  const alpha = new Float32Array(256 * 40);
  for (let i = 0; i < 26; i++) {
    const cx = r() * 256;
    const cy = 14 + r() * 14;
    const rx = 20 + r() * 34;
    const ry = 7 + r() * 7;
    for (let y = 0; y < 40; y++)
      for (let x = 0; x < 256; x++) {
        // wrap sideways so the band tiles seamlessly
        const dx = Math.min(Math.abs(x - cx), 256 - Math.abs(x - cx)) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d < 1) alpha[y * 256 + x] += (1 - d) * 0.35;
      }
  }
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 256; x++) {
      const a = Math.min(0.75, alpha[y * 256 + x]);
      if (a <= 0) continue;
      fc.fillStyle = `rgba(255,255,255,${a})`;
      fc.fillRect(x, y, 1, 1);
    }
  addImage(scene, 'fog', fog);
  soften(scene, 'fog');

  // pixel clouds for the sky: flat bottoms, puffy tops, tiling sideways
  const cl = new Pix(480, 80);
  const cr2 = rng(77);
  for (let i = 0; i < 7; i++) {
    const cx = cr2() * 480;
    const cy = 16 + cr2() * 52;
    const n = 3 + Math.floor(cr2() * 3);
    for (let k = 0; k < n; k++) {
      const px = cx + k * 11;
      const rx = 9 + cr2() * 7;
      const ry = 4 + cr2() * 5 * (k === 0 || k === n - 1 ? 0.5 : 1);
      for (const w of [0, -480, 480]) {
        cl.ellipse(px + w, cy - ry * 0.5, rx, ry, 0xffffff);
        cl.rect(px + w - rx, cy, rx * 2, 2, 0xd0d6ea);
      }
    }
  }
  addImage(scene, 'clouds', cl);

  // a slanted shaft of light, brightest at the top
  const ray = document.createElement('canvas');
  ray.width = 80;
  ray.height = 240;
  const rc = ray.getContext('2d')!;
  for (let y = 0; y < 240; y++) {
    const a = 0.5 * (1 - y / 240) ** 1.4;
    const x0 = Math.round(y * 0.22);
    for (let x = 0; x < 26; x++) {
      const edge = Math.min(x, 25 - x) / 6;
      const v = a * Math.min(1, edge);
      if (v <= 0) continue;
      rc.fillStyle = `rgba(255,255,255,${v})`;
      rc.fillRect(x0 + x, y, 1, 1);
    }
  }
  addImage(scene, 'ray', ray);
  soften(scene, 'ray');

  // vignette: darker corners frame the scene
  const vig = document.createElement('canvas');
  vig.width = W;
  vig.height = H;
  const vc = vig.getContext('2d')!;
  const g = vc.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(6,4,16,0)');
  g.addColorStop(1, 'rgba(6,4,16,0.6)');
  vc.fillStyle = g;
  vc.fillRect(0, 0, W, H);
  addImage(scene, 'vignette', vig);
  soften(scene, 'vignette');

  // waterfall: vertical streaks that tile up and down
  const fall = new Pix(16, 64);
  const fr = rng(13);
  for (let x = 0; x < 16; x++) {
    const base = x % 4 === 0 ? 0xbfe6ff : x % 3 === 0 ? 0x7ac0f0 : 0x9ad4ff;
    fall.rect(x, 0, 1, 64, base);
    for (let k = 0; k < 3; k++) fall.rect(x, Math.floor(fr() * 64), 1, 3 + Math.floor(fr() * 8), 0xffffff);
  }
  fall.rect(0, 0, 1, 64, 0x5a9ad0);
  fall.rect(15, 0, 1, 64, 0x5a9ad0);
  addImage(scene, 'falls', fall);

  // glowing flora (tinted in game): 0 mushrooms, 1 bell flower, 2 hanging glow-bulbs
  const fl: Pix[] = [];
  const m = new Pix(12, 12);
  for (const [x, h, w] of [[2, 6, 3], [6, 9, 4], [9, 5, 2]]) {
    m.rect(x, 12 - h, 1, h, 0xd8d0e8);
    m.ellipse(x, 12 - h, w, 2, 0xffffff);
    m.set(x - 1, 11 - h, 0xd8d0e8);
  }
  fl.push(m);
  const f = new Pix(12, 12);
  f.line(6, 11, 6, 4, 0xc8e8c8);
  f.line(6, 8, 3, 6, 0xc8e8c8);
  f.ellipse(6, 3, 2, 2, 0xffffff);
  f.ellipse(3, 5, 1.5, 1.5, 0xffffff);
  f.set(8, 7, 0xc8e8c8);
  f.ellipse(9, 6, 1.5, 1.5, 0xffffff);
  fl.push(f);
  const b = new Pix(12, 12);
  for (const [x, len] of [[3, 6], [7, 9], [10, 4]]) {
    b.rect(x, 0, 1, len, 0xc0b8d0);
    b.ellipse(x, len + 1, 1.5, 1.5, 0xffffff);
  }
  fl.push(b);
  // 3: crystals growing in the deep rock
  const cr = new Pix(12, 12);
  for (const [x, h, w] of [[3, 7, 2], [6, 10, 3], [9, 5, 2]]) {
    for (let y = 0; y < h; y++) {
      const half = Math.min(w / 2, (h - y) / 2, y / 2 + 0.6);
      for (let k = -half; k <= half; k++) cr.set(x + k, 11 - y, k < 0 ? 0xffffff : 0xc8c8d8);
    }
  }
  fl.push(cr);
  addSheet(scene, 'flora', fl);

  // discoveries: 0 scattered parts waiting for an idea, 1-2 a solar fan turning, 3 a solar well
  const ideas: Pix[] = [];
  const parts = new Pix(24, 40);
  parts.shaded(3, 30, 10, 10, 0x8a6a4a);
  parts.rect(3, 34, 10, 1, 0x5a4030);
  parts.ellipseShaded(17, 34, 5, 5, 0x8a8a9a);
  parts.ellipse(17, 34, 2, 2, 0x4a4a5a);
  parts.line(6, 30, 14, 14, 0x9a7a5a);
  parts.line(7, 30, 15, 14, 0x6a5038);
  parts.rect(12, 10, 6, 5, 0xb0b0c0);
  ideas.push(parts);
  for (const f of [0, 1]) {
    // a fan lying flat: the drum, a small solar panel that feeds it, and the blades seen from the side
    const m = new Pix(24, 40);
    m.rect(2, 20, 1, 14, 0x8a8a9a);
    m.shaded(0, 16, 6, 5, 0x3a6ad0);
    m.rect(3, 16, 1, 5, 0x9ad4ff);
    m.rect(3, 33, 4, 1, 0x8a8a9a);
    m.shaded(6, 31, 16, 9, 0x6a6a7c);
    for (let x = 8; x < 21; x += 3) m.rect(x, 34, 1, 4, 0x3a3a4a);
    m.rect(6, 30, 16, 1, 0xb0b0c0);
    m.rect(13, 26, 2, 4, 0x8a8a9a);
    const half = f ? 5 : 10;
    m.rect(14 - half, 25, half * 2, 1, 0xf4f0ff);
    m.rect(14 - half, 26, half, 1, 0xc8c0e0);
    m.rect(14, 24, half, 1, 0xc8c0e0);
    m.rect(13, 24, 2, 3, 0xffd23f);
    m.outline(0.5);
    ideas.push(m);
  }
  const well = new Pix(24, 40);
  well.shaded(2, 8, 20, 8, 0x3a6ad0);
  for (let x = 6; x < 22; x += 5) well.rect(x, 8, 1, 8, 0x9ad4ff);
  well.rect(2, 12, 20, 1, 0x9ad4ff);
  well.rect(11, 16, 2, 14, 0x8a8a9a);
  well.shaded(5, 30, 14, 10, 0xb0a090);
  well.rect(7, 31, 10, 3, 0x7ac0f0);
  well.rect(16, 24, 4, 2, 0x8a8a9a);
  well.rect(19, 26, 1, 4, 0x9ad4ff);
  well.outline(0.5);
  ideas.push(well);
  addSheet(scene, 'idea', ideas);

  // a ring of light, for shockwaves
  const ring = new Pix(48, 48);
  for (let a = 0; a < 360; a += 2) {
    const c = Math.cos((a * Math.PI) / 180);
    const sn = Math.sin((a * Math.PI) / 180);
    ring.set(24 + c * 22, 24 + sn * 22, 0xffffff);
    if (a % 6 === 0) ring.set(24 + c * 20, 24 + sn * 20, 0xffffff);
  }
  addImage(scene, 'ring', ring);

  // a small leaf or petal for the weather
  const lf = new Pix(4, 3);
  lf.rect(1, 0, 2, 1, 0xffffff);
  lf.rect(0, 1, 4, 1, 0xffffff);
  lf.set(2, 2, 0xd8d8d8);
  addImage(scene, 'leafp', lf);
  const streak = new Pix(1, 5);
  streak.rect(0, 0, 1, 5, 0xffffff);
  addImage(scene, 'streak', streak);
}

/** The title screen: a night sky, floating islands (the Earth is drawn live by the scene). */
export function makeTitleArt(scene: Phaser.Scene): void {
  const sky = document.createElement('canvas');
  sky.width = W;
  sky.height = H;
  const sc = sky.getContext('2d')!;
  const stops: [number, number][] = [[0, 0x0a0824], [0.35, 0x1d1450], [0.62, 0x4a2a7a], [0.82, 0x9a4a8a], [1, 0xffa070]];
  for (let y = 0; y < H; y++) {
    // banded gradient: each band is one flat color, as in pixel art
    const t = Math.floor((y / H) * 40) / 40;
    let i = 0;
    while (i < stops.length - 2 && t > stops[i + 1][0]) i++;
    const k = (t - stops[i][0]) / (stops[i + 1][0] - stops[i][0]);
    const c = mix(stops[i][1], stops[i + 1][1], Math.max(0, Math.min(1, k)));
    sc.fillStyle = `#${c.toString(16).padStart(6, '0')}`;
    sc.fillRect(0, y, W, 1);
  }
  const r = rng(404);
  for (let i = 0; i < 140; i++) {
    const y = Math.floor(r() * H * 0.75);
    sc.fillStyle = r() < 0.15 ? '#fff6c2' : r() < 0.5 ? '#c8d0ff' : '#8a8ad0';
    sc.fillRect(Math.floor(r() * W), y, 1, 1);
  }
  addImage(scene, 'title_sky', sky);

  // a floating island: grass, a tree, earth tapering to a point
  const isle = new Pix(64, 56);
  for (let y = 0; y < 30; y++) {
    const w = Math.round(30 * (1 - y / 30) ** 0.7);
    for (let x = -w; x <= w; x++) {
      const n = ((x * 7 + y * 13) % 11 + 11) % 11;
      isle.set(32 + x, 22 + y, n < 2 ? 0x5a3a28 : n > 8 ? 0x8a6a4a : 0x7a5a42);
    }
  }
  isle.rect(2, 20, 60, 3, 0x6ad05a);
  for (let x = 2; x < 62; x += 2) isle.set(x, 19, 0x9af07a);
  for (let x = 3; x < 61; x += 5) isle.rect(x, 23, 1, 2 + (x % 3), 0x4aa04a);
  isle.rect(20, 8, 3, 12, 0x6a4a32);
  isle.ellipseShaded(21, 6, 9, 6, 0x4ab05a);
  isle.ellipseShaded(46, 16, 5, 3, 0x3f9a4a);
  isle.rect(40, 22, 2, 30, 0xbfe6ff); // a thread of water falling into the sky
  isle.rect(41, 30, 1, 20, 0xffffff);
  addImage(scene, 'isle', isle);
}

/** Per habitat: small ground plants, hanging roots, foreground silhouettes, a weather particle. */
export function makeThemeAtmosphere(scene: Phaser.Scene, th: Theme): void {
  const r = rng(th.key.length * 53 + 3);
  const natural = th.kind !== 'coast' && th.kind !== 'oldtown' && th.kind !== 'ruins' && th.kind !== 'space';
  const dry = th.kind === 'desert' || th.kind === 'savanna';
  // the plants of each place: the ground colour of snow, sand and rock is no colour for a blade of grass
  const plant =
    th.kind === 'arctic' ? 0xc4dcf4 : th.kind === 'island' ? 0x4aa04a : th.kind === 'reef' ? 0x2fb088 : th.kind === 'ruins' ? 0x5a9a4a : th.kind === 'space' ? th.accent : th.top;
  // ---- decor sheet: 0 tuft, 1 tall grass, 2 pebbles, 3 fern/shrub, 4 hanging roots, 5 hanging moss
  const frames: Pix[] = [];
  const tuft = new Pix(16, 16);
  for (let i = 0; i < 6; i++) {
    const x = 4 + i * 1.6;
    const h = 2 + Math.floor(r() * 4);
    tuft.line(x, 15, x + (i - 2.5) * 0.6, 15 - h, i % 2 ? plant : lighten(plant, 0.2));
  }
  frames.push(tuft);
  const tall = new Pix(16, 16);
  for (let i = 0; i < 7; i++) {
    const x = 3 + i * 1.7;
    const h = 6 + Math.floor(r() * 8);
    tall.line(x, 15, x + (i - 3) * 0.9, 15 - h, i % 2 ? darken(plant, 0.85) : plant);
  }
  if (!dry) tall.set(8, 3, lighten(plant, 0.4));
  frames.push(tall);
  const peb = new Pix(16, 16);
  peb.ellipseShaded(5, 14, 3, 2, lighten(th.ground, 0.25));
  peb.ellipseShaded(10, 14.5, 2, 1.5, lighten(th.ground, 0.15));
  peb.ellipseShaded(13, 15, 1.5, 1, lighten(th.ground, 0.3));
  frames.push(peb);
  const fern = new Pix(16, 16);
  if (dry) {
    // dry shrub: a tangle of twigs
    for (let i = 0; i < 6; i++) fern.line(8, 15, 8 + Math.round((r() - 0.5) * 12), 15 - 3 - Math.floor(r() * 6), darken(0x8a6a3a, 0.9 + r() * 0.2));
  } else if (th.kind === 'arctic' || th.kind === 'space') {
    // ice shards, or crystals, growing in a small cluster; lit on the left
    const c0 = th.kind === 'arctic' ? 0xd8f0ff : th.accent;
    for (const [x, h, w] of [[4, 8, 3], [8, 13, 4], [12, 6, 3]]) {
      for (let y = 0; y < h; y++) {
        const half = Math.max(0, Math.min(w / 2, (h - y) / 1.5));
        for (let k = -half; k <= half; k++) fern.set(x + k, 15 - y, k < 0 ? lighten(c0, 0.4) : k === 0 ? c0 : darken(c0, 0.78));
      }
      fern.set(x, 15 - h, 0xffffff);
    }
  } else if (th.kind === 'reef') {
    // a small branching coral
    const cc = 0xe8708a;
    for (const [x0, dx] of [[8, 0], [8, -4], [8, 4], [6, -3], [10, 3]]) fern.line(x0, 15, x0 + dx, 5 + Math.abs(dx), dx < 0 ? lighten(cc, 0.2) : cc);
    for (const [x, y] of [[4, 5], [12, 5], [8, 4], [5, 8], [11, 8]]) fern.set(x, y, lighten(cc, 0.45));
  } else if (natural) {
    for (const s of [-1, 1]) {
      for (let k = 0; k < 7; k++) {
        const x = 8 + s * k;
        const y = 15 - Math.round(Math.sin((k / 7) * Math.PI) * 7) - Math.floor(k / 2);
        fern.set(x, y, k % 2 ? plant : darken(plant, 0.8));
        fern.set(x, y + 1, darken(plant, 0.7));
      }
    }
    fern.rect(8, 6, 1, 10, darken(plant, 0.75));
  } else {
    // weeds in a crack and a broken brick
    fern.shaded(3, 12, 6, 4, lighten(th.ground, 0.15));
    for (let i = 0; i < 4; i++) fern.line(11 + i, 15, 10 + i * 1.5, 10 + (i % 2) * 2, 0x5a9a4a);
  }
  frames.push(fern);
  const roots = new Pix(16, 16);
  const rootC = natural ? darken(th.ground, 0.7) : darken(th.ground, 0.6);
  for (const [x, len] of [[3, 9], [7, 14], [11, 7], [13, 11]]) {
    let cx = x;
    for (let y = 0; y < len; y++) {
      roots.set(cx, y, rootC);
      if (r() < 0.25) cx += r() < 0.5 ? -1 : 1;
    }
  }
  frames.push(roots);
  const moss = new Pix(16, 16);
  // hanging moss; in the ice it is icicles, under the sea kelp, in orbit crystals
  const mossC = dry ? 0x8a6a3a : th.kind === 'arctic' ? 0xbfe0f8 : th.kind === 'reef' ? 0x2a8a6a : th.kind === 'space' ? darken(th.accent, 0.65) : natural ? darken(plant, 0.8) : 0x4a7a4a;
  for (let x = 1; x < 15; x++) {
    const len = 2 + Math.floor(r() * (x % 3 === 0 ? 10 : 4));
    moss.rect(x, 0, 1, len, x % 2 ? mossC : darken(mossC, 0.8));
  }
  frames.push(moss);
  addSheet(scene, `decor_${th.key}`, frames);

  // ---- foreground silhouettes, very dark, at the top and bottom edges of the screen
  const near = new Pix(W, H);
  const c = mix(darken(th.mid, 0.35), 0x07060f, 0.6);
  const c2 = lighten(c, 0.12);
  const leaf = (x: number, y: number, rx: number, ry: number) => {
    near.ellipse(x, y, rx, ry, c);
    near.line(x - rx + 1, y, x + rx - 1, y, c2);
  };
  if (th.kind === 'jungle' || th.kind === 'valley') {
    // hanging vines with leaves, big leaves and fronds rising from the bottom
    for (const vx of [30, 150, 310, 420]) {
      const len = 30 + Math.floor(r() * 40);
      let x = vx;
      for (let y = 0; y < len; y++) {
        near.rect(x, y, 2, 1, c);
        if (y % 7 === 3) leaf(x + (y % 14 === 3 ? 4 : -3), y, 3, 1.5);
        if (r() < 0.15) x += r() < 0.5 ? -1 : 1;
      }
    }
    near.ellipse(80, -6, 60, 18, c);
    near.ellipse(370, -8, 50, 16, c);
    for (const fx of [60, 220, 380]) {
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI / 2 + (k - 2) * 0.45;
        const len = 26 + r() * 16;
        for (let t = 0; t < len; t++) {
          const x = fx + Math.cos(a) * t + Math.sin(t / 6) * 2;
          const y = H + Math.sin(a) * t + (t * t) / 90;
          near.rect(x, y, 3, 2, c);
        }
      }
    }
  } else if (th.kind === 'coast') {
    // pier posts with a sagging rope
    for (const px of [40, 200, 360]) {
      near.rect(px, H - 34, 8, 34, c);
      near.rect(px - 1, H - 36, 10, 3, c2);
    }
    for (let x = 48; x < 360; x++) {
      const seg = (x - 40) % 160;
      if (seg < 8) continue;
      near.set(x, H - 30 + Math.round(Math.sin((seg / 160) * Math.PI) * 10), c2);
    }
  } else if (th.kind === 'oldtown') {
    // ivy over an arch at the top, an iron railing at the bottom
    near.rect(0, 0, W, 6, c);
    for (let x = 0; x < W; x += 2) near.rect(x, 6, 2, 2 + Math.floor(r() * (x % 40 < 14 ? 18 : 5)), c);
    for (let x = 0; x < W; x += 9) near.rect(x, H - 26, 2, 26, c);
    near.rect(0, H - 26, W, 2, c2);
    near.rect(0, H - 12, W, 2, c);
    for (let x = 0; x < W; x += 9) near.ellipse(x + 1, H - 28, 2, 2, c);
  } else if (th.kind === 'sea') {
    // kelp rising from the bottom, swaying to the left with the swell
    for (const kx of [20, 90, 200, 300, 410]) {
      const len = 40 + Math.floor(r() * 40);
      for (let t = 0; t < len; t++) {
        const x = kx + Math.sin(t / 9) * 4 - t * 0.12;
        near.rect(x, H - t, 3, 1, c);
        if (t % 8 === 4) near.ellipse(x - 3, H - t, 3, 1.2, c2);
      }
    }
  } else if (th.kind === 'rainforest') {
    // thick lianas hanging in loops from above, a huge drooping leaf at each top corner and big leaves rising from below
    for (const vx of [24, 96, 188, 276, 352, 440]) {
      const len = 40 + Math.floor(r() * 70);
      for (let y = 0; y < len; y++) {
        const x = vx + Math.round(Math.sin(y / 9 + vx) * 3);
        near.rect(x, y, 3, 1, c);
        // round leaves hanging from the liana, one on each side in turn
        if (y % 12 === 6) leaf(x + (y % 24 === 6 ? 5 : -3), y + 3, 3, 4);
      }
      near.ellipse(vx + 1, len + 1, 2, 2, c2);
    }
    for (const [lx, dir] of [[-6, 1], [W + 6, -1]] as [number, number][]) {
      // a huge leaf hanging from the corner, its midrib bent down
      for (let t = 0; t < 64; t++) {
        const x = lx + dir * t * 0.85;
        const y = -6 + (t * t) / 55;
        const half = 9 * Math.sin((t / 64) * Math.PI) ** 0.8;
        near.rect(x - half * 0.5, y, half + 2, 2, c);
        if (t % 8 === 4) near.rect(x - half, y + 2, half * 2, 1, c2);
      }
    }
    for (const fx of [50, 170, 300, 410]) {
      for (let k = 0; k < 4; k++) {
        const a = -Math.PI / 2 + (k - 1.5) * 0.5;
        const len = 30 + r() * 20;
        for (let t = 0; t < len; t++) {
          const x = fx + Math.cos(a) * t - Math.sin(t / 7) * 2 - t * 0.1;
          const y = H + Math.sin(a) * t + (t * t) / 100;
          const half = Math.max(0, 4 * Math.sin((t / len) * Math.PI));
          near.rect(x - half, y, half * 2 + 2, 2, c);
        }
      }
    }
  } else if (th.kind === 'marsh') {
    // reeds and cattails bent to the left, rising from the bottom edge (nothing hangs from the open sky)
    for (let x = 0; x < W; x += 4 + Math.floor(r() * 4)) {
      const h = 12 + Math.floor(r() * 36) * (x % 130 < 60 ? 1 : 0.4);
      const bend = 3 + r() * 8;
      let tx = x;
      let ty = H;
      for (let t = 0; t < h; t++) {
        tx = x - bend * (t / h) ** 2;
        ty = H - t;
        near.set(tx, ty, r() < 0.2 ? c2 : c);
        near.set(tx + 1, ty, c);
      }
      if (x % 3 === 0 && h > 30) near.rect(tx - 1, ty - 2, 3, 9, 0x07060f); // a cattail head
    }
  } else if (th.kind === 'arctic') {
    // snow drifts and a few shards of ice rising at the bottom
    const ice = mix(darken(th.far, 0.35), 0x07060f, 0.55);
    for (const [dx, rx, ry] of [[60, 70, 16], [250, 90, 20], [430, 60, 14]]) near.ellipse(dx, H + 4, rx, ry, ice);
    for (const [sx, sh, lean] of [[130, 34, -4], [138, 22, 3], [340, 40, -5]] as [number, number, number][])
      for (let y = 0; y < sh; y++) near.rect(sx + lean * (y / sh), H - y, Math.max(1, Math.round(7 * (1 - y / sh))), 1, y % 7 < 2 ? lighten(ice, 0.12) : ice);
  } else if (th.kind === 'island') {
    // a palm close to the eye: its trunk leans across the view, its crown hangs in from the top; a mooring rope, a post
    for (let y = 0; y < H; y++) {
      const tx = 372 + 34 * (y / H) ** 1.5;
      const w = 7 + Math.round(4 * (y / H));
      near.rect(tx, y, w, 1, y % 9 < 2 ? c2 : c); // ringed bark
    }
    for (const [ang, L, droop] of [[3.05, 78, 0.9], [2.55, 58, 0.5], [3.5, 66, 1.3], [0.2, 52, -0.9], [-0.35, 40, -1.2]] as [number, number, number][]) {
      let x = 376;
      let y = 2;
      for (let u = 0; u < L; u++) {
        const a2 = ang - droop * (u / L);
        x += Math.cos(a2);
        y += Math.sin(a2) * 0.8;
        near.rect(x, y, 2, 2, c2);
        const hang = 2 + Math.round(11 * Math.sin((u / L) * Math.PI) ** 0.8);
        if (u % 3 !== 2) for (let k = 1; k <= hang; k++) near.set(x - k * 0.35, y + 1 + k, c);
      }
    }
    near.rect(20, H - 40, 6, 40, c);
    near.rect(19, H - 42, 8, 3, c2);
    for (let x = 26; x < 300; x++) near.set(x, H - 36 + Math.round(Math.sin(((x - 26) / 274) * Math.PI) * 18), c2);
    for (let x = 26; x < 300; x++) near.set(x, H - 35 + Math.round(Math.sin(((x - 26) / 274) * Math.PI) * 18), c);
    near.rect(300, H - 20, 6, 20, c);
  } else if (th.kind === 'reef') {
    // kelp and coral rising from the bottom, swaying to the left with the current; a net of light at the top
    for (const kx of [14, 70, 150, 240, 330, 400, 460]) {
      const len = 36 + Math.floor(r() * 54);
      for (let t = 0; t < len; t++) {
        const x = kx + Math.sin(t / 8 + kx) * 4 - t * 0.18;
        near.rect(x, H - t, 3, 1, c);
        if (t % 9 === 5) near.ellipse(x - 3, H - t, 3.5, 1.3, c2);
      }
    }
    for (const [cx0, ch] of [[110, 30], [290, 38], [430, 26]]) {
      for (let k = -2; k <= 2; k++) near.line(cx0, H, cx0 + k * 5 - ch * 0.12, H - ch + Math.abs(k) * 5, c);
      for (let k = -2; k <= 2; k++) near.ellipse(cx0 + k * 5 - ch * 0.12, H - ch + Math.abs(k) * 5, 2, 2, c2);
      near.ellipse(cx0, H, 10, 5, c);
    }
  } else if (th.kind === 'ruins') {
    // a broken window frame with ivy at the top, a rusty fence overgrown at the bottom
    near.rect(0, 0, 70, 6, c);
    near.rect(0, 0, 6, 120, c);
    near.rect(64, 0, 6, 40, c);
    near.line(70, 6, 50, 44, c);
    for (let y = 8; y < 130; y += 2) near.rect(2 + Math.round(Math.sin(y / 8) * 3), y, 6, 2, c2);
    for (let t = 0; t < 70; t++) near.rect(60 + Math.round(Math.sin(t / 6) * 3), 6 + t, 3, 1, c);
    for (let k = 0; k < 8; k++) leaf(6 + (k % 2) * 8, 18 + k * 14, 5, 2.2);
    for (let x = 160; x < W; x += 8) {
      near.rect(x, H - 40 - (x % 24 === 0 ? 6 : 0), 2, 40, c);
      if (x % 40 === 0) near.rect(x - 1, H - 46, 4, 3, c2);
    }
    near.rect(160, H - 32, W - 160, 2, c);
    near.rect(160, H - 16, W - 160, 2, c);
    for (let x = 170; x < W; x += 31) {
      const len = 10 + Math.floor(r() * 18);
      for (let t = 0; t < len; t++) near.set(x + Math.round(Math.sin(t / 3) * 2) - t * 0.2, H - 34 + t, c2);
      leaf(x - 4, H - 34 + len, 4, 2);
    }
    near.ellipse(400, H + 5, 28, 14, c); // a heap of rubble
  } else if (th.kind === 'space') {
    // almost nothing: the edge of a solar panel with its struts in the top right corner, and a few drifting specks
    near.rect(W - 120, 0, 120, 3, c);
    for (let y = 3; y < 30; y++) near.rect(W - 120 + Math.round(y * 0.18), y, 120 - Math.round(y * 0.18), 1, y % 7 === 0 ? c2 : c);
    for (let x = W - 120; x < W; x += 12) near.rect(x, 3, 1, 27, c2);
    near.rect(W - 8, 0, 8, 80, c);
    for (let i = 0; i < 14; i++) near.rect(Math.floor(r() * W), 40 + Math.floor(r() * (H - 60)), 1, 1, c2);
  } else {
    // dry lands: tall grass, rocks, a thorny branch from above
    for (let x = 0; x < W; x++) {
      if ((x % 120) > 70) continue;
      const h = 8 + Math.floor(r() * 22);
      near.line(x, H, x + Math.round((r() - 0.5) * 6), H - h, r() < 0.3 ? c2 : c);
    }
    near.ellipse(180, H + 4, 34, 18, c);
    near.ellipse(440, H + 6, 26, 14, c);
    let bx = 250;
    for (let y = 0; y < 30; y++) {
      near.rect(bx, y, 3, 1, c);
      if (y % 5 === 0) near.line(bx, y, bx + (y % 10 ? -6 : 6), y + 3, c);
      bx += 1;
    }
  }
  addImage(scene, `near_${th.key}`, near);

  // the rock wall at the back of caves and tunnels: dark, with cracks and roots
  const wall = new Pix(32, 32);
  const wc = mix(darken(th.ground, 0.45), 0x0b0a1a, 0.35);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const n = r();
      wall.set(x, y, n < 0.1 ? darken(wc, 0.8) : n > 0.95 ? lighten(wc, 0.12) : wc);
    }
  for (let i = 0; i < 3; i++) {
    let x = Math.floor(r() * 32);
    for (let y = 0; y < 32; y++) {
      if (r() < 0.6) wall.set(x, y, darken(wc, 0.7));
      if (r() < 0.3) x = (x + (r() < 0.5 ? 31 : 1)) % 32;
    }
  }
  addImage(scene, `cavewall_${th.key}`, wall);
}
