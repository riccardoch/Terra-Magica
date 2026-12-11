/**
 * Art of the hero's home, where the story starts and ends: a bedroom in a city flat, 320x180 shown at 3x.
 * The window glass is a hole: the city, the rain and the lightning are drawn behind it by the scene.
 */
import Phaser from 'phaser';
import { Pix, EMPTY, addImage, addSheet, darken, lighten, mix, rng } from './pixel';

/** Where the glass is, in room pixels. */
export const GLASS = { x: 178, y: 16, w: 68, h: 50 };
/** Where the TV screen is, in room pixels. */
export const TV = { x: 239, y: 83, w: 30, h: 19 };

function room(night: boolean): Pix {
  const W = 320;
  const H = 180;
  const p = new Pix(W, H);
  const wall = night ? 0x24243f : 0xf0d8b0;
  const floor = night ? 0x33252a : 0xb07a4a;
  const wood = night ? 0x4a3226 : 0x7a4a2a;
  // wall: darker towards the ceiling, thin stripes of wallpaper
  for (let y = 0; y < 104; y++) p.rect(0, y, W, 1, mix(darken(wall, 0.8), wall, Math.min(1, y / 60)));
  for (let x = 4; x < W; x += 12) for (let y = 0; y < 102; y++) p.set(x, y, darken(p.get(x, y), 0.93));
  p.rect(0, 100, W, 2, lighten(wood, 0.1)); // skirting board
  p.rect(0, 102, W, 2, darken(wood, 0.7));
  // floor boards
  p.rect(0, 104, W, H - 104, floor);
  for (let y = 104; y < H; y += 13) p.rect(0, y, W, 1, darken(floor, 0.82));
  for (let x = 0; x < W; x += 34) for (let y = 104; y < H; y += 26) p.rect(x + ((y / 13) % 2) * 17, y, 1, 13, darken(floor, 0.8));
  // a round rug in the middle
  p.ellipse(178, 134, 54, 9, night ? 0x3a2a4a : 0x8a5aa0);
  p.ellipse(178, 134, 44, 6.5, night ? 0x4a3660 : 0xa878c0);
  p.ellipse(178, 134, 30, 4, night ? 0x3a2a4a : 0x8a5aa0);

  // the door, on the left
  p.shaded(8, 38, 26, 64, darken(wood, 0.9));
  p.rect(11, 42, 20, 24, darken(wood, 0.75));
  p.rect(11, 70, 20, 28, darken(wood, 0.75));
  p.rect(29, 72, 2, 2, 0xd8b85a);

  // the window: frame, sill, and a hole where the glass is
  p.rect(GLASS.x - 4, GLASS.y - 4, GLASS.w + 8, GLASS.h + 8, lighten(wood, 0.12));
  p.rect(GLASS.x - 4, GLASS.y - 4, GLASS.w + 8, 1, lighten(wood, 0.35));
  p.rect(GLASS.x - 6, GLASS.y + GLASS.h + 4, GLASS.w + 12, 3, lighten(wood, 0.25));
  p.rect(GLASS.x - 6, GLASS.y + GLASS.h + 7, GLASS.w + 12, 1, darken(wood, 0.6));
  p.rect(GLASS.x, GLASS.y, GLASS.w, GLASS.h, EMPTY);

  const X = 40; // the furniture of the first room, moved to the middle
  // bed
  p.shaded(X + 14, 82, 84, 24, night ? 0x3f4d86 : 0x6a8ae0);
  for (let x = X + 22; x < X + 96; x += 12) p.rect(x, 86, 1, 16, night ? 0x364277 : 0x5a7ad0);
  p.shaded(X + 14, 76, 20, 10, night ? 0xc8c8d8 : 0xffffff);
  p.rect(X + 10, 70, 4, 40, wood);
  p.rect(X + 98, 82, 4, 28, wood);
  // poster of a stag in a forest
  p.shaded(X + 60, 22, 30, 38, night ? 0x2a5a4a : 0x5aa88a);
  p.ellipse(X + 75, 56, 14, 4, night ? 0x3a7a5a : 0x7ac08a);
  p.rect(X + 70, 44, 10, 6, 0x6a4a2a);
  p.rect(X + 78, 38, 4, 7, 0x6a4a2a);
  p.rect(X + 80, 36, 5, 4, 0x6a4a2a);
  for (const x of [71, 73, 77, 79]) p.rect(X + x, 50, 1, 5, 0x5a3a22);
  p.line(X + 79, 35, X + 76, 29, 0x8a6a3a);
  p.line(X + 83, 35, X + 86, 29, 0x8a6a3a);
  p.line(X + 77, 31, X + 74, 30, 0x8a6a3a);
  p.line(X + 85, 31, X + 88, 30, 0x8a6a3a);
  // a photo: a child and a grandmother in a meadow full of fireflies
  p.shaded(X + 98, 30, 18, 15, 0xe8dcc0);
  p.rect(X + 100, 32, 14, 11, 0x1a2a4a);
  p.rect(X + 100, 40, 14, 3, 0x2a5a3a);
  p.rect(X + 103, 37, 2, 4, 0xff8f6a);
  p.rect(X + 109, 35, 3, 6, 0xb0a0c8);
  p.set(X + 110, 34, 0xe8e2da);
  for (const [x, y] of [[101, 33], [106, 34], [112, 33], [104, 36], [113, 37]]) p.set(X + x, y, 0xfff27a);
  // a shelf above the bed: the owl night-lamp and the alarm clock
  p.rect(X + 14, 60, 40, 2, wood);
  p.ellipseShaded(X + 24, 54, 5, 6, night ? 0xffd88a : 0xc8a878);
  p.rect(X + 20, 47, 2, 3, night ? 0xffd88a : 0xc8a878);
  p.rect(X + 26, 47, 2, 3, night ? 0xffd88a : 0xc8a878);
  p.set(X + 22, 52, 0x3a2a1a);
  p.set(X + 26, 52, 0x3a2a1a);
  p.shaded(X + 34, 53, 14, 7, 0x3a3a4a);
  p.rect(X + 35, 54, 12, 5, night ? 0x1a0a0a : 0x2a2a2a);
  // a plush whale on the bed
  p.ellipseShaded(X + 48, 78, 10, 5, 0x5a8ad0);
  p.ellipse(X + 50, 80, 7, 2, 0xc8e0f8);
  p.ellipseShaded(X + 37, 75, 3, 2, 0x5a8ad0);
  p.set(X + 54, 76, 0x1a2a4a);
  // a plant in a pot
  p.shaded(X + 112, 90, 12, 14, 0xc06a3a);
  p.ellipseShaded(X + 118, 84, 9, 8, night ? 0x2f7a3a : 0x3f9a3a);
  // the TV on its stand
  p.shaded(TV.x - 9, 106, TV.w + 18, 6, wood);
  p.rect(TV.x - 6, 112, 3, 6, darken(wood, 0.7));
  p.rect(TV.x + TV.w + 3, 112, 3, 6, darken(wood, 0.7));
  p.shaded(TV.x - 3, TV.y - 3, TV.w + 6, TV.h + 7, 0x2a2a3a);
  p.rect(TV.x, TV.y, TV.w, TV.h, 0x0c0c14);
  p.rect(TV.x + 10, TV.y + TV.h + 4, 10, 2, 0x3a3a4a);
  // books, on the right
  p.shaded(284, 30, 32, 72, darken(wood, 0.85));
  const r = rng(12);
  for (const y of [34, 52, 70, 88]) {
    p.rect(286, y + 12, 28, 2, lighten(wood, 0.1));
    let x = 287;
    while (x < 311) {
      const w = 2 + Math.floor(r() * 3);
      const h = 8 + Math.floor(r() * 4);
      const c = [0x8a4a4a, 0x4a6a8a, 0x6a8a4a, 0x8a7a4a, 0x6a4a8a, 0xb0a890][Math.floor(r() * 6)];
      p.shaded(x, y + 12 - h, w, h, night ? darken(c, 0.7) : c);
      x += w + (r() < 0.2 ? 2 : 0);
    }
  }
  return p;
}

