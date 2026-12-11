/**
 * The animals of the levels: the ones who teach a spell and the ones to free, who then walk with you.
 * Frames are the size of a person (24x32), the animal standing on the bottom row, so they line up with
 * people in the line of allies. Light from the upper left. Also the potion ingredients and the stone basin.
 */
import Phaser from 'phaser';
import { Pix, addImage, addSheet, darken, lighten } from './pixel';
import { FRAME_W, FRAME_H } from './character';
import { makeGreats } from './greats';
import { makeWild } from './wild';

export type AnimalKey =
  | 'frog' | 'heron' | 'turtle' | 'dolphin' | 'seal'
  | 'sloth' | 'orangutan' | 'parrot' | 'flamingo' | 'beaver' | 'owl' | 'swift' | 'bees' | 'deer' | 'fennec' | 'giraffe' | 'beluga' | 'polarbear' | 'arcticfox' | 'kingfisher' | 'crab' | 'octopus' | 'clownfish' | 'manta' | 'wolf' | 'horse' | 'stork' | 'salamander' | 'eagle' | 'marmot' | 'ibex' | 'mole';
export const ANIMALS: AnimalKey[] = [
  'frog', 'heron', 'turtle', 'dolphin', 'seal',
  'sloth', 'orangutan', 'parrot', 'flamingo', 'beaver', 'owl', 'swift', 'bees', 'deer', 'fennec', 'giraffe', 'beluga', 'polarbear', 'arcticfox', 'kingfisher', 'crab', 'octopus', 'clownfish', 'manta', 'wolf', 'horse', 'stork', 'salamander', 'eagle', 'marmot', 'ibex', 'mole',
];

/** A frog: frame 0 sits, 1 sings (the throat swells), 2 hops. */
function frog(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const g = 0x4fae4a;
  const up = f === 2 ? 3 : 0;
  p.ellipse(6, 29 - up, 3, 2, 0x3f8f3c); // back leg
  if (f === 2) p.line(4, 31, 8, 27, 0x3f8f3c);
  p.ellipseShaded(12, 27 - up, 7, 4, g);
  p.ellipseShaded(16, 23 - up, 5, 3, g);
  if (f === 1) p.ellipse(16, 27, 4, 3, 0xf4e8a0); // the song
  p.rect(17, 29 - up, 3, 2, 0x3f8f3c); // front leg
  for (const x of [13, 18]) {
    p.ellipse(x, 20 - up, 2, 2, 0x6fce5a);
    p.set(x, 20 - up, 0x1a1a24);
    p.set(x - 1, 19 - up, 0xffffff);
  }
  p.line(17, 25 - up, 20, 25 - up, 0x2f6f2c); // mouth
  p.set(9, 25 - up, 0x8fe07a);
  p.set(11, 24 - up, 0x8fe07a);
  p.outline();
  return p;
}

/** A grey heron, tall on thin legs: frame 0 and 1 stand (the head bobs), 2 walks. */
function heron(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const legs = 0xc8a050;
  if (f >= 3) {
    // in flight: the neck folded back, the legs trailing straight behind
    p.line(7, 17, 1, 19, legs);
    p.ellipseShaded(12, 16, 6, 3, 0x9aa8b8);
    p.line(10, 14, 4, flap(f, 14, 4), 0x6a7888); // far wing
    p.ellipseShaded(17, 13, 2.5, 2, 0xe0e6ee);
    p.line(19, 13, 23, 14, 0xe0b040); // beak
    p.line(16, 12, 13, 11, 0x2a2a34); // crest
    p.set(18, 12, 0x1a1a24);
    p.line(12, 15, 9, flap(f, 15, 3), 0xc0c8d4); // near wing
    p.outline();
    return p;
  }
  const st = f === 2 ? 2 : 0;
  p.line(10 - st, 20, 10 - st, 31, legs);
  p.line(13 + st, 20, 13 + st, 31, legs);
  p.ellipseShaded(11, 17, 6, 4, 0x9aa8b8);
  p.rect(5, 17, 4, 2, 0x6a7888); // wing tip
  const hy = f === 1 ? 1 : 0;
  p.line(14, 15, 15, 8 + hy, 0xd8e0e8);
  p.line(15, 15, 16, 8 + hy, 0xc0c8d4);
  p.ellipseShaded(16, 6 + hy, 2.5, 2, 0xe0e6ee);
  p.line(18, 6 + hy, 22, 7 + hy, 0xe0b040); // beak
  p.line(14, 5 + hy, 11, 4 + hy, 0x2a2a34); // crest
  p.set(17, 5 + hy, 0x1a1a24);
  p.outline();
  return p;
}

/** A turtle with a patterned shell: frames 0-1 breathe, 2 walks. */
function turtle(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const skin = 0x8fbf6a;
  const st = f === 2 ? 1 : 0;
  p.rect(6 - st, 28, 3, 3, skin);
  p.rect(15 + st, 28, 3, 3, skin);
  p.ellipse(20, 26 - (f === 1 ? 1 : 0), 3, 2, skin); // head
  p.set(21, 25 - (f === 1 ? 1 : 0), 0x1a1a24);
  p.rect(3, 27, 2, 1, skin); // tail
  p.ellipseShaded(11, 25, 8, 5, 0x6a8a3e);
  for (const [x, y] of [[8, 23], [13, 23], [10, 26], [15, 26]]) p.ellipse(x, y, 1.5, 1, 0x4e6a2c);
  p.set(7, 21, 0xa8c878);
  p.outline();
  return p;
}

/** A dolphin, as long as the frame allows: frames 0-1 glide (the tail beats), 2 leaps. */
function dolphin(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x6a8ab8;
  const y = f === 2 ? 22 : 25;
  p.ellipseShaded(11, y, 9, 3.5, c);
  p.ellipse(12, y + 2, 7, 1.5, 0xd8e4f0); // pale belly
  p.ellipse(21, y + 1, 2.5, 1.2, c); // beak
  p.line(9, y - 3, 11, y - 6, darken(c, 0.8)); // dorsal fin
  p.line(10, y - 3, 11, y - 5, darken(c, 0.8));
  const ty = f === 1 ? -2 : 1;
  p.line(2, y, 0, y + ty - 2, c); // tail
  p.line(2, y, 0, y + ty + 2, c);
  p.set(17, y - 1, 0x1a1a24);
  p.line(13, y + 1, 15, y + 3, darken(c, 0.85)); // flipper
  p.outline();
  return p;
}

/** A monk seal: frames 0-1 rest (the head lifts), 2 wriggles. */
function seal(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x7a7068;
  const hy = f === 1 ? -1 : 0;
  p.ellipseShaded(11, 27, 9, 4, c);
  p.ellipse(12, 29, 6, 1.5, 0xb8aa98); // lighter belly
  p.ellipseShaded(19, 24 + hy, 4, 3.5, lighten(c, 0.08));
  p.set(20, 23 + hy, 0x1a1a24);
  p.set(22, 25 + hy, 0x3a3030);
  p.line(2, 28, 0, 26 - (f === 2 ? 2 : 0), c); // hind flippers
  p.line(2, 29, 0, 31, c);
  p.line(13, 30, 15, 31, darken(c, 0.8));
  p.outline();
  return p;
}

// ---------------------------------------------------------------------------------------------
// The animals of the later levels. Frame 0 idle, 1 call/cast, 2 run, walk or fly. Facing right.
// The birds also have frames 3, 4, 5: a wingbeat in flight (wings up, level, down), see BIRDS.
// ---------------------------------------------------------------------------------------------
const INK = 0x1a1a24;
/**
 * Where a wing's tip goes in a wingbeat: frames 2 and 3 have it up as drawn (`y2`), 4 a little above the
 * shoulder (`y1`), 5 swept down below the body.
 */
function flap(f: number, y1: number, y2: number): number {
  return f <= 3 ? y2 : f === 4 ? Math.round(y1 - (y1 - y2) * 0.2) : Math.round(y1 + (y1 - y2) * 0.55);
}
/** A small eye with a catch-light. */
function eye(p: Pix, x: number, y: number, c = INK): void {
  p.set(x, y, c);
  p.set(x - 1, y - 1, 0xffffff);
}

