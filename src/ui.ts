import Phaser from 'phaser';
import { sfx } from './audio';
import { KEYS, lastDevice, type Device } from './input';
import { t } from './i18n';

export const FONT = '"VT323", "Courier New", monospace';
export const TITLE_FONT = FONT;
/** VT323 draws smaller than its nominal size: scale it so layouts keep their proportions. */
const FONT_SCALE = 1.3;
export const W = 960;
export const H = 540;
/**
 * How many canvas pixels the game draws for each of its own. On dense screens the canvas is as fine as the
 * screen (or finer, then scaled down smoothly): every game pixel is the same size and text is sharp.
 */
const RES_KEY = 'terra-res';
export const RES = (() => {
  const asked = Number(new URLSearchParams(location.search).get('res'));
  if (asked >= 1 && asked <= 4) return Math.round(asked);
  const dpr = window.devicePixelRatio || 1;
  const long = Math.max(screen.width, screen.height) * dpr;
  const short = Math.min(screen.width, screen.height) * dpr;
  let res = Phaser.Math.Clamp(Math.ceil(Math.min(long / W, short / H) - 0.05), 1, 4);
  // A device that could not draw at this fineness (the page died before its first frames) gets a coarser one,
  // and keeps it: see resTrying / resOk.
  try {
    const was = JSON.parse(localStorage.getItem(RES_KEY) ?? '{}') as { max?: number; trying?: number };
    if (was.max) res = Math.min(res, was.max);
    if (was.trying) {
      res = Math.max(1, Math.min(res, was.trying - 1));
      localStorage.setItem(RES_KEY, JSON.stringify({ max: res }));
    }
  } catch {
    /* no storage: the screen's own fineness */
  }
  return res;
})();
/** A phone held sideways: the screen is small and read at arm's length, so panels of text are drawn larger and scroll. */
export const PHONE = new URLSearchParams(location.search).has('phone') || ('ontouchstart' in window && Math.min(screen.width, screen.height) < 600);
/**
 * Shows `body` (laid out from its own y = 0 down to `contentH`, before its scale) inside the strip of the screen
 * from `top`, `height` tall: what does not fit is reached by dragging a finger or turning the wheel.
 */