/** The city behind the glass: a low sky, towers. `lights` gives only the lit windows, so they can all go out. */
function city(mode: 'night' | 'lights' | 'day'): Pix {
  const { w, h } = GLASS;
  const p = new Pix(w, h);
  const r = rng(31);
  if (mode !== 'lights') {
    const [top, low] = mode === 'night' ? [0x10111c, 0x2c2a3a] : [0x8ac8f0, 0xd8f0ff];
    for (let y = 0; y < h; y++) p.rect(0, y, w, 1, mix(top, low, y / h));
    if (mode === 'night') {
      // heavy clouds, lit from below by the city
      for (let i = 0; i < 9; i++) p.ellipse(r() * w, 4 + r() * 16, 10 + r() * 10, 3 + r() * 3, mix(0x1c1c2a, 0x34303e, r()));
    } else {
      p.ellipse(52, 12, 5, 5, 0xfff2a0);
      for (let i = 0; i < 3; i++) p.ellipse(10 + i * 22, 8 + (i % 2) * 6, 8, 2.5, 0xffffff);
    }
  }
  let x = 0;
  while (x < w) {
    const bw = 6 + Math.floor(r() * 8);
    const top = 16 + Math.floor(r() * 22);
    const c = mode === 'day' ? mix(0x8a9ab8, 0xb0bcd0, r()) : mix(0x07070e, 0x12121e, r());
    if (mode !== 'lights') {
      p.rect(x, top, bw, h - top, c);
      p.rect(x, top, 1, h - top, lighten(c, mode === 'day' ? 0.2 : 0.08));
      if (r() < 0.3) p.rect(x + Math.floor(bw / 2), top - 5, 1, 5, c);
    } else r();
    for (let wy = top + 2; wy < h - 1; wy += 3)
      for (let wx = x + 1; wx < x + bw - 1; wx += 2) {
        const lit = r() < 0.42;
        if (mode === 'lights' && lit) p.set(wx, wy, r() < 0.8 ? 0xffd27a : 0x9fd8ff);
        if (mode === 'day') p.set(wx, wy, 0x6a7a9a);
      }
    x += bw + (r() < 0.25 ? 1 : 0);
  }
  return p;
}