/** A sloth: moss-green fur, a sleepy mask, long arms; frame 1 waves, 2 lumbers along. */
function sloth(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x9a8466;
  const st = f === 2 ? 2 : 0;
  p.line(8 - st, 27, 7 - st, 31, darken(c, 0.8)); // legs
  p.line(14 + st, 27, 15 + st, 31, darken(c, 0.8));
  p.ellipseShaded(11, 23, 7, 6, c);
  p.set(7, 24, 0x6aa05a); // moss
  p.set(9, 27, 0x6aa05a);
  p.set(13, 20, 0x7ab868);
  p.ellipseShaded(17, 15, 4, 3.5, lighten(c, 0.12));
  p.ellipse(18, 15, 3, 2, 0xe8dcc0); // pale face
  p.rect(16, 14, 3, 1, 0x5a4636); // eye mask
  p.set(17, 14, INK);
  p.set(19, 14, INK);
  p.set(18, 17, 0x7a5a4a); // smile
  p.set(19, 17, 0x7a5a4a);
  if (f === 1) {
    p.line(16, 21, 22, 14, darken(c, 0.85)); // arm up, waving
    p.line(16, 22, 22, 15, c);
    p.rect(22, 12, 2, 3, 0x5a4636);
  } else {
    p.line(15, 22, 20, 29 - (f === 2 ? 2 : 0), darken(c, 0.85));
    p.line(16, 22, 21, 29 - (f === 2 ? 2 : 0), c);
  }
  p.outline();
  return p;
}

/** An orangutan: shaggy orange, long arms; frame 1 holds a leaf up, 2 swings along. */
function orangutan(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xd8742a;
  const st = f === 2 ? 2 : 0;
  p.rect(8 - st, 28, 3, 3, darken(c, 0.8));
  p.rect(13 + st, 28, 3, 3, darken(c, 0.8));
  p.ellipseShaded(11, 22, 6, 6, c);
  p.ellipseShaded(15, 12, 4.5, 4.5, lighten(c, 0.05));
  p.ellipse(16, 13, 3, 3, 0xe8a070); // face
  p.rect(15, 12, 1, 1, INK);
  p.rect(18, 12, 1, 1, INK);
  p.rect(17, 15, 2, 1, 0x8a4a30);
  if (f === 1) {
    p.line(14, 19, 20, 9, c); // arm up with a leaf
    p.line(15, 19, 21, 9, darken(c, 0.85));
    p.ellipseShaded(21, 7, 2, 1.5, 0x5fd06a);
  } else {
    p.line(15, 19, 19 + st, 28 - st, 0xe88a3a);
    p.line(16, 19, 20 + st, 28 - st, 0xc86a22);
    p.rect(19 + st, 28 - st, 2, 2, 0x8a4a20);
  }
  p.line(7, 19, 5 - st, 27, darken(c, 0.8)); // back arm
  p.outline();
  return p;
}

/** A parrot: green with a red head and blue wing; frame 1 flares the wing, 2 flies. */
function parrot(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const g = 0x3fb04a;
  if (f >= 2) {
    p.ellipseShaded(12, 16, 5, 3, g);
    p.ellipseShaded(17, 13, 3, 3, 0xe84a3a);
    p.rect(19, 13, 3, 2, 0xe8c060);
    p.line(8, 17, 0, 20, g); // tail
    p.line(10, 14, 5, flap(f, 14, 4), 0x3a6ac8); // wings
    p.line(12, 14, 9, flap(f, 14, 3), 0x3a6ac8);
    p.line(11, 14, 15, flap(f, 14, 5), 0x5a8ae8);
    p.set(17, 12, INK);
    p.outline();
    return p;
  }
  p.line(10, 29, 10, 31, 0x8a8a8a);
  p.line(13, 29, 13, 31, 0x8a8a8a);
  p.line(8, 26, 5, 31, 0xe84a3a); // long tail
  p.line(9, 26, 7, 31, 0x3a6ac8);
  p.ellipseShaded(11, 21, 4.5, 7, g);
  p.ellipse(10, 20, 2, 4, 0x3a6ac8); // wing
  if (f === 1) p.line(8, 18, 5, 14, 0x5a8ae8); // wing flared
  p.ellipseShaded(14, 12, 3.5, 3.5, 0xe84a3a);
  p.rect(16, 11, 3, 2, 0xf0e0a0); // beak
  p.set(19, 13, 0xc8b070);
  eye(p, 15, 11);
  p.outline();
  return p;
}

/** A flamingo: pink on thin legs; frame 1 curls the neck, 2 strides. */
function flamingo(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xf08aa8;
  if (f >= 3) {
    // in flight: neck stretched forward, legs stretched back, black flight feathers
    p.line(7, 17, 0, 18, 0xe8789a);
    p.ellipseShaded(11, 16, 5, 3, c);
    const far = flap(f, 15, 5);
    p.line(9, 15, 4, far, 0xd06088);
    p.line(4, far, 3, far + (far < 15 ? -1 : 1), INK);
    p.line(15, 15, 20, 13, 0xf8a8c0); // neck
    p.ellipseShaded(21, 12, 2, 2, 0xf8a8c0);
    p.line(22, 13, 23, 15, 0x2a2a34); // bent beak
    p.set(21, 11, INK);
    const near = flap(f, 15, 4);
    p.line(11, 15, 8, near, c);
    p.line(8, near, 7, near + (near < 15 ? -1 : 1), INK);
    p.outline();
    return p;
  }
  const st = f === 2 ? 2 : 0;
  p.line(10 - st, 19, 10 - st, 31, 0xe8789a);
  if (f === 1) p.line(13, 19, 15, 24, 0xe8789a), p.line(15, 24, 12, 25, 0xe8789a); // one leg tucked
  else p.line(13 + st, 19, 13 + st, 31, 0xe8789a);
  p.ellipseShaded(10, 16, 6, 4, c);
  p.ellipse(7, 17, 3, 2, 0xd06088); // wing
  if (f === 2) p.line(8, 14, 4, 6, 0xf8a8c0); // wing up
  const hx = f === 1 ? 4 : 0;
  p.line(14, 14, 16, 9, 0xf8a8c0);
  p.line(16, 9, 15 + hx, 5, 0xf8a8c0);
  p.line(17, 9, 16 + hx, 5, c);
  p.ellipseShaded(16 + hx, 4, 2, 2, 0xf8a8c0);
  p.line(17 + hx, 5, 20 + hx, 7, 0x2a2a34); // bent beak
  p.line(17 + hx, 4, 19 + hx, 5, 0xf8d0d8);
  p.set(16 + hx, 3, INK);
  p.outline();
  return p;
}

/** A beaver: brown, buck teeth, a flat scaly tail; frame 1 stands up, 2 waddles. */
function beaver(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x8a5a36;
  const up = f === 1 ? 4 : 0;
  p.ellipseShaded(3, 29, 4, 2, 0x5a4636); // flat tail
  p.set(2, 29, 0x7a6656);
  p.set(4, 30, 0x7a6656);
  p.rect(7 + (f === 2 ? -1 : 0), 29, 3, 2, darken(c, 0.8)); // feet
  p.rect(14 + (f === 2 ? 1 : 0), 29, 3, 2, darken(c, 0.8));
  p.ellipseShaded(11, 25 - up / 2, 7, 5 + up / 2, c);
  p.ellipse(12, 27, 4, 2, 0xb88a60); // belly
  p.ellipseShaded(18, 21 - up, 4, 3.5, lighten(c, 0.08));
  p.rect(20, 23 - up, 2, 2, 0xf4f0e0); // teeth
  p.rect(21, 21 - up, 2, 2, 0x3a2a24); // nose
  eye(p, 18, 20 - up);
  p.set(15, 18 - up, darken(c, 0.7)); // ear
  p.outline();
  return p;
}

