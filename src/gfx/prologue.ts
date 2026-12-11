/**
 * Art of the prologue: the clearing at night and two of the Custodi, the Moss Stag and the Tide Whale.
 * The Star Owl is drawn live in the scene, from stars. Light comes from the moon, high on the left.
 */
import Phaser from 'phaser';
import { Pix, addImage, addSheet, darken, lighten, mix, rng } from './pixel';

/** The clearing seen at 320x135, shown at 3x: sky, moon, far hills, a lake on the right, the meadow. */
function clearingBack(): Pix {
  const W = 320;
  const H = 135;
  const p = new Pix(W, H);
  for (let y = 0; y < H; y++) p.rect(0, y, W, 1, mix(0x0a0e2e, 0x2a3a78, Math.min(1, y / 95)));
  const r = rng(77);
  for (let i = 0; i < 120; i++) {
    const x = Math.floor(r() * W);
    const y = Math.floor(r() * 80);
    p.set(x, y, r() < 0.2 ? 0xfff2c8 : mix(0xffffff, 0x9fb8ff, r()));
  }
  // the moon, high on the left: it lights the whole scene
  for (const [rr, c] of [[16, 0x1c2a62], [13, 0x24356e]] as [number, number][]) p.ellipse(42, 24, rr, rr, c);
  p.ellipse(42, 24, 9, 9, 0xf4f0d8);
  p.ellipse(39, 21, 4, 4, 0xffffff);
  p.set(46, 27, 0xd8d4bc);
  p.set(44, 20, 0xd8d4bc);
  // far hills, lit on their left slopes
  const ridge = (base: number, amp: number, f: number, ph: number, c: number) => {
    let prev = 0;
    for (let x = 0; x < W; x++) {
      const h = Math.round(base + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph) * amp * 0.35);
      p.rect(x, h, 1, H - h, c);
      if (h < prev) p.set(x, h, lighten(c, 0.18));
      prev = h;
    }
  };
  ridge(78, 6, 0.025, 1, 0x1c2754);
  ridge(88, 4, 0.05, 3, 0x172046);
  // the lake, on the right, with the moon's light on its far edge
  p.ellipse(252, 99, 56, 8, 0x1a2c64);
  p.ellipse(252, 98, 52, 6, 0x2a4a8e);
  for (let i = 0; i < 9; i++) p.rect(214 + i * 9, 96 + (i % 3), 4, 1, 0x7a9ae0);
  // the forest edge, dark trees behind the meadow (none in front of the lake)
  for (let x = -4; x < W; x += 7) {
    if (x > 190 && x < 312) continue;
    const h = 14 + Math.floor(r() * 12);
    const c = r() < 0.5 ? 0x14213e : 0x112036;
    for (let k = 0; k < h; k++) p.rect(x + 3 - Math.floor(k / 3), 100 - k, Math.floor(k / 1.5) + 1, 1, c);
    p.rect(x + 3, 100, 1, 3, 0x0e1a2c);
  }
  // the meadow
  p.rect(0, 101, W, H - 101, 0x1d4436);
  for (let x = 0; x < W; x += 3) p.set(x + Math.floor(r() * 2), 101, 0x2e6a4a);
  return p;
}

/** The meadow in front of everything: grass blades, glowing flowers. The Custodi rise from behind it. */
function clearingFront(): Pix {
  const W = 320;
  const p = new Pix(W, 135);
  const r = rng(91);
  p.rect(0, 112, W, 23, 0x163a2c);
  for (let x = 0; x < W; x++) {
    const h = 4 + Math.floor(r() * 7);
    const c = r() < 0.5 ? 0x24573e : 0x1c4a34;
    p.rect(x, 112 - h, 1, h, c);
    if (r() < 0.3) p.set(x, 112 - h, lighten(c, 0.35));
  }
  for (let i = 0; i < 26; i++) {
    const x = 4 + Math.floor(r() * 312);
    const y = 108 + Math.floor(r() * 16);
    const c = [0xff9ad5, 0x9ff3ff, 0xfff2a8, 0xc9b8ff][i % 4];
    p.rect(x, y, 1, 4, 0x2e6a4a);
    p.set(x - 1, y, c);
    p.set(x + 1, y, c);
    p.set(x, y - 1, lighten(c, 0.5));
  }
  return p;
}

