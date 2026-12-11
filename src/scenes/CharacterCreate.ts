import Phaser from 'phaser';
import { t } from '../i18n';
import { save, persist, resetProgress, type Look } from '../state';
import {
  PRESETS,
  SKINS,
  HAIR_COLORS,
  OUTFITS,
  HAIR_STYLES,
  ACCESSORIES,
  AIDS,
  MARKS,
  BUILDS,
  buildCharacterSheet,
  randomLook,
} from '../gfx/character';
import { button, navItem, txt, panel, motes, fadeTo, nightWorld, W } from '../ui';
import { sfx } from '../audio';

// every option row shares one column: ‹ and › at the same place, the value centred between them
const ARROW_DX = 120;
const ARROW_W = 40;
const ARROW_H = 38;

export class CharacterScene extends Phaser.Scene {
  private look!: Look;
  private preview!: Phaser.GameObjects.Sprite;
  private previewKey = '';
  private counter = 0;
  private refreshers: (() => void)[] = [];
  private edit = false;
  /** A new game: the old progress is erased only when the new hero is confirmed, so you can still turn back. */
  private fresh = false;

  constructor() {
    super('Character');
  }

  init(data: { edit?: boolean; fresh?: boolean }): void {
    this.edit = !!data?.edit;
    this.fresh = !!data?.fresh;
    this.look = { ...(save.look ?? PRESETS[0]) };
    this.refreshers = [];
  }