/** A small owl dusted with star specks; frame 1 puffs the wings, 2 flies. */
function owl(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x7a6a90;
  const star = 0xfff0a0;
  if (f >= 2) {
    p.ellipseShaded(12, 17, 4, 4, c);
    p.ellipse(16, 14, 3, 3, lighten(c, 0.1));
    p.set(17, 13, 0xf0d040);
    p.line(10, 15, 4, flap(f, 15, 6), darken(c, 0.85)); // wings
    p.line(11, 15, 7, flap(f, 15, 4), c);
    p.line(13, 15, 15, flap(f, 15, 6), lighten(c, 0.15));
    p.line(9, 20, 6, 24, darken(c, 0.8));
    // star specks on the raised wing (they go down with it)
    p.set(6, flap(f, 15, 8), star);
    p.set(8, flap(f, 15, 6), 0xa8d8ff);
    p.set(12, 18, star);
    p.outline();
    return p;
  }
  p.line(10, 29, 10, 31, 0xe0b040);
  p.line(14, 29, 14, 31, 0xe0b040);
  p.ellipseShaded(12, 22, 6, 8, c);
  p.ellipse(13, 25, 3, 4, 0xd8cce0); // pale breast
  const w = f === 1 ? 2 : 0;
  p.ellipse(8 - w, 22, 2 + w / 2, 5, darken(c, 0.8)); // wing
  p.ellipse(12, 13, 5, 4, lighten(c, 0.08)); // head
  p.set(8, 8, c);
  p.set(9, 9, c);
  p.set(16, 8, c); // ear tufts
  p.set(15, 9, c);
  p.ellipse(10, 13, 2, 2, 0xfff4d0);
  p.ellipse(15, 13, 2, 2, 0xfff4d0);
  p.set(10, 13, INK);
  p.set(15, 13, INK);
  p.set(12, 15, 0xf0b040);
  p.set(13, 15, 0xf0b040); // beak
  for (const [x, y] of [[9, 20], [13, 19], [11, 23], [14, 21], [8, 18], [15, 24]]) p.set(x, y, star);
  p.set(12, 21, 0xa8d8ff);
  p.set(10, 25, 0xa8d8ff);
  p.set(16, 18, 0xa8d8ff);
  p.outline();
  return p;
}

/** A swift: small, dark, long crescent wings. Always in the air. */
function swift(f: number): Pix {
  if (f >= 3) return swift([1, 0, 2][f - 3]); // its wingbeat: high, back, down
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x4a4a6e;
  const y = f === 1 ? 15 : 17;
  p.ellipseShaded(12, y, 5, 2.5, c);
  p.ellipse(17, y - 1, 2.5, 2, c);
  p.set(18, y - 1, 0xf4f0e0); // pale throat
  p.set(18, y - 2, INK);
  p.line(8, y, 2, y + 1, c); // forked tail
  p.line(8, y, 2, y - 1, c);
  // a wing is two strokes: out from the shoulder, then curving back (a crescent)
  const wing = (x1: number, y1: number, x2: number, y2: number, col: number) => {
    for (const d of [0, 1]) {
      p.line(12, y - 2 + d, x1, y1 + d, col);
      p.line(x1, y1 + d, x2, y2 + d, darken(col, 0.8));
    }
  };
  if (f === 0) wing(10, y - 8, 2, y - 3, c);
  else if (f === 1) wing(13, y - 10, 8, y - 11, c);
  else wing(11, y + 6, 5, y + 7, c);
  if (f !== 2) p.line(11, y + 2, 8, y + 4, darken(c, 0.8)); // far wing peeks under the body
  p.outline();
  return p;
}

/** Three bees around a little glow; they circle between frames. */
function bees(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  p.ellipse(12, 16, 5, 5, 0xfff4b0);
  p.ellipse(12, 16, 3, 3, 0xffffff);
  const pos = [
    [[6, 10], [18, 13], [10, 23]],
    [[8, 8], [19, 16], [8, 22]],
    [[5, 12], [17, 10], [13, 24]],
  ][f];
  pos.forEach(([x, y], i) => {
    p.ellipse(x - 1, y - 2, 2, 1, 0xe8f4ff); // wings
    p.ellipse(x + 1, y - 2 + (f + i) % 2, 2, 1, 0xd0e4f8);
    p.ellipseShaded(x, y, 3, 2, 0xf0c030);
    p.set(x - 1, y, 0x2a2a34);
    p.set(x + 1, y, 0x2a2a34);
    p.set(x + 2, y - 1, INK);
  });
  p.outline();
  return p;
}

/** A fawn: tan with white spots, a patch of moss and a tiny sprout on its head. */
function deer(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xc88a54;
  const st = f === 2 ? 2 : 0;
  for (const [x, o] of [[6, -1], [9, 1], [14, -1], [17, 1]] as [number, number][]) p.line(x, 26, x + o * st, 31, darken(c, 0.78));
  p.ellipseShaded(11, 24, 7, 4, c);
  for (const [x, y] of [[8, 22], [11, 21], [14, 23], [10, 25], [6, 24]]) p.set(x, y, 0xfff0d8);
  p.ellipse(12, 27, 4, 1, 0xf0dcc0);
  p.line(16, 22, 18, 15, c); // neck
  p.line(17, 22, 19, 15, darken(c, 0.88));
  p.ellipseShaded(19, 13, 3.5, 3, lighten(c, 0.06));
  p.rect(21, 14, 2, 2, 0xf0dcc0);
  p.set(22, 14, INK); // nose
  eye(p, 19, 12);
  p.ellipse(16, 11, 1.5, 2, c); // ear
  p.set(16, 11, 0xe8a0a0);
  p.ellipse(18, 10, 2.5, 1, 0x5a9a46); // moss on the head
  p.set(19, 9, 0x7ac05a);
  p.line(19, 8, 19, 6, 0x4fae4a); // sprout
  p.ellipse(18, 6, 1.5, 1, 0x7ae05a);
  p.ellipse(21, 5, 1.5, 1, 0x7ae05a);
  if (f === 1) {
    p.set(18, 4, 0xfff0a0);
    p.set(22, 3, 0xfff0a0);
    p.set(16, 5, 0xfff0a0);
  }
  p.rect(5, 22, 2, 2, 0xf0dcc0); // tail
  p.outline();
  return p;
}

/** A fennec: sandy, with huge ears; frame 1 pricks them up, 2 trots. */
function fennec(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xe8c48a;
  const st = f === 2 ? 2 : 0;
  p.ellipseShaded(4, 27, 3, 2, darken(c, 0.88)); // bushy tail
  p.set(2, 28, 0x4a3a2a);
  p.line(8 - st, 28, 8 - st, 31, darken(c, 0.78));
  p.line(15 + st, 28, 15 + st, 31, darken(c, 0.78));
  p.ellipseShaded(11, 26, 6, 4, c);
  p.ellipse(12, 28, 3, 1, 0xf8ecd0);
  p.ellipseShaded(17, 21, 4, 3.5, lighten(c, 0.08));
  p.ellipse(20, 23, 2, 1.5, 0xf8ecd0);
  p.set(22, 23, INK);
  eye(p, 18, 20);
  const eh = f === 1 ? 2 : 0;
  p.ellipseShaded(14, 14 - eh, 1.8, 5, c); // huge ears
  p.ellipseShaded(18, 14 - eh, 1.8, 5, lighten(c, 0.05));
  p.line(14, 12 - eh, 14, 17 - eh, 0xe8a0a0);
  p.line(18, 12 - eh, 18, 17 - eh, 0xe8a0a0);
  p.outline();
  return p;
}

/** A young giraffe, a long neck folded into 32 px; frame 1 bows its head, 2 trots. */
function giraffe(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xeab84a;
  const st = f === 2 ? 2 : 0;
  for (const [x, o] of [[6, -1], [9, 1], [14, -1], [17, 1]] as [number, number][]) p.line(x, 24, x + o * st, 31, darken(c, 0.78));
  p.ellipseShaded(11, 21, 7, 4, c);
  p.line(4, 20, 3, 25, 0x8a5a2a); // tail
  const hx = f === 1 ? 3 : 0;
  const hy = f === 1 ? 4 : 0;
  for (let i = 0; i < 3; i++) p.line(15 + i, 19, 17 + hx + i, 8 + hy, i === 0 ? lighten(c, 0.1) : i === 1 ? c : darken(c, 0.85));
  p.ellipseShaded(19 + hx, 6 + hy, 3.5, 2.5, lighten(c, 0.08));
  p.rect(21 + hx, 7 + hy, 3, 2, 0xf0dcc0);
  eye(p, 19 + hx, 5 + hy);
  p.line(18 + hx, 3 + hy, 18 + hx, 1 + hy, 0x8a5a2a); // horns
  p.line(20 + hx, 3 + hy, 21 + hx, 1 + hy, 0x8a5a2a);
  p.set(18 + hx, 1 + hy, 0x5a3a1a);
  p.set(21 + hx, 1 + hy, 0x5a3a1a);
  for (const [x, y] of [[8, 20], [12, 22], [15, 19], [10, 24], [17 + hx / 2, 13], [16 + hx / 2, 10 + hy / 2], [6, 22]])
    p.rect(x, y, 2, 2, 0xa8643a);
  p.outline();
  return p;
}

