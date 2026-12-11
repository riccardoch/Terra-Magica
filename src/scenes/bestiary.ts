import Phaser from 'phaser';
import { t, speakerName } from '../i18n';
import { world } from '../state';
import { LEVELS } from '../levels/data';
import { WAY_OF, FOODS, foodOf } from '../forms';
import type { AnimalKey } from '../gfx/animals';
import { button, txt, panel, W } from '../ui';
import { THEMES } from '../gfx/sprites';

/** The great ones written into the maps themselves; the others are named by each place (see levels/greats). */
const OLD_GREATS: Record<number, string> = { 1: 'granruspa', 3: 'boss', 6: 'occhio', 10: 'nuberottami' };
const greatOf = (id: number): string | undefined => LEVELS[id].great?.kind ?? OLD_GREATS[id];

interface Entry {
  key: AnimalKey;
  /** i18n key of the place where you first meet it. */
  place: string;
  /** It is the keeper of a place: the spell it teaches. */
  spell?: string;
  /** It can be freed and walk with you. */
  companion: boolean;
}

/** Every animal of the journey, in the order of the places: those you free and the keepers. */
function entries(): Entry[] {
  const out: Entry[] = [];
  const add = (key: AnimalKey, place: string, spell?: string) => {
    let e = out.find((o) => o.key === key);
    if (!e) out.push((e = { key, place, companion: false }));
    if (spell) e.spell ??= spell;
    else e.companion = true;
  };
  for (const lv of LEVELS) {
    for (const tc of lv.teachers ?? []) add(tc.animal, lv.title, tc.spell);
    for (const a of lv.animals ?? []) add(a.key as AnimalKey, lv.title);
  }
  return out;
}

/**
 * The book of animals: a grid of everyone you can meet (a dark shape until you do) and, for the one you pick,
 * its picture, where it lives, what it can do, what it likes to eat and how things stand between you.
 */
