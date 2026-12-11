/** Small pixel-buffer toolkit used to generate every sprite at runtime. */
import Phaser from 'phaser';

export const EMPTY = -1;

export class Pix {
  readonly data: Int32Array;
  constructor(readonly w: number, readonly h: number) {
    this.data = new Int32Array(w * h).fill(EMPTY);
  }
  get(x: number, y: number): number {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return EMPTY;
    return this.data[y * this.w + x];
  }
  set(x: number, y: number, c: number): void {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.data[y * this.w + x] = c;
  }
  rect(x: number, y: number, w: number, h: number, c: number): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** Rect with a lit top row, shaded right column and bottom row. */
  shaded(x: number, y: number, w: number, h: number, base: number, light?: number): void {
    const dark = darken(base, 0.72);
    this.rect(x, y, w, h, base);
    this.rect(x + w - 1, y, 1, h, dark);
    this.rect(x, y + h - 1, w, 1, dark);
    if (light !== undefined || h > 2) this.rect(x, y, Math.max(1, w - 1), 1, light ?? lighten(base, 0.25));
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, c: number): void {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
  }
  /** Ellipse with top-left highlight and bottom-right shade, for blobby shapes. */
  ellipseShaded(cx: number, cy: number, rx: number, ry: number, base: number): void {
    // five tones: a small specular spot, light, base, shade, deep shade, and a cool bounce light on the dark rim
    const deep = darken(base, 0.52);
    const dark = darken(base, 0.74);
    const light = lighten(base, 0.22);
    const spec = lighten(base, 0.5);
    const bounce = mix(dark, 0x8a9ad8, 0.22);
    const big = rx >= 5 && ry >= 4;
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = dx * dx + dy * dy;
        if (d > 1) continue;
        const lightAmt = -dx * 0.6 - dy * 0.8;
        let c = lightAmt > 0.5 ? light : lightAmt < -0.72 && big ? deep : lightAmt < -0.38 ? dark : base;
        if (big && (dx + 0.42) ** 2 + (dy + 0.5) ** 2 < 0.035) c = spec;
        if (big && d > 0.8 && lightAmt < -0.6) c = bounce;
        this.set(x, y, c);
      }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: number): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  /** Selective outline: each empty pixel touching a filled one gets a darker shade of it. */
  outline(amount = 0.42, fixed?: number): void {
    const add: [number, number, number][] = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y) !== EMPTY) continue;
        const n = [this.get(x + 1, y), this.get(x - 1, y), this.get(x, y + 1), this.get(x, y - 1)].find(
          (c) => c !== EMPTY,
        );
        if (n !== undefined) add.push([x, y, fixed ?? darken(n, amount)]);
      }
    for (const [x, y, c] of add) this.set(x, y, c);
  }
  /** Light from the upper left: edges facing it get lighter, edges facing away darker. For silhouettes. */
  relief(amount = 0.16): void {
    const src = this.data.slice();
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= this.w || y >= this.h ? EMPTY : src[y * this.w + x]);
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const c = at(x, y);
        if (c === EMPTY) continue;
        if (at(x, y - 1) === EMPTY || at(x - 1, y) === EMPTY) this.data[y * this.w + x] = lighten(c, amount);
        else if (at(x + 1, y) === EMPTY || (at(x, y + 1) === EMPTY && y < this.h - 1)) this.data[y * this.w + x] = darken(c, 1 - amount);
      }
  }
  /** Distance haze: filled pixels blend towards `color`, more and more from row y0 down to row y1. */
  haze(color: number, y0: number, y1: number, max: number): void {
    for (let y = Math.max(0, y0); y < this.h; y++) {
      const t = Math.min(1, (y - y0) / (y1 - y0)) * max;
      for (let x = 0; x < this.w; x++) {
        const c = this.data[y * this.w + x];
        if (c !== EMPTY) this.data[y * this.w + x] = mix(c, color, t);
      }
    }
  }
  blit(src: Pix, ox: number, oy: number, flip = false): void {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const c = src.get(flip ? src.w - 1 - x : x, y);
        if (c !== EMPTY) this.set(ox + x, oy + y, c);
      }
  }
  toCanvas(): HTMLCanvasElement {
    const cv = document.createElement('canvas');
    cv.width = this.w;
    cv.height = this.h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.data.length; i++) {
      const c = this.data[i];
      if (c === EMPTY) continue;
      img.data[i * 4] = (c >> 16) & 255;
      img.data[i * 4 + 1] = (c >> 8) & 255;
      img.data[i * 4 + 2] = c & 255;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  }
}

export function darken(c: number, f: number): number {
  // shift darker colors slightly towards purple for a richer palette
  const r = ((c >> 16) & 255) * f;
  const g = ((c >> 8) & 255) * f * 0.94;
  const b = Math.min(255, (c & 255) * f + 10 * (1 - f));
  return (Math.round(r) << 16) | (Math.round(g) << 8) | Math.round(b);
}

export function lighten(c: number, f: number): number {
  const r = (c >> 16) & 255;
  const g = (c >> 8) & 255;
  const b = c & 255;
  const l = (v: number) => Math.round(v + (255 - v) * f);
  return (l(r) << 16) | (l(g) << 8) | l(Math.round(b * 0.96));
}

export function mix(a: number, b: number, t: number): number {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export function hex(c: number): string {
  return '#' + c.toString(16).padStart(6, '0');
}

/** Deterministic random generator so generated art is the same at every start. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Joins frames horizontally into one canvas and registers them as a Phaser spritesheet. */
export function addSheet(scene: Phaser.Scene, key: string, frames: Pix[]): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const w = frames[0].w;
  const h = frames[0].h;
  const sheet = new Pix(w * frames.length, h);
  frames.forEach((f, i) => sheet.blit(f, i * w, 0));
  const tex = scene.textures.addCanvas(key, sheet.toCanvas())!;
  frames.forEach((_f, i) => tex.add(i, 0, i * w, 0, w, h));
}

export function addImage(scene: Phaser.Scene, key: string, p: Pix | HTMLCanvasElement): void {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, p instanceof Pix ? p.toCanvas() : p);
}

/**
 * Light is not made of pixels: the textures of glows, mist, shafts of light and shadows are stretched smoothly,
 * while everything drawn (people, land, things) keeps its sharp pixels.
 */
export function soften(scene: Phaser.Scene, ...keys: string[]): void {
  for (const key of keys) scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
}