/** A beluga: white, round-browed and smiling; frames 0-1 glide, 2 arches. */
function beluga(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xe8eef4;
  const y = f === 2 ? 20 : 23;
  p.ellipseShaded(11, y, 9, 4.5, c);
  p.ellipseShaded(18, y - 1, 4, 3.5, lighten(c, 0.05));
  p.ellipse(19, y - 3, 3, 2.5, 0xf8fbff); // round melon on the brow
  p.ellipse(21, y + 2, 2, 1, c);
  p.line(19, y + 2, 22, y + 2, 0x7a8aa0); // smile
  p.set(20, y, INK);
  p.set(20, y - 1, 0x7a8aa0);
  const ty = f === 1 ? -3 : 1;
  p.line(3, y, 0, y + ty - 2, darken(c, 0.85)); // flukes
  p.line(3, y, 0, y + ty + 3, darken(c, 0.85));
  p.line(1, y + ty - 2, 1, y + ty + 3, c);
  p.line(11, y + 3, 13, y + 6, darken(c, 0.82)); // flipper
  p.ellipse(9, y - 2, 4, 1, 0xc8d4e0); // shaded back
  p.outline();
  return p;
}

/** A polar bear cub: round and white; frame 1 sits up and waves, 2 plods. */
function polarbear(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xf0f4f8;
  const st = f === 2 ? 2 : 0;
  const up = f === 1 ? 3 : 0;
  p.rect(5 - st, 28, 4, 3, darken(c, 0.82));
  p.rect(15 + st, 28, 4, 3, darken(c, 0.82));
  p.ellipseShaded(11, 24 - up / 2, 8, 6 + up / 2, c);
  p.ellipseShaded(18, 18 - up, 4.5, 4, lighten(c, 0.02));
  p.ellipse(21, 20 - up, 2, 1.5, 0xe0e8ee);
  p.rect(22, 19 - up, 2, 1, INK); // nose
  p.ellipseShaded(15, 14 - up, 1.5, 1.5, c); // ears
  p.ellipseShaded(20, 14 - up, 1.5, 1.5, c);
  eye(p, 19, 17 - up);
  if (f === 1) p.line(16, 22, 21, 16, c), p.line(17, 22, 22, 16, darken(c, 0.85)); // paw up
  p.outline(0.5);
  return p;
}

/** An arctic fox: white, fluffy tail, small pointed ears; frame 1 pounces up, 2 trots. */
function arcticfox(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xf4f6fa;
  const st = f === 2 ? 2 : 0;
  p.ellipseShaded(4, 25, 4, 3, c); // fluffy tail
  p.line(8 - st, 28, 8 - st, 31, 0xc8d0d8);
  p.line(15 + st, 28, 15 + st, 31, 0xc8d0d8);
  p.ellipseShaded(11, 26, 6, 4, c);
  const up = f === 1 ? 2 : 0;
  p.ellipseShaded(17, 22 - up, 3.5, 3, c);
  p.ellipse(20, 23 - up, 2, 1.5, 0xe8eef4);
  p.set(22, 23 - up, INK);
  eye(p, 18, 21 - up);
  p.set(15, 18 - up, c);
  p.set(15, 19 - up, 0xe8eef4);
  p.set(18, 18 - up, c);
  p.set(18, 19 - up, 0xe8eef4);
  p.outline(0.5);
  return p;
}

/** A kingfisher: bright blue back, orange breast, a long beak; frame 1 looks up, 2 dives. */
function kingfisher(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const b = 0x2a9ae0;
  const o = 0xf08a3a;
  if (f >= 2) {
    p.ellipseShaded(11, 16, 5, 3, b);
    p.ellipse(11, 18, 4, 1.5, o);
    p.ellipseShaded(16, 14, 3, 3, b);
    p.line(18, 14, 23, 15, INK);
    p.line(9, 14, 3, flap(f, 14, 8), 0x1a6ab8); // wings
    p.line(11, 14, 8, flap(f, 14, 6), 0x3ab8f0);
    p.set(17, 13, INK);
    p.outline();
    return p;
  }
  p.line(10, 29, 10, 31, 0xe84a3a);
  p.line(13, 29, 13, 31, 0xe84a3a);
  p.ellipseShaded(11, 23, 5, 6, b);
  p.ellipse(13, 25, 3, 4, o);
  p.ellipse(9, 22, 2.5, 4, 0x1a6ab8); // wing
  p.line(8, 28, 6, 30, 0x1a6ab8);
  const hy = f === 1 ? -1 : 0;
  p.ellipseShaded(13, 15 + hy, 4, 3.5, 0x3ab8f0);
  p.set(11, 17 + hy, 0xf4f0e0); // white cheek
  p.line(16, 15 + hy + (f === 1 ? -1 : 0), 22, 15 + hy + (f === 1 ? -2 : 0), 0x3a3a44);
  p.line(16, 16 + hy, 21, 16 + hy + (f === 1 ? -1 : 0), 0x2a2a34);
  eye(p, 14, 14 + hy);
  p.outline();
  return p;
}

/** A crab: red-orange, claws up; frame 1 waves the claws high, 2 scuttles. */
function crab(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xe8603a;
  const sh = f === 2 ? 1 : 0;
  for (const x of [5, 7, 9]) p.line(x + sh, 27, x - 2 + sh, 31, darken(c, 0.75)); // legs
  for (const x of [14, 16, 18]) p.line(x + sh, 27, x + 2 + sh, 31, darken(c, 0.75));
  p.ellipseShaded(12 + sh, 26, 7, 4, c);
  p.line(10 + sh, 22, 10 + sh, 20, 0xf4a888); // eye stalks
  p.line(14 + sh, 22, 14 + sh, 20, 0xf4a888);
  p.set(10 + sh, 19, 0xffffff);
  p.set(14 + sh, 19, 0xffffff);
  p.set(10 + sh, 20, INK);
  p.set(14 + sh, 20, INK);
  const cy = f === 1 ? 7 : 12;
  for (const [x, d] of [[3, -1], [20, 1]] as [number, number][]) {
    p.line(x + (d > 0 ? -4 : 4) + sh, 25, x + sh, cy + 4, darken(c, 0.85)); // arm
    p.ellipseShaded(x + sh, cy + 2, 3, 3, lighten(c, 0.05)); // claw
    p.rect(x + sh, cy - 1, 1, 2, 0x2a1a24); // pincer gap
  }
  p.outline();
  return p;
}

/** An octopus: soft purple, curling tentacles; swims in the middle of the frame. */
function octopus(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xb868b8;
  const by = f === 1 ? 11 : 13;
  const w = [0, 2, -2][f];
  for (let i = 0; i < 5; i++) {
    const x0 = 5 + i * 3.5;
    for (let y = 0; y < 13; y++) {
      const x = x0 + Math.sin(y / 2.2 + i + f * 1.2) * 2 + w * (y / 13) * (i % 2 ? 1 : -1);
      p.set(x, by + 4 + y, y > 9 ? lighten(c, 0.2) : darken(c, 0.88 + (i % 2) * 0.1));
      p.set(x + 1, by + 4 + y, c);
    }
  }
  p.ellipseShaded(12, by, 7, 6, c);
  p.ellipse(12, by + 4, 6, 2, c);
  eye(p, 9, by + 1);
  eye(p, 15, by + 1);
  p.set(12, by + 4, 0x7a3a7a); // smile
  p.set(11, by + 3, 0x7a3a7a);
  p.set(13, by + 3, 0x7a3a7a);
  for (const [x, y] of [[8, by + 3], [16, by + 3]]) p.set(x, y, 0xf0a0c8); // blush
  p.outline();
  return p;
}

/** A clownfish: orange with white bands; frame 1 flares its fins, 2 darts. */
function clownfish(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xf2862a;
  const y = f === 2 ? 20 : 23;
  const ty = f === 1 ? -1 : f === 2 ? 2 : 0;
  p.ellipseShaded(13, y, 7, 5, c);
  p.line(6, y, 2, y + ty - 3, c); // tail fin
  p.line(6, y, 2, y + ty + 3, c);
  p.line(2, y + ty - 3, 2, y + ty + 3, darken(c, 0.85));
  for (const x of [9, 14, 18]) {
    p.rect(x, y - 4, 2, 9, 0xffffff);
    p.set(x - 1, y - 3, 0x2a1a24);
    p.set(x + 2, y + 3, 0x2a1a24);
  }
  p.rect(10, y - 5, 2, 1, darken(c, 0.8));
  p.rect(11, y - 6, 5, 1, c); // dorsal fin
  p.rect(11, y + 5, 3, f === 1 ? 3 : 2, darken(c, 0.82)); // belly fin
  eye(p, 19, y - 1);
  p.outline(0.5);
  return p;
}

