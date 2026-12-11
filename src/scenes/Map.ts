import { heroLevel, xpFor } from '../growth';
import Phaser from 'phaser';
import { t } from '../i18n';
import { showBestiary } from './bestiary';
import { save, world } from '../state';
import { LEVELS, FEATHERS } from '../levels/data';
import { SPELLS, SPELL_ORDER, COMBOS } from '../spells';
import { button, txt, panel, motes, fadeTo, nightWorld, scrollBody, PHONE, W, H } from '../ui';
import { music } from '../audio';

/**
 * Each place of the world, by level id: its sign and color, and where it lies on the map. The map follows the
 * river: the mountain where it is born to the west, the sea to the east; above what is high, below what is deep.
 */
const PLACES: Record<number, { icon: string; color: number; x: number; y: number }> = {
  9: { icon: '🐺', color: 0x8a9a5a, x: 95, y: 138 },
  10: { icon: '🌠', color: 0x5a4aa8, x: 205, y: 138 },
  5: { icon: '❄', color: 0x5aa0d8, x: 865, y: 138 },
  4: { icon: '🦒', color: 0xc8903a, x: 95, y: 254 },
  11: { icon: '🦅', color: 0x7a8aa8, x: 205, y: 254 },
  1: { icon: '🦥', color: 0x3a8a3a, x: 315, y: 254 },
  0: { icon: '🐸', color: 0x2f9a6a, x: 425, y: 254 },
  2: { icon: '🦩', color: 0x5a9a8a, x: 535, y: 254 },
  3: { icon: '🐝', color: 0x8a7ab0, x: 645, y: 254 },
  6: { icon: '🌀', color: 0x3a8ab0, x: 755, y: 254 },
  7: { icon: '🐢', color: 0x2a6ab0, x: 865, y: 254 },
  12: { icon: '🦎', color: 0x6a5a8a, x: 315, y: 370 },
  13: { icon: '💧', color: 0x5a6a52, x: 755, y: 370 },
  8: { icon: '🐙', color: 0xd86a8a, x: 865, y: 370 },
};
/** Which places touch. The ones joined by a passage you can walk are found in the levels' own `doors`. */
const LINKS: [number, number][] = [[9, 4], [4, 11], [11, 1], [1, 0], [0, 2], [2, 3], [3, 6], [6, 7], [8, 5], [7, 8], [9, 10], [0, 12], [12, 11], [3, 13], [13, 7]];

/** World map: one world, its places joined by paths. The Whale carries you to the ones you have already seen. */
export class MapScene extends Phaser.Scene {
  constructor() {
    super('Map');
  }