/** The Moss Stag: a hill that stands up, with a small forest on its antlers. Frame 0 eyes closed, 1 open. */
function stag(open: boolean): Pix {
  const p = new Pix(140, 120);
  const moss = 0x3f7a4a;
  const bark = 0x7a6a4e;
  const leg = darken(moss, 0.78);
  // four legs, slender, with dark hooves; the far ones darker
  for (const [x, far] of [[30, true], [44, false], [74, true], [86, false]] as [number, boolean][]) {
    const c = far ? darken(leg, 0.8) : leg;
    p.shaded(x, 76, 7, 30, c);
    p.rect(x, 76, 2, 30, lighten(c, 0.15));
    p.rect(x, 100, 7, 4, 0x2a2420);
  }
  // the body: round like a hill, moss on top
  p.ellipseShaded(60, 68, 40, 18, moss);
  p.ellipseShaded(56, 60, 30, 10, lighten(moss, 0.08));
  p.ellipseShaded(20, 60, 4, 3, lighten(moss, 0.2)); // a short tail
  // grass, ferns and flowers on its back, three small trees
  const r = rng(5);
  for (let x = 24; x < 96; x += 3) {
    const top = 68 - Math.round(Math.sqrt(Math.max(0, 1 - ((x - 60) / 40) ** 2)) * 18);
    const h = 2 + Math.floor(r() * 4);
    p.rect(x, top - h, 1, h, 0x5aa85a);
    if (r() < 0.25) p.set(x, top - h - 1, [0xff9ad5, 0xfff2a8, 0x9ff3ff][Math.floor(r() * 3)]);
  }
  for (const [x, y] of [[40, 50], [58, 47], [76, 50]] as [number, number][]) {
    p.rect(x, y, 1, 5, bark);
    p.ellipseShaded(x, y - 2, 4, 3.5, 0x5abf5a);
  }
  // a strong neck, the head held high
  for (let k = 0; k <= 3; k++) p.ellipseShaded(90 + k * 3, 58 - k * 5, 9 - k * 0.6, 8, moss);
  p.ellipseShaded(106, 37, 10, 8, lighten(moss, 0.05)); // head
  p.ellipseShaded(117, 42, 7, 5, 0x6a8a5a); // muzzle
  p.set(123, 41, 0x1a2a24);
  p.set(122, 44, 0x2a3a30);
  // ears, pointing back and out
  p.ellipseShaded(96, 31, 6, 2.5, moss);
  p.ellipse(95, 31, 3, 1, 0x8ab07a);
  // antlers: branches of wood, a little tree at every tip
  const branch = (x0: number, y0: number, pts: [number, number][]) => {
    let [x, y] = [x0, y0];
    for (const [nx, ny] of pts) {
      p.line(x, y, nx, ny, bark);
      p.line(x + 1, y, nx + 1, ny, lighten(bark, 0.2));
      [x, y] = [nx, ny];
    }
    p.ellipseShaded(x, y - 2, 5, 4, 0x4ab05a);
    p.set(x - 2, y - 4, 0xfff2a8);
  };
  branch(102, 30, [[96, 20], [88, 13]]);
  branch(96, 20, [[100, 13]]);
  branch(110, 30, [[116, 20], [122, 13]]);
  branch(116, 20, [[128, 19]]);
  branch(91, 16, [[82, 18]]);
  // the eye
  if (open) {
    p.rect(109, 34, 3, 2, 0xd8fff0);
    p.set(110, 34, 0xffffff);
  } else p.rect(108, 35, 4, 1, 0x1a2a24);
  p.outline(0.5);
  return p;
}