/** A manta ray: a broad dark-blue diamond with a pale belly; the wings flap. */
function manta(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x3a5a9a;
  const lift = [0, -6, 5][f];
  p.line(5, 20, 0, 24, 0x2a3a6a); // thin tail
  for (let x = 3; x <= 22; x++) {
    const t = Math.abs(x - 13) / 10;
    const cy = 19 + lift * Math.min(1, t * 1.2) * (x < 13 ? 1 : 0.8);
    const h = 5 * (1 - t) + 0.8;
    for (let y = Math.round(cy - h / 2); y <= Math.round(cy + h / 2); y++) {
      const top = y <= cy - h / 2 + 1.2;
      const bot = y >= cy + h / 2 - 1;
      p.set(x, y, top ? lighten(c, 0.2) : bot ? 0xc8d8ee : x > 14 ? darken(c, 0.85) : c);
    }
  }
  p.rect(20, 17, 3, 1, c); // cephalic fins
  p.rect(20, 21, 3, 1, c);
  eye(p, 19, 19);
  p.set(11, 18, 0x8aa8e0);
  p.set(14, 17, 0x8aa8e0);
  p.outline();
  return p;
}

/** A wolf: grey, a bushy tail, a long snout; frame 1 howls (head up), 2 runs. */
function wolf(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x8a8e9a;
  const st = f === 2 ? 3 : 0;
  p.ellipseShaded(3, 23, 3.5, 2.5, darken(c, 0.9)); // tail
  for (const [x, o] of [[6, -1], [9, 1], [14, -1], [17, 1]] as [number, number][]) {
    p.line(x, 26, x + o * st, 31, darken(c, 0.75));
    p.line(x + 1, 26, x + 1 + o * st, 31, darken(c, 0.88));
  }
  p.ellipseShaded(11, 23, 7, 4, c);
  p.ellipse(11, 26, 5, 1.5, 0xc8ccd4);
  const up = f === 1 ? 5 : 0;
  p.line(15, 21, 17, 19 - up, c); // neck
  p.line(16, 22, 18, 20 - up, darken(c, 0.88));
  p.ellipseShaded(18, 18 - up, 3.5, 3, lighten(c, 0.06));
  const sy = f === 1 ? 12 : 19; // snout
  p.line(20, 19 - up, 23, sy, lighten(c, 0.1));
  p.line(20, 20 - up, 23, sy + 1, 0xc8ccd4);
  p.set(23, sy, INK);
  eye(p, 18, 17 - up);
  p.set(16, 14 - up, c); // pointed ears
  p.set(16, 15 - up, c);
  p.set(17, 15 - up, c);
  p.set(19, 14 - up, darken(c, 0.85));
  p.set(19, 15 - up, darken(c, 0.85));
  p.set(18, 15 - up, c);
  p.outline();
  return p;
}

/** A small wild horse: bay coat, dark mane, fills the width; frame 1 tosses its head, 2 gallops. */
function horse(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xa8683a;
  const st = f === 2 ? 3 : 0;
  p.line(2, 17, 0, 24, 0x3a2a24); // tail
  p.line(2, 18, 1, 25, 0x4a3a2a);
  for (const [x, o] of [[5, -1], [8, 1], [15, -1], [18, 1]] as [number, number][]) {
    p.line(x, 22, x + o * st, 31, darken(c, 0.75));
    p.line(x + 1, 22, x + 1 + o * st, 31, darken(c, 0.85));
    p.rect(x + o * st, 30, 2, 2, 0x3a2a24); // hooves
  }
  p.ellipseShaded(11, 19, 8, 4.5, c);
  const hy = f === 1 ? -3 : 0;
  p.line(17, 17, 19, 9 + hy, c); // neck
  p.line(18, 17, 20, 9 + hy, c);
  p.line(16, 17, 18, 9 + hy, 0x3a2a24); // mane
  p.ellipseShaded(21, 8 + hy, 2.5, 2.2, lighten(c, 0.08));
  p.rect(21, 10 + hy, 3, 2, darken(c, 0.8)); // muzzle
  p.set(23, 11 + hy, INK);
  eye(p, 21, 7 + hy);
  p.set(18, 5 + hy, 0x3a2a24); // ear
  p.set(19, 5 + hy, 0x3a2a24);
  p.outline();
  return p;
}

/** A stork: white with black wingtips and a long red beak; frame 1 clacks (beak up), 2 flies. */
function stork(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const w = 0xf4f4f8;
  const red = 0xe8483a;
  if (f >= 2) {
    p.ellipseShaded(11, 17, 5, 3, w);
    p.ellipseShaded(17, 14, 2.5, 2.5, w);
    p.line(19, 14, 23, 16, red);
    p.line(8, 17, 3, 21, red); // legs trailing
    // wings with black tips
    const a = flap(f, 14, 4);
    const b = flap(f, 14, 3);
    p.line(12, 14, 6, a, w);
    p.line(13, 14, 10, b, w);
    p.line(6, a, 4, a + (a < 14 ? -2 : 2), INK);
    p.line(10, b, 9, b + (b < 14 ? -2 : 2), INK);
    p.set(18, 13, INK);
    p.outline();
    return p;
  }
  p.line(10, 21, 10, 31, red);
  p.line(13, 21, 13, 31, red);
  p.ellipseShaded(11, 18, 6, 4, w);
  p.rect(5, 17, 4, 3, INK); // black wing tip
  p.line(14, 15, 15, 9, w);
  p.line(15, 15, 16, 9, 0xdde0e8);
  p.ellipseShaded(16, 7, 2.5, 2, w);
  p.line(18, 7, 23, f === 1 ? 5 : 8, red);
  p.line(18, 8, 22, f === 1 ? 7 : 9, 0xc83a30);
  p.set(17, 6, INK);
  p.outline();
  return p;
}

/** The Sacchetto: a plastic bag adrift that thinks it is a jellyfish. 16x16, 3 frames of pulsing. */
function sacchetto(f: number): Pix {
  const p = new Pix(16, 16);
  const w = [0, 1, -1][f];
  p.ellipseShaded(8, 6, 5 + w, 4, 0xc8ccd4);
  p.rect(3 - w, 6, 10 + w * 2, 3, 0xb0b4c0);
  for (const x of [4, 7, 10]) p.line(x, 9, x + (f === 1 ? 1 : f === 2 ? -1 : 0), 14, 0x9a9eac); // torn strips
  p.rect(5, 1, 1, 2, 0xd8dce4); // handles
  p.rect(10, 1, 1, 2, 0xd8dce4);
  p.set(6, 6, 0x2a2a34);
  p.set(10, 6, 0x2a2a34);
  p.outline(0.5);
  return p;
}

/** Plastic waste piled into a wall: bottles, bags, a crate. One 16x16 tile, repeated. */
function debris(): Pix {
  const p = new Pix(16, 16);
  p.rect(0, 0, 16, 16, 0x6a6e7a);
  p.shaded(1, 1, 6, 4, 0x4a8ac0); // a bottle
  p.rect(7, 2, 2, 2, 0x3a6a98);
  p.shaded(9, 6, 6, 5, 0xd0c8b8); // a bag
  p.shaded(1, 8, 5, 7, 0xd05a4a); // a cap and a crate
  p.rect(2, 10, 3, 1, 0x9a3a30);
  p.shaded(8, 12, 7, 3, 0x5aa05a);
  p.set(12, 3, 0xf0f0f0);
  return p;
}

/** A ghost net, to lay over a trapped animal. */
/** A berry of light: what a freed animal is hungry for. */
function berry(): Pix {
  const p = new Pix(12, 13);
  p.ellipseShaded(4, 8, 3, 3, 0xc8f04a);
  p.ellipseShaded(8, 9, 3, 3, 0xe8ff7a);
  p.set(3, 7, 0xffffff);
  p.set(7, 8, 0xffffff);
  p.line(6, 5, 6, 2, 0x5a8a3a);
  p.line(6, 2, 9, 1, 0x6ab04a);
  p.set(8, 2, 0x8ad06a);
  p.outline();
  return p;
}