  create(): void {
    music.play('title');
    this.cameras.main.fadeIn(300, 11, 10, 26);
    nightWorld(this, 0.4);
    motes(this);
    txt(this, W / 2, 34, t('mapTitle'), 34, '#fff6d0').setOrigin(0.5);
    txt(this, W / 2, 66, t('mapTravel'), PHONE ? 18 : 15, '#d8d0f0').setOrigin(0.5);
    const total = (save.best ?? []).reduce((a, b) => a + (b ?? 0), 0);
    if (total > 0) txt(this, W - 30, 34, `⭐ ${t('totalPoints')}: ${total}`, 18, '#fff2a8').setOrigin(1, 0.5);

    const w = world();
    // a place of the one world opens when you have set foot in it; the others, in the order of the old journey
    // (a save from before every place was joined keeps the places it had opened)
    const old = (id: number) => id >= 2 && id <= 10;
    const open = (id: number) => id === 0 || w.seen.includes(id) || (old(id) && id <= save.unlocked);
    const done = (id: number) => w.flags.includes(`${id}:done`) || (old(id) && id < save.unlocked);
    const walk = (a: number, b: number) => Object.values(LEVELS[a].doors ?? {}).some((d) => d.to === b) || LEVELS[a].next === b || LEVELS[b].next === a;

    const cw = 100;
    const ch = 92;
    const path = this.add.graphics();
    for (const [a, b] of LINKS) {
      const pa = PLACES[a];
      const pb = PLACES[b];
      const lit = open(a) && open(b);
      const n = Math.ceil(Math.hypot(pb.x - pa.x, pb.y - pa.y) / 9);
      // a path you can walk is a full trail of light; the others are still to be opened
      for (let k = 1; k < n; k++) {
        if (!walk(a, b) && k % 2) continue;
        path.fillStyle(lit ? 0xfff2a8 : 0x8a84a8, lit ? 0.85 : 0.35).fillCircle(pa.x + ((pb.x - pa.x) * k) / n, pa.y + ((pb.y - pa.y) * k) / n, walk(a, b) ? 2.5 : 2);
      }
    }
    for (const lv of LEVELS) {
      const place = PLACES[lv.id];
      if (!place) continue;
      const ok = open(lv.id);
      const b = button(this, place.x, place.y, cw, ch, '', () => fadeTo(this, 'Level', { level: lv.id }), place.color, 18);
      b.setEnabled(ok);
      b.add(txt(this, 0, -24, ok ? place.icon : '🔒', 24).setOrigin(0.5));
      b.add(txt(this, 0, 14, ok ? t(lv.title) : t('mapUnknown'), PHONE ? 14 : 12, '#ffffff', { align: 'center', wordWrap: { width: cw - 8 }, lineSpacing: -2 }).setOrigin(0.5));
      if (ok && w.pct?.[lv.id]) b.add(txt(this, 0, ch / 2 - 9, `${w.pct[lv.id]}%`, 12, w.pct[lv.id] >= 100 ? '#9fffb0' : '#fff2a8').setOrigin(0.5));
      if (done(lv.id)) b.add(txt(this, cw / 2 - 11, -ch / 2 + 11, '★', 16, '#fff2a8').setOrigin(0.5));
      if (save.feathers?.includes(lv.id)) b.add(txt(this, -cw / 2 + 12, -ch / 2 + 11, '🪶', 13).setOrigin(0.5));
      if (w.at === lv.id) {
        // Lumi waits where you last were
        const lumi = this.add.sprite(place.x + cw / 2 - 6, place.y + ch / 2 - 4, 'lumi').setScale(2).play('lumi-fly');
        const glow = this.add.image(lumi.x, lumi.y, 'glow').setScale(1.1).setBlendMode('ADD').setTint(0xfff2a8).setAlpha(0.7);
        this.tweens.add({ targets: [lumi, glow], y: lumi.y - 6, duration: 1000, yoyo: true, ease: 'Sine.inOut', repeat: -1 });
      }
    }

    button(this, W - 100, 495, 160, 46, '‹ Menu', () => fadeTo(this, 'Title'), 0x4a3a7a, 20);
    const found = save.feathers?.length ?? 0;
    button(this, 130, 495, 210, 46, `🪶 ${t('feathers')} ${found}/${FEATHERS}`, () => this.showWords(), 0x2a6a8a, 18);
    button(this, 340, 495, 180, 46, `📖 ${t('grimoire')}`, () => this.showGrimoire(), 0x6a4a8a, 18);
    button(this, 530, 495, 180, 46, `🐾 ${t('bestiary')}`, () => showBestiary(this, () => undefined), 0x3a9a6a, 18);
    if (save.finished) button(this, 715, 440, 210, 46, '✦ ' + t('toDawn'), () => fadeTo(this, 'Dawn'), 0xd8784a, 18);
  }