/** The Tide Whale: it swims in the air as in the sea; strands of light hang from its belly. */
function whale(phase: number): Pix {
  const p = new Pix(160, 64);
  const skin = 0x3a6ab0;
  // tail flukes on the left
  p.ellipseShaded(10, 14, 9, 4, darken(skin, 0.9));
  p.ellipseShaded(10, 34, 9, 4, darken(skin, 0.9));
  p.ellipseShaded(22, 24, 10, 6, skin);
  // body
  p.ellipseShaded(82, 24, 64, 17, skin);
  p.ellipseShaded(138, 24, 12, 13, skin);
  // pale belly with grooves
  for (let x = 70; x < 146; x++) {
    const y = 31 + Math.round(Math.sin((x - 70) / 24) * 2);
    p.rect(x, y, 1, 7 - Math.round((x - 70) / 30), 0xa8cff0);
    if (x % 4 === 0) p.rect(x, y + 1, 1, 4, 0x8ab0e0);
  }
  // fin
  p.ellipseShaded(102, 40, 10, 4, darken(skin, 0.85));
  // eye
  p.rect(134, 21, 3, 2, 0xe8fbff);
  p.set(135, 21, 0x1a2a4a);
  // spots of light along the back
  for (let x = 40; x < 132; x += 9) p.set(x, 12 + Math.round(Math.abs(x - 86) / 18), 0xbffaff);
  p.outline(0.5);
  // strands of light under the belly, swaying with the swim
  for (let i = 0; i < 9; i++) {
    const x0 = 46 + i * 10;
    for (let y = 38; y < 62 - (i % 3) * 4; y++) p.set(x0 + Math.round(Math.sin(y / 4 + phase + i) * 1.5), y, y % 5 === 0 ? 0xd8fff4 : 0x6fe8c8);
  }
  return p;
}

/** A feather of light: white and gold, slightly curved, with a bright quill. */
function feather(): Pix {
  const p = new Pix(10, 16);
  for (let y = 1; y < 14; y++) {
    const cx = 5 + Math.round(Math.sin(y / 5) * 1.2);
    const half = Math.round(Math.sin((y / 14) * Math.PI) * 3.2);
    p.rect(cx - half, y, half, 1, 0xfff6d8);
    p.rect(cx + 1, y, half, 1, 0xe8d8a8);
    p.set(cx, y, 0xffd86a);
  }
  p.set(5, 14, 0xffd86a);
  p.set(5, 15, 0xffd86a);
  p.outline(0.6);
  return p;
}

/** The Star Owl's portrait for dialogues: a round dark-blue owl made of night, with star eyes. */
function owlFace(): Pix {
  const p = new Pix(28, 28);
  p.ellipseShaded(14, 16, 11, 11, 0x2a3a7a);
  p.rect(5, 3, 3, 6, 0x2a3a7a);
  p.rect(20, 3, 3, 6, 0x2a3a7a);
  for (const x of [9, 19]) {
    p.ellipse(x, 13, 4, 4, 0x141c44);
    p.ellipse(x, 13, 2, 2, 0xfff2c8);
    p.set(x - 1, 12, 0xffffff);
  }
  p.rect(13, 16, 2, 3, 0xffc870);
  for (const [x, y] of [[8, 22], [14, 24], [20, 22], [11, 7], [17, 7]]) p.set(x, y, 0xfff2c8);
  p.outline(0.5);
  return p;
}

export function makePrologue(scene: Phaser.Scene): void {
  addImage(scene, 'feather', feather());
  addImage(scene, 'owlface', owlFace());
  addImage(scene, 'clearing_back', clearingBack());
  addImage(scene, 'clearing_front', clearingFront());
  addSheet(scene, 'stag', [stag(false), stag(true)]);
  addSheet(scene, 'whale', [whale(0), whale(Math.PI)]);
}

/** The Star Owl, as points (x, y) around its centre and the lines that join them; the two eyes are the first points. */
export const OWL: { pts: [number, number][]; lines: [number, number][] } = {
  pts: [
    [-13, -14], [13, -14], // 0-1 eyes
    [-24, -40], [-14, -28], [0, -24], [14, -28], [24, -40], // 2-6 ear tufts and brow
    [-26, -6], [26, -6], // 7-8 cheeks
    [0, -6], [0, 2], // 9-10 beak
    [-30, 16], [30, 16], // 11-12 shoulders
    [-34, 40], [34, 40], // 13-14 flanks
    [-22, 60], [22, 60], [0, 66], // 15-17 bottom of the body
    [-18, 22], [-20, 52], [18, 22], [20, 52], // 18-21 folded wings
    [-8, 72], [8, 72], // 22-23 feet
    [-9, -8], [9, -8], // 24-25 chest feathers
  ],
  lines: [
    [2, 3], [3, 4], [4, 5], [5, 6], [2, 7], [6, 8], [7, 11], [8, 12], [11, 13], [12, 14], [13, 15], [14, 16], [15, 17], [16, 17],
    [9, 10], [18, 19], [20, 21], [17, 22], [17, 23], [7, 24], [24, 10], [8, 25], [25, 10],
  ],
};