/** The other things an animal may ask for, in the order of FOODS after the berry. */
function foods(): Pix[] {
  const leaf = new Pix(12, 13);
  leaf.ellipseShaded(6, 7, 4, 3, 0x7fe07a);
  leaf.line(2, 10, 10, 4, 0x3f9a4a);
  leaf.set(10, 4, 0xd8ffb0);
  const alga = new Pix(12, 13);
  alga.line(3, 12, 4, 3, 0x4ad0a0);
  alga.line(6, 12, 6, 1, 0x6af0c0);
  alga.line(9, 12, 8, 4, 0x4ad0a0);
  alga.set(6, 1, 0xd8fff0);
  const nectar = new Pix(12, 13);
  nectar.ellipseShaded(6, 8, 3, 4, 0xffc83a);
  nectar.set(6, 3, 0xffe27a);
  nectar.set(5, 6, 0xffffff);
  const root = new Pix(12, 13);
  root.ellipseShaded(6, 8, 3, 4, 0xe8a05a);
  root.line(6, 4, 4, 1, 0x6ab04a);
  root.line(6, 4, 8, 1, 0x8ad06a);
  root.set(5, 7, 0xffe0b0);
  const seed = new Pix(12, 13);
  seed.ellipseShaded(4, 9, 2, 2, 0xf0d060);
  seed.ellipseShaded(8, 8, 2, 2, 0xffe890);
  seed.ellipseShaded(6, 5, 2, 2, 0xf0d060);
  seed.set(5, 4, 0xffffff);
  for (const p of [leaf, alga, nectar, root, seed]) p.outline();
  return [leaf, alga, nectar, root, seed];
}

function net(): Pix {
  const p = new Pix(24, 20);
  for (let i = 0; i < 24; i += 4) p.line(i, 0, i + 6, 19, 0x9aa4a0);
  for (let i = 0; i < 24; i += 4) p.line(i + 6, 0, i, 19, 0x8a948e);
  p.line(0, 1, 23, 3, 0xb8c0bc);
  return p;
}

/** Seagrass: what a wall of plastic becomes when the current washes it. */
function seagrass(): Pix {
  const p = new Pix(16, 24);
  for (const [x, h, c] of [[3, 18, 0x3fae6a], [7, 23, 0x4fc07a], [11, 16, 0x3fae6a], [13, 12, 0x6ad08a]] as [number, number, number][])
    for (let y = 0; y < h; y++) p.set(x + Math.round(Math.sin(y / 4) * 1.2), 23 - y, y % 5 === 0 ? lighten(c, 0.2) : c);
  return p;
}

/** Potion ingredients, 10x10 each. */
export const INGREDIENTS = ['menta', 'tiglio', 'pioggia', 'papavero', 'alga', 'posidonia', 'sale', 'salicornia', 'ulva',
  'polline', 'mentaAcqua', 'rugiada', 'aloe', 'baobab', 'argilla', 'licheni', 'bacche', 'pelo', 'cometa', 'lucciola', 'respiro'] as const;
export type Ingredient = (typeof INGREDIENTS)[number];

function ingredient(i: number): Pix {
  const p = new Pix(10, 10);
  switch (INGREDIENTS[i]) {
  case 'menta': {
    // mint: two pointed leaves on a stem
    p.line(5, 9, 5, 3, 0x3f8f3c);
    p.ellipseShaded(3, 5, 2.5, 1.5, 0x5fd06a);
    p.ellipseShaded(7, 3, 2.5, 1.5, 0x5fd06a);
    break;
  }
  case 'tiglio': {
    // linden: a pale wing-leaf and a cluster of small yellow flowers
    p.ellipseShaded(4, 6, 3, 2, 0xd8e8a0);
    for (const [x, y] of [[6, 2], [8, 3], [7, 5], [5, 3]]) p.ellipse(x, y, 1, 1, 0xfff0a0);
    p.line(4, 6, 7, 3, 0x9a8a40);
    break;
  }
  case 'pioggia': {
    // rainwater: a clear drop
    p.ellipseShaded(5, 6, 3, 3, 0x6ab8ff);
    p.line(5, 1, 5, 3, 0x8fd0ff);
    p.set(4, 2, 0x8fd0ff);
    p.set(4, 5, 0xffffff);
    break;
  }
  case 'alga': {
    // brown seaweed: forked olive fronds
    p.line(5, 9, 5, 4, 0x6a5a2a);
    p.line(5, 4, 2, 1, 0x8a7a3a);
    p.line(5, 4, 8, 1, 0x8a7a3a);
    p.ellipse(2, 2, 1.5, 1, 0x9a8a4a);
    p.ellipse(8, 2, 1.5, 1, 0x9a8a4a);
    p.ellipse(5, 6, 1.5, 1, 0x7a6a32);
    break;
  }
  case 'posidonia': {
    // posidonia: long ribbon leaves
    for (const [x, c] of [[3, 0x3f9a5a], [5, 0x4fb06a], [7, 0x3f9a5a]] as [number, number][]) p.line(x, 9, x + (x - 5), 0, c);
    break;
  }
  case 'sale': {
    // sea salt: white crystals on a dark stone
    p.ellipseShaded(5, 7, 4, 2, 0x5a5a66);
    for (const [x, y] of [[3, 5], [5, 4], [7, 5], [4, 3], [6, 3]]) p.rect(x, y, 1, 1, 0xffffff);
    p.rect(5, 2, 1, 1, 0xe8f0ff);
    break;
  }
  case 'salicornia': {
    // samphire: green jointed stems
    for (const x of [3, 5, 7]) {
      p.line(x, 9, x, 2 + (x % 3), 0x6ab04a);
      for (let y = 3; y < 9; y += 2) p.set(x, y, 0x9ad06a);
    }
    p.line(5, 5, 7, 4, 0x6ab04a);
    break;
  }
  case 'ulva': {
    // sea lettuce: a bright green ruffled leaf
    p.ellipseShaded(5, 5, 4, 3.5, 0x7ae05a);
    p.line(2, 4, 8, 6, 0xa8f08a);
    break;
  }
  case 'papavero': {
    // poppy: four red petals
    for (const [x, y] of [[3, 3], [6, 3], [3, 6], [6, 6]]) p.ellipseShaded(x + 0.5, y + 0.5, 2, 2, 0xe8483a);
    p.rect(4, 4, 2, 2, 0x2a1a24);
    break;
  }
  case 'polline': {
    // pollen: a stamen dusted with yellow grains
    p.line(5, 9, 5, 4, 0x6aa04a);
    p.ellipseShaded(5, 3, 2, 1.5, 0xf0c030);
    for (const [x, y] of [[2, 2], [8, 2], [3, 6], [7, 5], [1, 4], [8, 7]]) p.set(x, y, 0xffe86a);
    break;
  }
  case 'mentaAcqua': {
    // water mint: round mint leaves with a drop
    p.line(4, 9, 4, 3, 0x3f8f3c);
    p.ellipseShaded(2.5, 4, 2, 1.5, 0x4fc8a0);
    p.ellipseShaded(6, 2.5, 2.5, 1.5, 0x4fc8a0);
    p.ellipseShaded(6, 5.5, 2, 1.5, 0x5fd8b0);
    p.ellipseShaded(7.5, 8, 1.5, 1.5, 0x6ab8ff);
    p.set(7, 7, 0xffffff);
    break;
  }
  case 'rugiada': {
    // dew: a drop on a blade of grass
    p.line(1, 9, 8, 4, 0x4fb050);
    p.line(2, 9, 9, 5, 0x3f8f3c);
    p.ellipseShaded(5, 5, 2.5, 2.5, 0x9adcff);
    p.set(4, 4, 0xffffff);
    p.set(6, 6, 0x6ab8ff);
    break;
  }
  case 'aloe': {
    // aloe: spiky fleshy leaves from a rosette
    for (const [x, y, c] of [[1, 2, 0x4fa86a], [8, 2, 0x4fa86a], [3, 0, 0x5fc07a], [6, 0, 0x5fc07a], [5, 1, 0x6ad08a]] as [number, number, number][])
      p.line(5, 9, x, y, c);
    p.line(4, 9, 3, 3, 0x3f9a5a);
    p.line(6, 9, 7, 3, 0x3f9a5a);
    p.set(2, 2, 0xe8f8c8);
    p.set(8, 3, 0xe8f8c8);
    p.rect(3, 8, 5, 2, 0x4fa86a);
    break;
  }
  case 'baobab': {
    // baobab: a palmate leaf of five leaflets
    p.line(5, 9, 5, 5, 0x6a8a3a);
    for (const [x, y] of [[1, 4], [3, 1], [5, 0], [7, 1], [9, 4]]) {
      p.line(5, 5, x, y, 0x5aa83a);
      p.ellipse(x, y + 0.5, 1, 1, 0x7ac84a);
    }
    p.set(5, 4, 0x9ae06a);
    break;
  }
  case 'argilla': {
    // clay: a lump of reddish clay
    p.ellipseShaded(5, 6, 4, 3, 0xc8683a);
    p.ellipseShaded(3.5, 4, 2, 1.5, 0xd8805a);
    p.set(6, 6, 0x8a4228);
    p.set(7, 7, 0x8a4228);
    break;
  }
  case 'licheni': {
    // lichens: grey-green crusty tufts on a bit of bark
    p.rect(1, 8, 8, 2, 0x5a4a3a);
    for (const [x, y, r, c] of [[3, 6, 2, 0x9ab89a], [6, 5, 2.5, 0xa8c8a0], [8, 7, 1.5, 0x8aa88a], [5, 3, 1.5, 0xc0d8b8]] as [number, number, number, number][])
      p.ellipseShaded(x, y, r, r - 0.5, c);
    p.set(4, 5, 0xe0f0d8);
    p.set(7, 4, 0xe0f0d8);
    break;
  }
  case 'bacche': {
    // berries: red and purple berries on a twig
    p.line(1, 8, 8, 2, 0x6a4a2a);
    p.ellipseShaded(3, 6, 1.5, 1.5, 0xe03a4a);
    p.ellipseShaded(6, 5, 1.5, 1.5, 0x8a3ab0);
    p.ellipseShaded(5, 8, 1.5, 1.5, 0xe03a4a);
    p.ellipseShaded(8, 3, 1.2, 1.2, 0x8a3ab0);
    p.set(1, 6, 0x4fb04a);
    p.set(2, 7, 0x4fb04a);
    break;
  }
  case 'pelo': {
    // musk-ox hair: a soft brown tuft
    p.ellipseShaded(5, 5, 4, 3.5, 0x8a6a4a);
    for (const [x, y] of [[2, 3], [4, 2], [7, 3], [8, 6], [3, 8], [6, 8]]) p.line(x, y, x + (x < 5 ? -1 : 1), y + (y < 5 ? -1 : 1), 0x9a7a58);
    p.ellipse(4, 4, 1.5, 1, 0xb89a78);
    break;
  }
  case 'cometa': {
    // comet dust: sparkly blue-white grains and a star
    for (const [x, y] of [[2, 6], [4, 7], [6, 8], [3, 4], [5, 5], [7, 6], [8, 8]]) p.set(x, y, x % 2 ? 0xa8d0ff : 0xe8f4ff);
    p.rect(7, 1, 1, 3, 0xffffff);
    p.rect(6, 2, 3, 1, 0xffffff);
    p.set(2, 2, 0x8ab8f8);
    p.set(1, 8, 0x8ab8f8);
    break;
  }
  case 'lucciola': {
    // the last firefly: a tiny glowing yellow-green bug
    p.ellipse(5, 5, 4, 4, 0x5a8a3a); // glow halo
    p.ellipse(5, 5, 3, 3, 0xa8e84a);
    p.ellipseShaded(5, 6, 2, 1.5, 0xf4ff6a);
    p.rect(3, 4, 2, 2, 0x3a3a2a); // head
    p.set(3, 4, 0xffffff);
    p.line(5, 3, 7, 1, 0xd8f0f8); // wings
    p.line(6, 4, 8, 2, 0xd8f0f8);
    break;
  }
  case 'respiro': {
    // a breath of the Earth: a swirl of blue-green air around a tiny globe
    p.ellipseShaded(5, 5, 2.5, 2.5, 0x3a8ad8);
    p.set(5, 4, 0x4fc86a);
    p.set(6, 5, 0x4fc86a);
    p.set(4, 5, 0x4fc86a);
    for (let t = 0; t < 14; t++) {
      const a = t * 0.55;
      p.set(5 + Math.cos(a) * (3 + t * 0.1), 5 + Math.sin(a) * (3 + t * 0.1) * 0.9, t % 2 ? 0x9ae8d8 : 0xc8f4ff);
    }
    break;
  }
  }
  p.outline();
  return p;
}