export function scrollBody(scene: Phaser.Scene, owner: Phaser.GameObjects.Container, body: Phaser.GameObjects.Container, top: number, height: number, contentH: number): void {
  const over = contentH * body.scaleY - height;
  body.y = top;
  if (over <= 0) return;
  const shape = scene.make.graphics({}, false).fillStyle(0xffffff).fillRect(0, top, W, height);
  body.setMask(shape.createGeometryMask());
  const more = scene.add.text(W / 2, top + height - 2, '▼', { fontSize: '18px', color: '#c9b8ff' }).setOrigin(0.5, 1);
  owner.add(more);
  scene.tweens.add({ targets: more, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
  const move = (dy: number) => {
    body.y = Phaser.Math.Clamp(body.y + dy, top - over, top);
    more.setVisible(body.y > top - over + 4);
  };
  const drag = (p: Phaser.Input.Pointer) => p.isDown && move((p.y - p.prevPosition.y) / RES);
  const wheel = (_p: unknown, _o: unknown, _dx: number, dy: number) => move(-dy * 0.5);
  scene.input.on('pointermove', drag);
  scene.input.on('wheel', wheel);
  owner.once('destroy', () => {
    scene.input.off('pointermove', drag);
    scene.input.off('wheel', wheel);
    shape.destroy();
  });
}
/** A heavy moment begins (the start, a new scene): if the page dies before resOk, the next start is coarser. */
export function resTrying(): void {
  try {
    const was = JSON.parse(localStorage.getItem(RES_KEY) ?? '{}') as { max?: number };
    localStorage.setItem(RES_KEY, JSON.stringify({ ...was, trying: RES }));
  } catch {
    /* nothing to remember it with */
  }
}
/** The game is drawing fine (or was closed on purpose): this fineness is good. */
export function resOk(): void {
  try {
    const was = JSON.parse(localStorage.getItem(RES_KEY) ?? '{}') as { max?: number; trying?: number };
    if (was.trying) localStorage.setItem(RES_KEY, JSON.stringify({ max: was.max }));
  } catch {
    /* nothing to forget */
  }
}
/** A screen scene draws in the game's own 960x540 units, whatever the canvas size. */
export function fitCamera(scene: Phaser.Scene): void {
  scene.cameras.main.setZoom(RES).setScroll((W - W * RES) / 2, (H - H * RES) / 2);
}

export function txt(
  scene: Phaser.Scene,
  x: number,
  y: number,
  s: string,
  size = 20,
  color = '#ffffff',
  extra: Phaser.Types.GameObjects.Text.TextStyle = {},
): Phaser.GameObjects.Text {
  return scene.add.text(x, y, s, {
    fontFamily: FONT,
    fontSize: `${Math.round(size * FONT_SCALE)}px`,
    color,
    stroke: '#140c24',
    strokeThickness: Math.max(2, Math.round(size / 6)),
    resolution: RES,
    ...extra,
  });
}

export interface Button extends Phaser.GameObjects.Container {
  setLabel(s: string): void;
  setEnabled(on: boolean): void;
  setSelected(on: boolean): void;
}

/** A rounded, glowing button usable with mouse and touch. */
export function button(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  color = 0x6a4fd8,
  size = 20,
): Button {
  const c = scene.add.container(x, y) as Button;
  const g = scene.add.graphics();
  const t = txt(scene, 0, 0, label, size).setOrigin(0.5);
  let enabled = true;
  let selected = false;
  let hover = false;
  let focused = false;
  const draw = () => {
    g.clear();
    const base = !enabled ? 0x3a3448 : color;
    if ((hover || selected || focused) && enabled) {
      g.fillStyle(0xffffff, 0.18);
      g.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 12);
    }
    g.fillStyle(Phaser.Display.Color.ValueToColor(base).darken(35).color, 1);
    g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 10);
    g.fillStyle(base, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h - 2, 10);
    g.fillStyle(0xffffff, 0.22);
    g.fillRoundedRect(-w / 2 + 4, -h / 2 + 3, w - 8, h / 3, 6);
    if (selected) {
      g.lineStyle(3, 0xfff2a8, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    if (focused) {
      g.lineStyle(3, 0xffffff, 1);
      g.strokeRoundedRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 14);
    }
    t.setAlpha(enabled ? 1 : 0.5);
  };
  draw();
  c.add([g, t]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => {
    hover = true;
    draw();
  });
  c.on('pointerout', () => {
    hover = false;
    draw();
    c.setScale(1);
  });
  c.on('pointerdown', () => {
    if (!enabled) return;
    c.setScale(0.95);
  });
  c.on('pointerup', () => {
    c.setScale(1);
    if (!enabled) return;
    sfx.click();
    onClick();
  });
  c.setLabel = (s: string) => t.setText(s);
  c.setEnabled = (on: boolean) => {
    enabled = on;
    draw();
  };
  c.setSelected = (on: boolean) => {
    selected = on;
    draw();
  };
  navItem(
    scene,
    c,
    () => {
      sfx.click();
      onClick();
    },
    (on) => {
      focused = on;
      draw();
    },
    () => enabled,
  );
  return c;
}

// ---------------- keyboard / gamepad navigation ----------------
// Arrows (or WASD, or the gamepad d-pad) move a highlight between the buttons on screen,
// Enter or Space (gamepad A) presses the highlighted one.

interface NavItem {
  obj: Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.Transform;
  activate: () => void;
  focus: (on: boolean) => void;
  enabled: () => boolean;
}

interface Nav {
  items: NavItem[];
  current?: NavItem;
}

const navs = new WeakMap<Phaser.Scene, Nav>();

/** World position and layer of an item, taking its parent container into account. */
function where(o: NavItem['obj']): { x: number; y: number; depth: number; visible: boolean } {
  const p = o.parentContainer;
  const visible = (o as unknown as Phaser.GameObjects.Components.Visible).visible && (!p || p.visible);
  return {
    x: o.x + (p ? p.x : 0),
    y: o.y + (p ? p.y : 0),
    depth: p ? p.depth : (o as unknown as Phaser.GameObjects.Components.Depth).depth,
    visible,
  };
}

/** Items that can take the highlight now: only the top layer, so a pause panel hides what is behind it. */
function usable(nav: Nav): NavItem[] {
  const live = nav.items.filter((i) => i.obj.active && !i.obj.getData('noNav') && where(i.obj).visible && i.enabled());
  const top = Math.max(...live.map((i) => where(i.obj).depth));
  return live.filter((i) => where(i.obj).depth === top);
}

function setFocus(nav: Nav, item?: NavItem): void {
  nav.current?.focus(false);
  nav.current = item;
  item?.focus(true);
}

function move(nav: Nav, dx: number, dy: number): void {
  const items = usable(nav);
  if (!items.length) return;
  const cur = nav.current && items.includes(nav.current) ? nav.current : undefined;
  if (!cur) {
    // first press: highlight the top-left item
    setFocus(nav, [...items].sort((a, b) => where(a.obj).y - where(b.obj).y || where(a.obj).x - where(b.obj).x)[0]);
    return;
  }
  const c = where(cur.obj);
  let best: NavItem | undefined;
  let bestScore = Infinity;
  for (const it of items) {
    if (it === cur) continue;
    const p = where(it.obj);
    const along = (p.x - c.x) * dx + (p.y - c.y) * dy;
    if (along <= 4) continue;
    const across = Math.abs((p.x - c.x) * dy) + Math.abs((p.y - c.y) * dx);
    const score = along + across * 2;
    if (score < bestScore) {
      bestScore = score;
      best = it;
    }
  }
  if (best) setFocus(nav, best);
}

/** Registers an object for keyboard / gamepad navigation in its scene. button() does this by itself. */
export function navItem(
  scene: Phaser.Scene,
  obj: NavItem['obj'],
  activate: () => void,
  focus: (on: boolean) => void,
  enabled: () => boolean = () => true,
): void {
  let nav = navs.get(scene);
  if (!nav) {
    const n: Nav = { items: [] };
    nav = n;
    navs.set(scene, n);
    scene.events.once('shutdown', () => navs.delete(scene));
    const kb = scene.input.keyboard;
    const dirs: [string, number, number][] = [
      ['LEFT', -1, 0],
      ['A', -1, 0],
      ['RIGHT', 1, 0],
      ['D', 1, 0],
      ['UP', 0, -1],
      ['W', 0, -1],
      ['DOWN', 0, 1],
      ['S', 0, 1],
    ];
    dirs.forEach(([k, dx, dy]) => kb?.on(`keydown-${k}`, () => move(n, dx, dy)));
    const press = () => {
      const cur = n.current;
      if (cur && usable(n).includes(cur)) cur.activate();
      else move(n, 0, 0);
    };
    kb?.on('keydown-ENTER', press);
    kb?.on('keydown-SPACE', press);
  }
  const item: NavItem = { obj, activate, focus, enabled };
  nav.items.push(item);
  obj.once('destroy', () => {
    const n = navs.get(scene);
    if (!n) return;
    n.items = n.items.filter((i) => i !== item);
    if (n.current === item) n.current = undefined;
  });
}

/** Dark translucent panel with a soft border. */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 0.88): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0x0e0a20, alpha);
  g.fillRoundedRect(x, y, w, h, 14);
  g.lineStyle(3, 0x8f7bff, 0.8);
  g.strokeRoundedRect(x, y, w, h, 14);
  g.lineStyle(1, 0xffffff, 0.15);
  g.strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 10);
  return g;
}