export function showBestiary(scene: Phaser.Scene, onClose: () => void): Phaser.GameObjects.Container {
  const w = world();
  const all = entries();
  const known = (e: Entry) => (e.companion && ((w.forms ?? []).includes(e.key) || w.asks?.[e.key] !== undefined || !!w.cubs?.includes(e.key))) || (!!e.spell && w.spells.includes(e.spell as never));
  const c = scene.add.container(0, 0).setDepth(90);
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1) + '.';
  const COLS = 6;
  const CELL = 62;
  /** The frame of every page: the three chapters of the book, and the way back. */
  const frame = (tab: number, found: number, total: number) => {
    c.removeAll(true);
    c.add(scene.add.rectangle(0, 0, W, 540, 0x0b0a1a, 0.85).setOrigin(0).setInteractive());
    c.add(panel(scene, 16, 10, W - 32, 520));
    c.add(txt(scene, 40, 22, `🐾 ${t('bestiary')}`, 28, '#fff2c8'));
    c.add(txt(scene, 420, 32, t('bestFound', { n: String(found), m: String(total) }), 17, '#c9b8ff').setOrigin(1, 0));
    ([['bookAnimals', () => draw(Math.max(0, all.findIndex(known)))], ['bookGreats', () => greats(Math.max(0, greatList.findIndex((g) => met(g.kind))))], ['bookPlaces', () => places(0)]] as [string, () => void][]).forEach(([k, go], i) => {
      const b = button(scene, 520 + i * 138, 38, 130, 38, t(k), go, i === tab ? 0x3a9a6a : 0x4a3a7a, 18);
      c.add(b);
    });
    c.add(button(scene, W - 140, 496, 200, 44, t('back'), () => {
      c.destroy();
      onClose();
    }, 0x4a3a7a, 20));
  };
  /** A grid of cells to choose from, and the card panel beside it. Returns the card's left edge. */
  const grid = (n: number, sel: number, cols: number, cell: number, pic: (i: number, x: number, y: number) => void, pick: (i: number) => void): number => {
    for (let i = 0; i < n; i++) {
      const x = 40 + (i % cols) * cell;
      const y = 70 + Math.floor(i / cols) * cell;
      const on = i === sel;
      const g = scene.add.graphics();
      g.fillStyle(on ? 0x3a9a6a : 0x1f1a3a, on ? 0.75 : 0.9).fillRoundedRect(x, y, cell - 6, cell - 6, 8);
      g.lineStyle(on ? 3 : 1, on ? 0xfff2a8 : 0x5a4a8a, 1).strokeRoundedRect(x, y, cell - 6, cell - 6, 8);
      c.add(g);
      pic(i, x + (cell - 6) / 2, y + (cell - 6) / 2);
      const z = scene.add.zone(x, y, cell - 6, cell - 6).setOrigin(0).setInteractive();
      z.on('pointerdown', () => pick(i));
      c.add(z);
    }
    const cx = 440;
    c.add(panel(scene, cx, 66, W - cx - 32, 400, 0.6));
    return cx;
  };
  /** Text of a card, one block under the other. */
  const writer = (x: number, y0: number) => {
    let y = y0;
    return {
      head: (s: string) => {
        c.add(txt(scene, x, y, s, 17, '#ffd9a0'));
        y += 24;
      },
      body: (s: string, col = '#ffffff') => {
        const line = txt(scene, x, y, s, 16, col, { wordWrap: { width: W - x - 56 }, lineSpacing: 1 });
        c.add(line);
        y += line.height + 8;
      },
    };
  };

  // ---- the great ones: each with its place, what is said of it and what it really is
  const greatList = LEVELS.map((lv) => ({ kind: greatOf(lv.id), lv })).filter((g): g is { kind: string; lv: (typeof LEVELS)[number] } => !!g.kind);
  const met = (k: string) => w.flags.includes(`great:${k}`) || w.flags.includes(`greatok:${k}`);
  const greats = (sel: number) => {
    frame(1, greatList.filter((g) => met(g.kind)).length, greatList.length);
    const cx = grid(greatList.length, sel, 4, 92, (i, x, y) => {
      const p = scene.add.sprite(x, y, greatList[i].kind, 0);
      p.setScale(Math.min(70 / p.width, 70 / p.height));
      if (!met(greatList[i].kind)) p.setTintFill(0x0a0818).setAlpha(0.9);
      c.add(p);
    }, greats);
    const g = greatList[sel];
    const big = scene.add.sprite(cx + 84, 150, g.kind, 0);
    big.setScale(Math.min(130 / big.width, 130 / big.height));
    c.add(scene.add.image(cx + 84, 150, 'glow').setBlendMode('ADD').setTint(0xb04aff).setAlpha(met(g.kind) ? 0.45 : 0.1).setScale(3.4));
    c.add(big);
    if (!met(g.kind)) {
      big.setTintFill(0x0a0818);
      c.add(txt(scene, cx + 170, 96, '???', 30, '#ffb35a'));
      c.add(txt(scene, cx + 170, 136, t('bookGreatUnknown'), 17, '#c9b8ff', { wordWrap: { width: 290 } }));
      return;
    }
    const name = txt(scene, cx + 170, 84, t(`boss_${g.kind}`), 28, '#ffb35a');
    if (name.width > 300) name.setScale(300 / name.width);
    c.add(name);
    c.add(txt(scene, cx + 170, 122, t('bestLives', { p: t(g.lv.title) }), 16, '#c9b8ff', { wordWrap: { width: 290 } }));
    const ok = w.flags.includes(`greatok:${g.kind}`);
    c.add(txt(scene, cx + 170, 164, t(ok ? 'bookHealed' : 'bookAwake'), 16, ok ? '#9fffb0' : '#ffb3c1', { wordWrap: { width: 290 } }));
    const wr = writer(cx + 20, 232);
    wr.body(`«${t(`bossSub_${g.kind}`)}»`, '#fff2c8');
    wr.head(t('bookWhatItIs'));
    wr.body(t(`bossDesc_${g.kind}`));
  };

  // ---- the places: a view of each, who lives there, how much of it is saved, and what you can do at home
  const beenTo = (id: number) => id === 0 || w.seen.includes(id);
  const view = (id: number, x: number, y: number, wd: number, dark: boolean) => {
    const key = THEMES[LEVELS[id].theme].key;
    const s = wd / 480;
    for (const layer of ['sky', 'far', 'mid']) {
      const im = scene.add.image(x, y, `${layer}_${key}`).setScale(s);
      if (dark) im.setTint(0x1a1630);
      c.add(im);
    }
  };
  const places = (sel: number) => {
    frame(2, LEVELS.filter((l) => beenTo(l.id)).length, LEVELS.length);
    const cx = grid(LEVELS.length, sel, 4, 92, (i, x, y) => view(LEVELS[i].id, x, y, 80, !beenTo(LEVELS[i].id)), places);
    const lv = LEVELS[sel];
    view(lv.id, cx + 20 + 110, 82 + 62, 220, !beenTo(lv.id));
    if (!beenTo(lv.id)) {
      c.add(txt(scene, cx + 256, 96, '???', 30, '#fff2a8'));
      c.add(txt(scene, cx + 256, 136, t('bookPlaceUnknown'), 17, '#c9b8ff', { wordWrap: { width: 200 } }));
      return;
    }
    const name = txt(scene, cx + 256, 84, t(lv.title), 24, '#fff2a8', { wordWrap: { width: 210 }, lineSpacing: -2 });
    c.add(name);
    c.add(txt(scene, cx + 256, 92 + name.height, t('bookSaved', { n: String(w.pct?.[lv.id] ?? 0) }), 16, '#9fffb0'));
    const wr = writer(cx + 20, 216);
    const who = [...(lv.teachers ?? []).map((tc) => tc.animal), ...(lv.animals ?? []).map((a) => a.key as AnimalKey)].filter((k, i, a) => a.indexOf(k) === i);
    if (who.length) {
      wr.head(t('bookLivesHere'));
      wr.body(who.map((k) => (all.some((e) => e.key === k && known(e)) ? speakerName(`form_${k}`) : '???')).join(', '));
    }
    const gk = greatOf(lv.id);
    if (gk) {
      wr.head(t('bookGreatHere'));
      wr.body(met(gk) ? t(`boss_${gk}`) : '???', '#ffb35a');
    }
    wr.head(t('bookWhatToDo'));
    wr.body(t(lv.tip), '#e8dcff');
  };

  const draw = (sel: number) => {
    frame(0, all.filter(known).length, all.length);
    all.forEach((e, i) => {
      const x = 40 + (i % COLS) * CELL;
      const y = 70 + Math.floor(i / COLS) * CELL;
      const on = i === sel;
      const g = scene.add.graphics();
      g.fillStyle(on ? 0x3a9a6a : 0x1f1a3a, on ? 0.75 : 0.9).fillRoundedRect(x, y, CELL - 6, CELL - 6, 8);
      g.lineStyle(on ? 3 : 1, on ? 0xfff2a8 : 0x5a4a8a, 1).strokeRoundedRect(x, y, CELL - 6, CELL - 6, 8);
      c.add(g);
      const pic = scene.add.sprite(x + (CELL - 6) / 2, y + (CELL - 6) / 2 + 2, e.key, 0).setScale(1.7);
      if (!known(e)) pic.setTintFill(0x0a0818).setAlpha(0.9);
      c.add(pic);
      c.add(txt(scene, x + 4, y + 2, String(i + 1).padStart(2, '0'), 12, '#8a80b0'));
      const z = scene.add.zone(x, y, CELL - 6, CELL - 6).setOrigin(0).setInteractive();
      z.on('pointerdown', () => draw(i));
      c.add(z);
    });
    // ---- the card of the chosen one
    const e = all[sel];
    const cx = 440;
    c.add(panel(scene, cx, 66, W - cx - 32, 400, 0.6));
    const big = scene.add.sprite(cx + 70, 140, e.key, 0).setScale(4.5);
    c.add(scene.add.image(cx + 70, 140, 'glow').setBlendMode('ADD').setTint(0x9fffb0).setAlpha(known(e) ? 0.45 : 0.1).setScale(3));
    c.add(big);
    if (!known(e)) {
      big.setTintFill(0x0a0818);
      c.add(txt(scene, cx + 150, 96, '???', 30, '#fff2a8'));
      c.add(txt(scene, cx + 150, 136, t('bestUnknown'), 17, '#c9b8ff', { wordWrap: { width: 300 } }));
    } else {
      c.add(txt(scene, cx + 150, 84, speakerName(`form_${e.key}`), 30, '#fff2a8'));
      c.add(txt(scene, cx + 150, 122, t('bestLives', { p: t(e.place) }), 16, '#c9b8ff', { wordWrap: { width: 310 } }));
      const state = e.companion ? (w.asks?.[e.key] !== undefined ? t('bestWaiting', { n: String(w.asks[e.key]) }) : w.cubs?.includes(e.key) ? t('bestCub') : t('bestJoined')) : '';
      if (state) c.add(txt(scene, cx + 150, 164, state, 16, '#9fffb0', { wordWrap: { width: 310 } }));
      let y = 214;
      const head = (s: string) => {
        c.add(txt(scene, cx + 20, y, s, 17, '#ffd9a0'));
        y += 24;
      };
      const body = (s: string, col = '#ffffff', x = cx + 20) => {
        const line = txt(scene, x, y, s, 16, col, { wordWrap: { width: W - x - 56 }, lineSpacing: 1 });
        c.add(line);
        y += line.height + 6;
      };
      if (e.spell) {
        head(t('bestKeeper'));
        body(t('bestTeaches', { s: t(`sp_${e.spell}_name`) }));
      }
      const way = WAY_OF[e.key];
      if (way && e.companion) {
        head(t('bestAbility'));
        body(cap(t(`way_${way}`)));
        body(t(`use_${way}`), '#9fffb0');
      }
      head(t('bestFood'));
      c.add(scene.add.image(cx + 34, y + 12, 'food', FOODS.indexOf(foodOf(e.key))).setScale(2));
      body(t(`food_${foodOf(e.key)}`), '#ffffff', cx + 60);
    }
  };
  const first = all.findIndex(known);
  draw(Math.max(0, first));
  return c;
}