/** A fire salamander, black with yellow spots: frame 0 rests, 1 sings (a warm glow in its throat), 2 walks. */
function salamander(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x2a2630;
  const spot = 0xffc83a;
  const st = f === 2 ? 1 : 0;
  // tail, curling up behind
  p.line(2, 27, 6, 29, c);
  p.line(1, 25, 2, 27, c);
  p.ellipseShaded(11, 28, 6, 2.5, c);
  p.ellipseShaded(18, 27 - (f === 1 ? 1 : 0), 3.5, 2.5, c);
  for (const [x, y] of [[7, 30], [15, 30]]) p.rect(x + (x === 7 ? -st : st), y, 2, 2, c);
  for (const [x, y] of [[5, 28], [9, 27], [13, 28], [17, 26], [2, 26]]) p.set(x, y, spot);
  p.set(11, 27, spot);
  p.set(20, 26 - (f === 1 ? 1 : 0), 0xffffff);
  if (f === 1) {
    p.ellipse(19, 30, 2, 1.5, 0xff9a3a); // the song: an ember in the throat
    p.set(19, 30, 0xfff0a0);
  }
  p.outline();
  return p;
}

/** A golden eagle: frame 0 perches, 1 calls (wings half open), 2 flies. */
function eagle(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x6a4a2a;
  if (f >= 2) {
    p.ellipseShaded(12, 16, 5, 3, c);
    p.line(8, 15, 1, flap(f, 15, 9), darken(c, 0.8));
    p.line(9, 14, 3, flap(f, 14, 7), c);
    p.line(15, 14, 22, flap(f, 14, 8), lighten(c, 0.15));
    p.line(14, 15, 20, flap(f, 15, 7), c);
    p.ellipse(17, 14, 2.5, 2, 0xe8d8b0);
    p.line(19, 14, 21, 15, 0xe0b040);
    p.set(18, 13, 0x1a1a24);
    p.rect(5, 17, 3, 2, 0xe8d8b0);
    p.outline();
    return p;
  }
  const w = f === 1 ? 3 : 0;
  p.line(10, 29, 10, 31, 0xe0b040);
  p.line(14, 29, 14, 31, 0xe0b040);
  p.ellipseShaded(12, 23, 5, 7, c);
  p.ellipse(7 - w, 22, 2 + w / 2, 6, darken(c, 0.8)); // the wing on the shaded side
  if (f === 1) p.ellipse(18, 21, 3, 5, lighten(c, 0.1));
  p.ellipse(13, 26, 2.5, 3, lighten(c, 0.2)); // paler breast
  p.ellipseShaded(13, 14, 3.5, 3.5, 0xe8d8b0); // pale golden head
  p.line(16, 14, 19, 15, 0xe0b040); // hooked beak
  p.set(19, 16, 0xc89030);
  p.set(14, 13, 0x1a1a24);
  p.line(12, 12, 15, 12, darken(c, 0.7)); // the brow that makes it look far
  p.rect(9, 29, 3, 1, 0xe8d8b0); // tail
  p.outline();
  return p;
}

/** An alpine marmot, round and watchful: frame 0 sits upright, 1 whistles, 2 runs on all fours. */
function marmot(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0xa8804a;
  if (f === 2) {
    p.ellipseShaded(11, 27, 7, 3.5, c);
    p.ellipseShaded(18, 25, 3.5, 3, lighten(c, 0.08));
    p.rect(5, 30, 2, 2, darken(c, 0.75));
    p.rect(15, 30, 2, 2, darken(c, 0.75));
    p.line(3, 27, 1, 25, darken(c, 0.8));
    p.set(19, 24, 0x1a1a24);
    p.set(21, 26, 0x3a2a24);
    p.outline();
    return p;
  }
  p.ellipseShaded(12, 25, 5, 6.5, c);
  p.ellipse(13, 27, 3, 4, 0xe0c890); // pale belly
  p.ellipseShaded(13, 16 - (f === 1 ? 1 : 0), 4, 3.5, lighten(c, 0.08));
  p.set(10, 13 - (f === 1 ? 1 : 0), darken(c, 0.75));
  p.set(15, 13 - (f === 1 ? 1 : 0), darken(c, 0.75));
  p.set(14, 15 - (f === 1 ? 1 : 0), 0x1a1a24);
  p.rect(15, 17 - (f === 1 ? 1 : 0), 2, 1, 0x3a2a24);
  if (f === 1) p.set(17, 17, 0xffffff); // the whistle
  p.rect(9, 22, 2, 3, darken(c, 0.8));
  p.rect(15, 22, 2, 3, darken(c, 0.8));
  p.rect(9, 30, 3, 2, darken(c, 0.75));
  p.rect(13, 30, 3, 2, darken(c, 0.75));
  p.line(7, 29, 4, 30, darken(c, 0.8));
  p.outline();
  return p;
}