  /** The Grimoire: the spells learned, the objects found, and the combinations: a riddle until you find them. */
  private showGrimoire(): void {
    const w = world();
    const c = this.add.container(0, 0).setDepth(50);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.8).setOrigin(0).setInteractive());
    const body = this.add.container(0, 0);
    body.add(txt(this, W / 2, 0, '📖 ' + t('grimoireTitle'), 28, '#fff2c8').setOrigin(0.5, 0));
    let y = 46;
    const head = (s: string) => {
      body.add(txt(this, 150, y, s, 20, '#ffd9a0'));
      y += 30;
    };
    const lv = heroLevel();
    body.add(txt(this, 150, y, '✦ ' + t('grimoireLevel').replace('{n}', String(lv)).replace('{a}', String(w.xp ?? 0)).replace('{b}', String(xpFor(lv + 1))), 18, '#fff2a8'));
    y += 32;
    head(t('grimoireSpells'));
    const known = SPELL_ORDER.filter((id) => id === 'spark' || w.spells.includes(id));
    known.forEach((id, i) => {
      const x = 150 + (i % 4) * 168;
      const yy = y + Math.floor(i / 4) * 34;
      body.add(this.add.image(x + 12, yy + 12, 'spellIcons', SPELLS[id].icon).setScale(1.6));
      body.add(txt(this, x + 30, yy + 2, t(`sp_${id}_name`), 17, '#ffffff'));
    });
    y += Math.ceil(known.length / 4) * 34 + 10;
    head(t('grimoireItems'));
    body.add(txt(this, 150, y, w.items.length ? w.items.map((id) => t(`itemName_${id.replace(/\d+$/, '')}`)).join(' · ') : t('grimoireNone'), 17, w.items.length ? '#ffffff' : '#a8a0c0'));
    y += 34;
    head(t('grimoireGifts'));
    const gifts = w.gifts ?? [];
    if (!gifts.length) {
      body.add(txt(this, 150, y, t('grimoireNone'), 17, '#a8a0c0'));
      y += 34;
    }
    for (const g of gifts) {
      body.add(txt(this, 150, y, `✦ ${t(`giftName_${g}`)}: ${t(`giftDesc_${g}`)}`, 16, '#9fffb0'));
      y += 26;
    }
    y += 8;
    head(t('grimoireCombos'));
    const hint = txt(this, 150, y, t('grimoireHint'), 15, '#d8d0f0', { wordWrap: { width: W - 300 } });
    body.add(hint);
    y += hint.height + 10;
    for (const combo of COMBOS) {
      const got = w.combos.includes(combo.id);
      const line = txt(
        this,
        150,
        y,
        got ? `✦ ${t(`combo_${combo.id}_name`)}: ${t(`combo_${combo.id}_desc`)}` : `?  «${t(`combo_${combo.id}_riddle`)}»`,
        16,
        got ? '#9fffb0' : '#c8c0e0',
        { wordWrap: { width: W - 300 }, lineSpacing: 1 },
      );
      body.add(line);
      y += line.height + 8;
    }
    this.closeable(c, body, y);
  }

  /** Fits a panel around what was laid out down to `y`, with a button to close it. */
  private closeable(c: Phaser.GameObjects.Container, body: Phaser.GameObjects.Container, y: number): void {
    // on a phone the page is drawn larger and wider; what does not fit scrolls, it is never shrunk
    const k = PHONE ? 1.3 : 1;
    const ph = Math.min(H - 16, y * k + 96);
    const top = (H - ph) / 2;
    c.add(panel(this, PHONE ? 20 : 110, top, W - (PHONE ? 40 : 220), ph));
    body.setScale(k).setX((W - W * k) / 2);
    c.add(body);
    scrollBody(this, c, body, top + 16, ph - 84, y);
    c.add(button(this, W / 2, top + ph - 36, 220, 46, t('back'), () => c.destroy(), 0x4a3a7a, 20));
  }

  /** The words of the Custodi found so far, in the order of the journey. */
  private showWords(): void {
    const c = this.add.container(0, 0).setDepth(50);
    const shade = this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.8).setOrigin(0).setInteractive();
    c.add(shade);
    const body = this.add.container(0, 0);
    body.add(txt(this, W / 2, 0, '🪶 ' + t('wordsTitle'), 28, '#fff2c8').setOrigin(0.5, 0));
    let y = 48;
    const ids = [...(save.feathers ?? [])].sort((a, b) => a - b);
    if (ids.length === 0) {
      const n = txt(this, W / 2, y, t('wordsNone'), 19, '#d8d0f0', { align: 'center', wordWrap: { width: 680 } }).setOrigin(0.5, 0);
      body.add(n);
      y += n.height + 16;
    }
    for (const id of ids) {
      const line = txt(this, 150, y, `${id + 1}. ${t(`word${id}`)}`, 18, '#ffffff', { wordWrap: { width: W - 300 }, lineSpacing: 2 });
      body.add(line);
      y += line.height + 10;
    }
    this.closeable(c, body, y);
  }
}