/** What the TV shows: a storm seen from the sky turning over the land (2 frames), a warning sign (2), no signal (2). */
function tv(frame: number): Pix {
  const p = new Pix(TV.w, TV.h);
  const r = rng(40 + frame);
  if (frame < 2) {
    p.rect(0, 0, TV.w, TV.h, 0x1a3a6a);
    p.ellipse(6, 13, 7, 5, 0x3a7a4a);
    p.ellipse(26, 5, 6, 4, 0x3a7a4a);
    // the spiral of a great storm
    for (let a = 0; a < 26; a++) {
      const t = a / 26;
      const ang = t * Math.PI * 4 + frame * 0.9;
      p.set(15 + Math.cos(ang) * t * 11, 9 + Math.sin(ang) * t * 7, 0xffffff);
      p.set(15 + Math.cos(ang + 0.25) * t * 11, 9 + Math.sin(ang + 0.25) * t * 7, 0xc8d8f0);
    }
    p.set(15, 9, 0x1a3a6a);
    p.rect(0, TV.h - 3, TV.w, 3, 0xb02a2a);
    for (let x = 1 + frame; x < TV.w; x += 3) p.set(x, TV.h - 2, 0xffffff);
  } else if (frame < 4) {
    p.rect(0, 0, TV.w, TV.h, frame === 2 ? 0xb02a2a : 0x6a1a1a);
    for (let y = 0; y < 9; y++) p.rect(15 - y * 0.8, 4 + y, y * 1.6 + 1, 1, 0xffd23a);
    p.rect(15, 7, 1, 4, 0x2a1a0a);
    p.set(15, 12, 0x2a1a0a);
  } else {
    for (let y = 0; y < TV.h; y++) for (let x = 0; x < TV.w; x++) p.set(x, y, [0x1a1a22, 0x6a6a74, 0xc8c8d0, 0x3a3a44][Math.floor(r() * 4)]);
  }
  return p;
}

/** One side of the window: a wooden frame with a bar across, empty where the glass is. */
function pane(): Pix {
  const w = GLASS.w / 2;
  const p = new Pix(w, GLASS.h);
  const c = 0x5a4332;
  p.rect(0, 0, w, GLASS.h, c);
  p.rect(2, 2, w - 4, GLASS.h / 2 - 3, EMPTY);
  p.rect(2, GLASS.h / 2 + 1, w - 4, GLASS.h / 2 - 3, EMPTY);
  p.rect(0, 0, w, 1, lighten(c, 0.25));
  return p;
}

function curtain(): Pix {
  const p = new Pix(12, 60);
  for (let x = 0; x < 12; x++) {
    const c = mix(0x5a3e6e, 0x7a5a94, (Math.sin(x * 1.3) + 1) / 2);
    p.rect(x, 0, 1, 58 + (x % 3), c);
  }
  p.rect(0, 0, 12, 2, 0x3a2a48);
  return p;
}

export function makeHome(scene: Phaser.Scene): void {
  addImage(scene, 'room_night', room(true));
  addImage(scene, 'room_day', room(false));
  addImage(scene, 'city_night', city('night'));
  addImage(scene, 'city_lights', city('lights'));
  addImage(scene, 'city_day', city('day'));
  addSheet(scene, 'tv_news', [0, 1, 2, 3, 4, 5].map(tv));
  addImage(scene, 'pane', pane());
  addImage(scene, 'curtain', curtain());
  // the room in pieces, for when the wind takes it away
  const tex = scene.textures.get('room_night');
  for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) tex.add(`t${i}_${j}`, 0, i * 20, j * 20, 20, 20);
}