/** A mole: a dark velvet loaf low on the ground, a pink snout, big pale digging hands. Frame 1 lifts its snout, 2 steps. */
function mole(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x4a4250;
  const up = f === 1 ? 1 : 0;
  p.ellipseShaded(11, 27, 8, 4.5, c);
  p.ellipseShaded(18, 26 - up, 4, 3.5, lighten(c, 0.08));
  p.rect(21, 26 - up, 2, 2, 0xf0a0b0); // the snout
  p.set(23, 26 - up, 0xf8c0c8);
  p.set(19, 24 - up, 0x1a1a24);
  // the hands, wide like shovels
  const step = f === 2 ? 2 : 0;
  p.rect(15 + step, 29, 4, 3, 0xf0c8c0);
  p.rect(6 - step, 30, 3, 2, 0xf0c8c0);
  p.set(3, 27, darken(c, 0.7));
  p.outline();
  return p;
}

/** An ibex with long curved horns: frame 0 stands, 1 lifts its head, 2 steps. */
function ibex(f: number): Pix {
  const p = new Pix(FRAME_W, FRAME_H);
  const c = 0x9a7a5a;
  const st = f === 2 ? 1 : 0;
  for (const x of [6, 9, 14, 17]) p.rect(x + (x % 2 ? st : -st), 24, 2, 8, darken(c, 0.75));
  p.ellipseShaded(11, 21, 7, 4, c);
  p.ellipse(11, 23, 5, 2, 0xd8c8a8);
  const hy = f === 1 ? -2 : 0;
  p.line(16, 19, 18, 14 + hy, c);
  p.line(17, 19, 19, 14 + hy, lighten(c, 0.1));
  p.ellipseShaded(19, 13 + hy, 2.5, 2, lighten(c, 0.08));
  p.rect(21, 13 + hy, 2, 2, lighten(c, 0.15));
  p.set(19, 12 + hy, 0x1a1a24);
  p.line(19, 16 + hy, 19, 18 + hy, 0x5a4a3a); // beard
  // the horns sweep back in a long arc
  for (let t = 0; t <= 8; t++) {
    const a = -Math.PI / 2 - (t / 8) * 1.7;
    p.set(18 + Math.cos(a) * 6 + 0, 11 + hy + Math.sin(a) * 6 + 5, t % 2 ? 0x6a5a4a : 0x4a3e34);
    p.set(17 + Math.cos(a) * 6 + 0, 11 + hy + Math.sin(a) * 6 + 5, 0x5a4a3e);
  }
  p.rect(3, 19, 2, 2, c); // tail
  p.outline();
  return p;
}

/** Objects to find and keep: some spells need them. */
export const ITEMS = ['flint'];
function item(_i: number): Pix {
  // a flint: a dark wedge of stone with a bright sharp edge and a spark
  const p = new Pix(12, 12);
  for (let y = 3; y < 11; y++) p.rect(2 + Math.max(0, 6 - y), y, 8 - Math.max(0, 6 - y) - Math.max(0, y - 8), 1, y < 6 ? 0x6a6a7a : 0x4a4a58);
  p.line(3, 9, 8, 3, 0xb8b8c8);
  p.set(9, 2, 0xfff0a0);
  p.set(10, 1, 0xffc83a);
  p.set(10, 3, 0xff9a3a);
  p.outline();
  return p;
}

/** A wild hive: a straw dome in bands, with its dark door. */
function hive(): Pix {
  const p = new Pix(16, 16);
  for (let y = 2; y < 15; y++) {
    const half = y < 5 ? y : y < 12 ? 6 : 6 - (y - 12);
    p.rect(8 - half, y, half * 2, 1, y % 3 === 0 ? 0xb8862a : 0xe8b84a);
  }
  p.rect(7, 10, 2, 3, 0x3a2410);
  p.rect(5, 15, 6, 1, 0x8a6a3a);
  p.outline();
  return p;
}

/** A stone brazier: frame 0 cold, frames 1 and 2 burning. */
function brazier(f: number): Pix {
  const p = new Pix(16, 24);
  p.shaded(6, 14, 4, 8, 0x6a6a76);
  p.rect(4, 22, 8, 2, 0x5a5a66);
  p.ellipseShaded(8, 13, 7, 3, 0x8a8a96);
  p.ellipse(8, 12, 5, 1.5, f ? 0xff9a3a : 0x2a2630);
  if (f) {
    const lean = f === 1 ? -1 : 0; // the flame leans to the left, with the wind
    p.ellipse(8 + lean, 8, 3, 4, 0xff7a2a);
    p.ellipse(8 + lean, 9, 2, 3, 0xffc83a);
    p.set(7 + lean, 3, 0xff9a3a);
    p.set(8 + lean, 10, 0xfff6c0);
    p.set(8, 11, 0xfff6c0);
  }
  return p;
}

/** A stone basin full of spring water, where potions are made. */
function basin(): Pix {
  const p = new Pix(28, 16);
  p.ellipseShaded(14, 10, 13, 5, 0x8a8a96);
  p.ellipse(14, 8, 10, 3, 0x4a9ad0);
  p.ellipse(11, 7, 4, 1, 0x9fe0ff);
  p.rect(9, 13, 10, 3, 0x6a6a76);
  p.outline();
  return p;
}

/** The birds, with a wingbeat in frames 3-5; the waders walk on the ground and fly only in the air. */
export const BIRDS: AnimalKey[] = ['parrot', 'heron', 'swift', 'eagle', 'kingfisher', 'owl', 'stork', 'flamingo'];
const WADERS: AnimalKey[] = ['heron', 'flamingo'];

export function makeAnimals(scene: Phaser.Scene): void {
  const draw: Record<AnimalKey, (f: number) => Pix> = {
    frog, heron, turtle, dolphin, seal,
    sloth, orangutan, parrot, flamingo, beaver, owl, swift, bees, deer, fennec, giraffe, beluga, polarbear, arcticfox, kingfisher, crab, octopus, clownfish, manta, wolf, horse, stork, salamander, eagle, marmot, ibex, mole,
  };
  for (const k of ANIMALS) {
    const bird = BIRDS.includes(k);
    addSheet(scene, k, (bird ? [0, 1, 2, 3, 4, 5] : [0, 1, 2]).map((f) => draw[k](f)));
    const mk = (name: string, frames: number[], rate: number) => {
      const key = `${k}-${name}`;
      if (scene.anims.exists(key)) scene.anims.remove(key);
      scene.anims.create({ key, frames: frames.map((frame) => ({ key: k, frame })), frameRate: rate, repeat: -1 });
    };
    mk('idle', [0, 0, 0, 1], 3);
    // a bird beats its wings: those that move by flying do it to go anywhere, the waders only in the air
    mk('run', bird && !WADERS.includes(k) ? [3, 4, 5, 4] : [0, 2], bird && !WADERS.includes(k) ? 12 : 8);
    if (bird) mk('fly', [3, 4, 5, 4], 12);
    mk('cast', [1], 4);
  }
  addSheet(scene, 'ingredients', INGREDIENTS.map((_, i) => ingredient(i)));
  addImage(scene, 'basin', basin());
  addSheet(scene, 'items', ITEMS.map((_, i) => item(i)));
  addSheet(scene, 'hive', [hive()]);
  addSheet(scene, 'brazier', [0, 1, 2].map((f) => brazier(f)));
  if (!scene.anims.exists('brazier-burn')) scene.anims.create({ key: 'brazier-burn', frames: scene.anims.generateFrameNumbers('brazier', { frames: [1, 2] }), frameRate: 7, repeat: -1 });
  addSheet(scene, 'sacchetto', [0, 1, 2].map((f) => sacchetto(f)));
  if (!scene.anims.exists('sacchetto-loop')) scene.anims.create({ key: 'sacchetto-loop', frames: scene.anims.generateFrameNumbers('sacchetto', {}), frameRate: 4, repeat: -1 });
  addImage(scene, 'debris', debris());
  addImage(scene, 'net', net());
  addSheet(scene, 'food', [berry(), ...foods()]);
  addImage(scene, 'seagrass', seagrass());
  makeWild(scene);
  makeGreats(scene);
}