  create(): void {
    this.cameras.main.fadeIn(300, 11, 10, 26);
    nightWorld(this, 0.45);
    motes(this);
    txt(this, W / 2, 34, t('ccTitle'), 32, '#fff6d0').setOrigin(0.5);
    button(this, 84, 34, 140, 40, `‹ ${t('back')}`, () => fadeTo(this, 'Title'), 0x4a3a7a, 18);

    // ---- preview on a glowing pedestal ----
    const px = 220;
    const py = 380;
    const halo = this.add.image(px, py - 110, 'glow').setScale(5).setBlendMode('ADD').setTint(0x8f7bff).setAlpha(0.45);
    this.tweens.add({ targets: halo, alpha: 0.25, duration: 1400, yoyo: true, repeat: -1 });
    const ped = this.add.graphics();
    ped.fillStyle(0x2a1f55, 1).fillEllipse(px, py + 6, 190, 34);
    ped.fillStyle(0x8f7bff, 0.6).fillEllipse(px, py, 170, 24);
    this.preview = this.add.sprite(px, py + 4, '__DEFAULT').setScale(7).setOrigin(0.5, 1);
    this.preview.setInteractive();
    this.preview.on('pointerdown', () => this.playPreview('run', 1200));

    // ---- name (optional) ----
    const field = document.createElement('input');
    field.type = 'text';
    field.maxLength = 14;
    field.placeholder = t('ccName');
    field.value = save.name ?? '';
    field.autocomplete = 'off';
    field.style.cssText =
      'width:240px;height:38px;box-sizing:border-box;padding:0 12px;font:24px "VT323",monospace;' +
      'color:#fff6d0;background:#0e0a20;border:3px solid #8f7bff;border-radius:10px;outline:none;text-align:center;';
    // keys typed in the field must not move the menu highlight or press buttons
    field.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' || e.key === 'Escape') field.blur();
    });
    field.addEventListener('keyup', (e) => e.stopPropagation());
    field.addEventListener('input', () => (save.name = field.value.trim()));
    const dom = this.add.dom(px, 96, field);
    navItem(this, dom, () => field.focus(), (on) => (field.style.borderColor = on ? '#ffffff' : '#8f7bff'));

    // ---- preset portraits ----
    PRESETS.forEach((pr, i) => {
      buildCharacterSheet(this, `preset_${i}`, pr);
      const bx = 70 + i * 100;
      const by = 470;
      const b = button(this, bx, by, 84, 84, '', () => {
        this.look = { ...PRESETS[i] };
        this.refresh();
      }, 0x2a1f55);
      const s = this.add.sprite(0, 36, `preset_${i}`, 0).setScale(2.4).setOrigin(0.5, 1);
      b.add(s);
      this.refreshers.push(() => b.setSelected(this.look.preset === i));
    });

    // ---- options panel ----
    const ox = 450;
    panel(this, ox, 60, 490, 420);
    let y = 100;
    const label = (s: string) => {
      const l = txt(this, ox + 20, y, s, 18, '#c9b8ff').setOrigin(0, 0.5);
      // a long label shrinks so it never runs under the ‹ button
      if (l.width > 148) l.setScale(148 / l.width);
    };
    const row = (key: string, build: () => void) => {
      label(t(key));
      build();
      y += 46;
    };

    row('ccSkin', () => this.swatches(ox + 320, y, SKINS.map((c) => [c]), 'skin'));
    row('ccMarks', () => this.stepper(ox + 320, y, 'marks', MARKS, (v) => t(`marks${v}`)));
    row('ccBuild', () => this.stepper(ox + 320, y, 'build', BUILDS, (v) => t(`build${v}`)));
    row('ccHair', () => this.stepper(ox + 320, y, 'hairStyle', HAIR_STYLES, (v) => t(`hs${v}`)));
    row('ccHairColor', () => this.swatches(ox + 320, y, HAIR_COLORS.map((c) => [c]), 'hairColor'));
    row('ccOutfit', () => this.swatches(ox + 320, y, OUTFITS, 'outfit'));
    row('ccAccessory', () => this.stepper(ox + 320, y, 'accessory', ACCESSORIES, (v) => t(`acc${v}`)));
    row('ccAid', () => this.stepper(ox + 320, y, 'aid', AIDS, (v) => t(`aid${v}`)));

    // ---- actions ----
    button(this, ox + 120, 505, 210, 50, `🎲 ${t('ccRandom')}`, () => {
      this.look = randomLook();
      this.refresh();
      this.playPreview('jump', 300);
    }, 0x4a3a7a, 22);
    button(this, ox + 370, 505, 210, 50, t('ccStart'), () => this.start(), 0x2fb6a6, 26);

    this.refresh();
  }

  /** A row of colour swatches; when there are more than fit, ‹ › show the next page. */
  /** A row of colour swatches centred on x; ‹ › show the next page when there are more than fit. */
  private swatches(x: number, y: number, colors: number[][], field: 'skin' | 'hairColor' | 'outfit', size = 24): void {
    const per = 6;
    const pages = Math.ceil(colors.length / per);
    let page = 0;
    const slots: (() => void)[] = [];
    const turn = (d: number) => {
      page = (page + d + pages) % pages;
      slots.forEach((f) => f());
    };
    const prev = button(this, x - ARROW_DX, y, ARROW_W, ARROW_H, '‹', () => turn(-1), 0x6a4fd8, 26);
    const next = button(this, x + ARROW_DX, y, ARROW_W, ARROW_H, '›', () => turn(1), 0x6a4fd8, 26);
    // arrows stay visible on one-page rows too, so all rows line up
    prev.setEnabled(pages > 1);
    next.setEnabled(pages > 1);
    // after a preset or "random", show the page with the chosen colour
    this.refreshers.unshift(() => {
      page = Math.floor(this.look[field] / per);
    });
    const step = size + 6;
    for (let i = 0; i < per; i++) {
      const cx = x + (i - (per - 1) / 2) * step;
      const idx = () => page * per + i;
      const g = this.add.graphics();
      const z = this.add.zone(cx, y, size + 6, size + 6).setInteractive({ useHandCursor: true });
      let focused = false;
      const draw = () => {
        g.clear();
        const cs = colors[idx()];
        z.input!.enabled = !!cs;
        if (!cs) return; // last page can have empty slots
        if (focused) {
          g.lineStyle(2, 0xffffff, 1);
          g.strokeRoundedRect(cx - size / 2 - 3, y - size / 2 - 3, size + 6, size + 6, 7);
        }
        if (this.look[field] === idx()) {
          g.fillStyle(0xfff2a8, 1);
          g.fillRoundedRect(cx - size / 2 - 4, y - size / 2 - 4, size + 8, size + 8, 8);
        }
        g.fillStyle(0x140c24, 1);
        g.fillRoundedRect(cx - size / 2 - 1, y - size / 2 - 1, size + 2, size + 2, 7);
        g.fillStyle(cs[0], 1);
        g.fillRoundedRect(cx - size / 2, y - size / 2, size, size, 6);
        if (cs[1] !== undefined) {
          g.fillStyle(cs[1], 1);
          g.fillRect(cx - size / 2 + 2, y + 2, size - 4, size / 2 - 4);
        }
      };
      slots.push(draw);
      this.refreshers.push(draw);
      const pick = () => {
        if (!colors[idx()]) return;
        sfx.click();
        this.look[field] = idx();
        this.refresh();
      };
      z.on('pointerup', pick);
      navItem(
        this,
        z,
        pick,
        (on) => {
          focused = on;
          draw();
        },
        () => !!colors[idx()],
      );
    }
  }

  private stepper(x: number, y: number, field: 'hairStyle' | 'accessory' | 'aid' | 'marks' | 'build', n: number, fmt: (v: number) => string): void {
    const value = txt(this, x, y, '', 18).setOrigin(0.5);
    const step = (d: number) => {
      this.look[field] = ((this.look[field] ?? 0) + d + n) % n;
      this.refresh();
    };
    button(this, x - ARROW_DX, y, ARROW_W, ARROW_H, '‹', () => step(-1), 0x6a4fd8, 26);
    button(this, x + ARROW_DX, y, ARROW_W, ARROW_H, '›', () => step(1), 0x6a4fd8, 26);
    this.refreshers.push(() => {
      // shrink long names (e.g. "Apparecchio acustico") so they never run under the arrows
      value.setText(fmt(this.look[field] ?? 0)).setFontSize(18);
      for (let size = 17; value.width > 186 && size >= 11; size--) value.setFontSize(size);
    });
  }

  private refresh(): void {
    const key = `hero_preview_${++this.counter}`;
    buildCharacterSheet(this, key, this.look);
    const old = this.previewKey;
    this.previewKey = key;
    this.preview.play(`${key}-idle`);
    if (old) this.time.delayedCall(0, () => this.textures.remove(old));
    this.refreshers.forEach((f) => f());
  }

  private playPreview(anim: string, ms: number): void {
    this.preview.play(`${this.previewKey}-${anim}`);
    this.time.delayedCall(ms, () => this.preview.play(`${this.previewKey}-idle`));
  }

  private start(): void {
    sfx.unlock();
    save.look = { ...this.look };
    persist();
    buildCharacterSheet(this, 'hero', save.look);
    if (this.fresh) resetProgress();
    if (this.edit || save.introSeen) fadeTo(this, 'Map');
    else fadeTo(this, 'Story', { kind: 'intro' });
  }
}