/** Floating light motes, used as ambient magic in menus. */
export function motes(scene: Phaser.Scene, tint = [0x9ff3ff, 0xd8b4ff, 0xfff2a8]): Phaser.GameObjects.Particles.ParticleEmitter {
  return scene.add.particles(0, 0, 'glow', {
    x: { min: 0, max: W },
    y: { min: H * 0.2, max: H + 20 },
    lifespan: 5000,
    speedY: { min: -30, max: -10 },
    speedX: { min: -8, max: 8 },
    scale: { start: 0.25, end: 0 },
    alpha: { start: 0.7, end: 0 },
    tint,
    frequency: 120,
    blendMode: 'ADD',
  });
}

/** The backdrop of the menus: the enchanted night of the story, stars over the hills where the river is born. */
export function nightWorld(scene: Phaser.Scene, dim = 0.35): void {
  scene.add.image(0, 0, 'title_sky').setOrigin(0).setScale(2);
  for (let i = 0; i < 22; i++) {
    const s = scene.add.image(Math.random() * W, Math.random() * H * 0.55, 'spark').setScale(0.4 + Math.random() * 0.7).setAlpha(0.2).setBlendMode('ADD');
    s.setTint([0xffffff, 0x9ff3ff, 0xfff2a8, 0xd8b4ff][i % 4]);
    scene.tweens.add({ targets: s, alpha: 0.9, duration: 800 + Math.random() * 1600, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
  }
  scene.add.tileSprite(0, 0, W / 2, H / 2, 'far_valley').setOrigin(0).setScale(2).setTint(0x4a3a8a);
  scene.add.tileSprite(0, 0, W / 2, H / 2, 'mid_valley').setOrigin(0).setScale(2).setTint(0x5a4a98);
  scene.add.rectangle(0, 0, W, H, 0x0b0a1a, dim).setOrigin(0);
}

export function fadeTo(scene: Phaser.Scene, key: string, data?: object): void {
  scene.cameras.main.fade(300, 11, 10, 26, true);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

/**
 * Key caps for a hint such as ['{up}', '+', '{fire}'] (action names in braces, see input.KEYS).
 * 'hold', 'release' and 'orWord' are translated words; anything else is shown as plain text.
 * Returns a container whose origin is the left-middle point; its width is the hint's width.
 */
export function keyHint(
  scene: Phaser.Scene,
  x: number,
  y: number,
  parts: string[],
  device: Device = lastDevice,
  size = 18,
): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  let cx = 0;
  const h = Math.round(size * 1.6);
  for (const part of parts) {
    const m = /^\{(\w+)\}$/.exec(part) ?? /^#(.+)$/.exec(part); // {action} or #literal key
    if (m) {
      let label = part.startsWith('#') ? m[1] : (KEYS[device][m[1]] ?? m[1]);
      if (label === 'SPACE') label = t('keySpace');
      const tx = txt(scene, 0, 0, label, size, '#1a1030', { strokeThickness: 0 }).setOrigin(0.5);
      const w = Math.max(h, tx.width + 14);
      const g = scene.add.graphics();
      g.fillStyle(0x8a7ab0, 1).fillRoundedRect(cx, -h / 2 + 3, w, h, 6);
      g.fillStyle(0xf4f0ff, 1).fillRoundedRect(cx, -h / 2, w, h - 3, 6);
      tx.setPosition(cx + w / 2, -1);
      c.add([g, tx]);
      cx += w + 6;
    } else {
      const word = part === 'hold' || part === 'release' || part === 'orWord' ? t(part) : part;
      const tx = txt(scene, cx, 0, word, Math.round(size * 0.9), '#ffffff').setOrigin(0, 0.5);
      c.add(tx);
      cx += tx.width + 6;
    }
  }
  c.setSize(Math.max(0, cx - 6), h);
  return c;
}
