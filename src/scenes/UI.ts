import Phaser from 'phaser';
import { save, persist, difficulty, spellOrder } from '../state';
import { t, speakerName, type Line } from '../i18n';
import { pad, releaseAll, lastDevice, slotKey, touchControls, HAS_TOUCH, type PadKey, type Device } from '../input';
import { button, txt, panel, keyHint, PHONE, W, H, RES } from '../ui';
import { rumbleNow } from '../haptics';
import { SPELLS, type SpellId } from '../spells';
import { forms, WAY_OF } from '../forms';
import { showBestiary } from './bestiary';
import { heroLevel } from '../growth';
import { sfx } from '../audio';
import { FORM_COST, type LevelScene } from './Level';
import type { PotionDef } from '../levels/data';
import { INGREDIENTS, type Ingredient } from '../gfx/animals';

export interface Portrait {
  key: string;
  frame?: number;
  scale?: number;
}

/** HUD, touch controls, dialogues and overlays drawn over the Level scene at full resolution. */
/** Where the spell wheel is drawn, and its radius. */
const WHEEL = { x: W / 2, y: H / 2 + 10, r: 140 };


type Dir = 'left' | 'right' | 'up' | 'down';

export class UIScene extends Phaser.Scene {
  private level!: LevelScene;
  private hearts: Phaser.GameObjects.Image[] = [];
  private bar!: Phaser.GameObjects.Graphics;
  private barLabel!: Phaser.GameObjects.Text;
  private alliesText!: Phaser.GameObjects.Text;
  private alliesBase?: number;
  private potionText!: Phaser.GameObjects.Text;
  private booksText?: Phaser.GameObjects.Text;
  private toastText!: Phaser.GameObjects.Text;
  private bossBar!: Phaser.GameObjects.Graphics;
  private bossLabel!: Phaser.GameObjects.Text;
  private touchLayer?: Phaser.GameObjects.Container;
  private touchWasOn = false;
  private talkBtn?: Phaser.GameObjects.Container;
  private overlay?: Phaser.GameObjects.Container;
  private hudItems: Phaser.GameObjects.GameObject[] = [];
  private spellBar!: Phaser.GameObjects.Container;
  private pointsText!: Phaser.GameObjects.Text;
  private keyCaps: { at: number; c: Phaser.GameObjects.Container }[] = [];
  private spellSig = '';
  private wheel!: Phaser.GameObjects.Container;
  private wheelSig = '';
  /** Where the pointer was when the wheel opened: it aims only once it really moves. */
  private wheelFrom?: { x: number; y: number };
  private cycleBtn?: Phaser.GameObjects.Container;
  private carpetBtn?: Phaser.GameObjects.Container;
  private morphBtn?: Phaser.GameObjects.Container;
  private jumpBtn?: Phaser.GameObjects.Container;
  private downBtn?: Phaser.GameObjects.Container;
  private formWheelC!: Phaser.GameObjects.Container;
  private formSig = '';
  private formFrom?: { x: number; y: number };
  /** Which finger holds each touch button. */
  private owners = new Map<PadKey, number>();
  private flyBtns: Phaser.GameObjects.Container[] = [];
  private magicBtns: { c: Phaser.GameObjects.Container; icon: Phaser.GameObjects.Image }[] = [];
  /** The spell on each of the two magic buttons (touch). */
  private slots: SpellId[] = [];
  /** The spell bar shows a page of the spells when they are too many: the first one shown, and the choice it was set for. */
  private barOff = 0;
  private barSel?: SpellId;

  // dialogue
  private dlg!: Phaser.GameObjects.Container;
  private dlgName!: Phaser.GameObjects.Text;
  private dlgText!: Phaser.GameObjects.Text;
  private dlgPortrait!: Phaser.GameObjects.Sprite;
  private dlgLines: Line[] = [];
  private dlgIdx = 0;
  private dlgDone?: () => void;
  private dlgOnLine?: (i: number) => void;
  private dlgPortraitOf?: (speaker: string) => Portrait;
  private typing?: Phaser.Time.TimerEvent;
  private full = '';
  dialogOpen = false;

  constructor() {
    super('UI');
  }

  init(data: { level: LevelScene }): void {
    this.level = data.level;
    this.hearts = [];
    this.overlay = undefined;
    // optional HUD parts are created only by some levels: forget the ones of the previous level
    this.booksText = undefined;
    this.touchLayer = undefined;
    this.talkBtn = undefined;
    this.cycleBtn = undefined;
    this.carpetBtn = undefined;
    this.morphBtn = undefined;
    this.jumpBtn = undefined;
    this.downBtn = undefined;
    this.formSig = '';
    this.flyBtns = [];
    this.magicBtns = [];
    this.slots = [];
    this.spellSig = '';
    this.wheelSig = '';
    this.typing = undefined;
    this.dialogOpen = false;
    this.keyCaps = [];
    releaseAll();
  }

  create(): void {
    // ---- HUD ----
    const hud = panel(this, 10, 8, 250, 96, 0.55);
    this.barLabel = txt(this, 22, 54, t('energy'), 16, '#d8b4ff');
    this.bar = this.add.graphics();
    this.alliesText = txt(this, 22, 76, '', 18, '#fff2a8');
    this.potionText = txt(this, 22, 122, '🧪', 18, '#9fffb0').setOrigin(0, 0.5).setVisible(false);
    this.pointsText = txt(this, 250, 28, '', 18, '#fff2a8').setOrigin(1, 0.5);
    if (this.level.bookTotal > 0) this.booksText = txt(this, 160, 76, '', 18, '#9ff3ff');
    this.toastText = txt(this, W / 2, 128, '', 22, '#fff6d0', { align: 'center', wordWrap: { width: W - 260 } }).setOrigin(0.5).setAlpha(0);
    this.bossBar = this.add.graphics();
    this.bossLabel = txt(this, W / 2, 24, '', 16, '#ffb35a').setOrigin(0.5).setVisible(false);

    // level title banner
    const banner = txt(this, W / 2, 200, t(this.level.def.title), 44, '#fff6d0').setOrigin(0.5);
    const sub = txt(
      this,
      W / 2,
      246,
      this.level.def.doors ? '' : `${t('level')} ${this.level.def.id + 1}`, // a place of the one world has a name, not a number
      22,
      '#c9b8ff',
    ).setOrigin(0.5);
    this.tweens.add({ targets: [banner, sub], alpha: 0, delay: 1800, duration: 800, onComplete: () => [banner, sub].forEach((o) => o.destroy()) });

    // pause
    const pauseBtn = button(this, W - 40, 32, 52, 44, '⏸', () => this.openPause(), 0x4a3a7a, 20);
    pauseBtn.setData('noNav', true); // Esc / P / Start open the pause
    // controls can be looked up at any time: "?" button, H key, gamepad Select
    const helpBtn = button(this, W - 100, 32, 52, 44, '?', () => this.toggleHelp(), 0x4a3a7a, 22);
    helpBtn.setData('noNav', true);
    this.input.keyboard?.on('keydown-H', () => this.toggleHelp());
    this.spellBar = this.add.container(0, 0);
    this.hudItems = [hud, ...this.hearts, this.barLabel, this.bar, this.alliesText, this.pointsText, pauseBtn, helpBtn, this.spellBar];
    if (this.booksText) this.hudItems.push(this.booksText);
    this.input.keyboard?.on('keydown-ESC', () => this.togglePause());
    this.input.keyboard?.on('keydown-P', () => this.togglePause());

    // ---- wheel of shapes: the finger (or the mouse) slides from where it pressed towards a shape ----
    this.formWheelC = this.add.container(0, 0).setDepth(40).setVisible(false);
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.level.formWheel?.open) return (this.formFrom = undefined);
      // only the finger on the button aims: the other thumb may be resting on the arrows
      const own = this.owners.get('morph');
      if (own !== undefined && own !== p.id) return;
      this.formFrom ??= { x: p.x / RES, y: p.y / RES };
      const dx = p.x / RES - this.formFrom.x;
      const dy = p.y / RES - this.formFrom.y;
      if (Math.hypot(dx, dy) > 18) this.level.aimFormWheel(Math.atan2(dy, dx));
    });
    // ---- spell wheel ----
    this.wheel = this.add.container(0, 0).setDepth(40).setVisible(false);
    // the mouse or a finger points at a slice; a click or tap on it chooses it
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.level.wheel) return (this.wheelFrom = undefined);
      this.wheelFrom ??= { x: (p.x / RES), y: (p.y / RES) };
      if (Math.hypot((p.x / RES) - this.wheelFrom.x, (p.y / RES) - this.wheelFrom.y) < 12) return;
      const dx = (p.x / RES) - WHEEL.x;
      const dy = (p.y / RES) - WHEEL.y;
      if (Math.hypot(dx, dy) > 44) this.level.aimWheel(Math.atan2(dy, dx));
    });
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      const L = this.level;
      if (!L.wheel || p.wasTouch && !L.wheel.sticky) return;
      const dx = (p.x / RES) - WHEEL.x;
      const dy = (p.y / RES) - WHEEL.y;
      const d = Math.hypot(dx, dy);
      if (d > 44 && d < WHEEL.r + 50) {
        L.aimWheel(Math.atan2(dy, dx));
        L.closeWheel(true);
      } else if (d > WHEEL.r + 50 && L.wheel.sticky) L.closeWheel(false);
    });

    // ---- touch controls ----
    // made on every touch screen: touchControls() decides when they are shown
    if (HAS_TOUCH) this.makeTouch();

    // ---- dialogue box ----
    this.dlg = this.add.container(0, 0).setVisible(false).setDepth(50);
    // at the top of the screen: the action happens near the ground
    this.dlg.add(panel(this, 30, 14, W - 60, 152, 0.92));
    const frame = this.add.graphics();
    frame.fillStyle(0x2a1f55, 1).fillRoundedRect(46, 30, 116, 120, 10);
    this.dlg.add(frame);
    this.dlgPortrait = this.add.sprite(104, 138, 'lumi').setOrigin(0.5, 1);
    this.dlgName = txt(this, 180, 26, '', 22, '#fff2a8');
    this.dlgText = txt(this, 180, 58, '', 21, '#ffffff', { wordWrap: { width: W - 260 }, lineSpacing: 4 });
    const arrow = txt(this, W - 62, 140, '▸', 26, '#fff2a8').setOrigin(0.5);
    this.tweens.add({ targets: arrow, x: W - 56, duration: 400, yoyo: true, repeat: -1 });
    this.dlg.add([this.dlgPortrait, this.dlgName, this.dlgText, arrow]);
    const adv = () => this.dialogOpen && this.advance();
    this.input.on('pointerdown', (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (this.dialogOpen && over.length === 0) this.advance();
    });
    ['SPACE', 'ENTER', 'Z', 'X', 'K', 'J', 'E'].forEach((k) => this.input.keyboard?.on(`keydown-${k}`, adv));
  }

  // ---------------- touch ----------------
  private makeTouch(): void {
    this.input.addPointer(3);
    const layer = this.add.container(0, 0).setDepth(20);
    this.touchLayer = layer;
    const owners = this.owners;
    const mk = (x: number, y: number, r: number, icon: string, key: PadKey) => {
      const c = this.add.container(x, y);
      // a pixel button (see makeTouchButtons): a little see-through so the scene still shows, solid when pressed
      const img = this.add.sprite(0, 2, `tb_${icon}`, 0).setScale(r / 14).setAlpha(0.8);
      const draw = (down: boolean) => img.setFrame(down ? 1 : 0).setAlpha(down ? 1 : 0.8);
      c.add(img);
      const z = this.add.zone(0, 0, r * 2.4, r * 2.4).setInteractive();
      c.add(z);
      const release = () => {
        pad[key] = false;
        owners.delete(key);
        draw(false);
      };
      z.on('pointerdown', (p: Phaser.Input.Pointer) => {
        pad[key] = true;
        owners.set(key, p.id);
        draw(true);
        sfx.unlock();
      });
      // the wheel button keeps its finger while it slides over the wheel to aim
      if (key !== 'cycle' && key !== 'morph') z.on('pointerout', release);
      this.input.on('pointerup', (p: Phaser.Input.Pointer) => owners.get(key) === p.id && release());
      layer.add(c);
      return c;
    };
    mk(86, 458, 50, 'left', 'left');
    mk(206, 458, 50, 'right', 'right');
    this.jumpBtn = mk(868, 446, 58, 'jump', 'jump');
    // on the flying carpet the jump button gives way to up and down
    // digging, diving and climbing down need a way to say "down"
    this.downBtn = mk(298, 428, 28, 'down', 'down').setVisible(false);
    this.flyBtns = [mk(888, 376, 46, 'up', 'jump').setVisible(false), mk(888, 482, 46, 'down', 'down').setVisible(false)];
    // Two magic buttons, each with its own spell shown on it. A tap casts (a hold charges); a drag from the
    // button aims. The press waits a moment before it counts, to tell a drag from a hold.
    const mkMagic = (i: number, x: number, y: number, r: number) => {
      const c = this.add.container(x, y);
      const face = this.add.sprite(0, 2, `tb_magic${i}`, 0).setScale(r / 14).setAlpha(0.8);
      const icon = this.add.image(0, 0, 'spellIcons', 0).setScale(r / 15);
      const z = this.add.zone(0, 0, r * 2.4, r * 2.4).setInteractive();
      c.add([face, icon, z]);
      type Press = { id: number; x: number; y: number; mode: 'wait' | 'held' | 'aim' };
      let st: Press | undefined;
      const show = (down: boolean) => {
        face.setFrame(down ? 1 : 0).setAlpha(down ? 1 : 0.8);
        icon.setY(down ? (3 * r) / 14 : 0);
      };
      const cast = () => {
        this.level.chooseSpell(this.slots[i]);
        pad.fire = true;
      };
      z.on('pointerdown', (p: Phaser.Input.Pointer) => {
        const mine: Press = { id: p.id, x: (p.x / RES), y: (p.y / RES), mode: 'wait' };
        st = mine;
        show(true);
        sfx.unlock();
        this.level.setAim();
        this.time.delayedCall(150, () => {
          if (st !== mine || mine.mode !== 'wait') return;
          mine.mode = 'held';
          cast();
        });
      });
      this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
        if (!st || st.id !== p.id) return;
        const dx = (p.x / RES) - st.x;
        const dy = (p.y / RES) - st.y;
        // a drag away from where the finger landed aims: the spell goes that way when the finger lifts
        if (Math.hypot(dx, dy) < 20) return;
        if (st.mode === 'wait') {
          st.mode = 'aim';
          this.level.chooseSpell(this.slots[i]);
        }
        this.level.setAim(Math.atan2(dy, dx));
      });
      this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
        if (!st || st.id !== p.id) return;
        if (st.mode === 'held') pad.fire = false;
        else {
          // a quick tap casts straight ahead; a drag casts where it points
          cast();
          this.time.delayedCall(60, () => (pad.fire = false));
        }
        // the aim lasts until the release has been read, so a Great Spark charged while aiming goes that way too
        this.time.delayedCall(140, () => !st && this.level.setAim());
        st = undefined;
        show(false);
      });
      layer.add(c);
      this.magicBtns.push({ c, icon });
    };
    mkMagic(0, 744, 478, 48);
    mkMagic(1, 780, 366, 40);
    this.talkBtn = mk(706, 304, 40, 'talk', 'talk').setVisible(false);
    this.cycleBtn = mk(662, 490, 32, 'cycle', 'cycle');
    this.carpetBtn = mk(690, 392, 36, 'carpet', 'carpet');
    this.morphBtn = mk(620, 420, 30, 'morph', 'morph').setVisible(false);
  }

  /** Spells a magic button can hold: the carpet has its own button. */
  private castable(): SpellId[] {
    return this.level.usableSpells().filter((id) => id !== 'carpet');
  }

  /**
   * Keeps the two magic buttons on spells that can be cast. A spell chosen on purpose (bar, wheel) goes on the
   * first; if it was on the second, the two change places (with two spells only, that is the one way to swap them).
   */
  private syncSlots(): void {
    if (!this.magicBtns.length) return;
    const L = this.level;
    const list = this.castable();
    const s = this.slots;
    const pick = L.picked;
    L.picked = undefined;
    if (pick && pick === s[1] && list.includes(s[0])) s.reverse();
    else if (pick && list.includes(pick)) s[0] = pick;
    if (list.includes(L.selected) && L.selected !== s[0] && L.selected !== s[1]) s[0] = L.selected;
    if (!list.includes(s[0])) s[0] = list.find((id) => id !== s[1]) ?? list[0];
    if (!list.includes(s[1]) || s[1] === s[0]) s[1] = list.find((id) => id !== s[0]) ?? s[0];
    this.magicBtns.forEach((b, i) => {
      b.icon.setFrame(SPELLS[s[i]].icon);
      if (i === 1) b.c.setVisible(list.length > 1);
    });
  }

  // ---------------- spell bar ----------------
  /** Rebuilds the bar of learned spells when what is known or selected changes. */
  private refreshSpellBar(): void {
    const L = this.level;
    const list = L.usableSpells();
    const pw = L.power();
    // too many to fit: a page of them, with an arrow at each end; the page follows the chosen spell
    const touch = touchControls();
    const paged = list.length > (touch ? 7 : 14);
    const vis = paged ? (touch ? 6 : 13) : list.length;
    if (!paged) this.barOff = 0;
    else if (L.selected !== this.barSel) {
      const si = list.indexOf(L.selected);
      if (si >= 0 && si < this.barOff) this.barOff = si;
      if (si >= this.barOff + vis) this.barOff = si - vis + 1;
    }
    this.barSel = L.selected;
    this.barOff = Math.max(0, Math.min(this.barOff, list.length - vis));
    const off = this.barOff;
    const sig = `${list.join(',')}|${L.selected}|${L.padSpell(1)}|${L.padSpell(2)}|${lastDevice}|${pw}|${off}|${touch}`;
    if (sig === this.spellSig) return;
    this.spellSig = sig;
    const c = this.spellBar;
    c.removeAll(true);
    // at the bottom, so it never covers the messages under the HUD; on touch, between the arrows and the buttons
    c.setPosition(touch ? 276 : 0, H - 82 - 108); // clear of the right arrow and its touch area
    const name = txt(this, 22, 158, t(`sp_${L.selected}_name`), 16, '#fff2a8').setOrigin(0, 0.5);
    const hint = keyHint(this, 30 + name.width, 158, this.howParts(L.selected, lastDevice, true), lastDevice, 13);
    // the people with you make the magic stronger
    const power = pw > 1 ? txt(this, 0, 158, `✦ ${t('power')} ×${pw.toFixed(1)}`, 15, '#ffe27a').setOrigin(0, 0.5) : undefined;
    // on touch the slots are wide enough for a finger: a tap chooses the spell at once
    const slot = touch ? Math.min(46, 316 / vis) : 38;
    const slotsW = vis * slot + (paged ? 40 : 0);
    // on touch the bar must end before the wheel button: the reminder is shown only if there is room for it
    const tap = touch && list.length > 1 && !power ? txt(this, 0, 158, t('tapSpell'), 13, '#c9b8ff').setOrigin(1, 0.5) : undefined;
    const need = name.width + hint.width + 36;
    const room = touch ? 336 : Infinity;
    const showTap = !!tap && need + tap.width + 10 <= room;
    if (tap && !showTap) tap.destroy();
    const w = Math.min(room, Math.max(250, slotsW + 20, need + (power ? power.width + 14 : showTap ? tap!.width + 10 : 0)));
    c.add(panel(this, 10, 108, w, 72, 0.55));
    if (power) c.add(power.setX(w - power.width));
    if (paged) {
      // the arrows turn the page (a tap, a click); they are dim where there is nothing more that way
      ([[-1, 23], [1, 43 + vis * slot]] as [number, number][]).forEach(([d, x]) => {
        const more = d < 0 ? off > 0 : off + vis < list.length;
        c.add(txt(this, x, 129, d < 0 ? '‹' : '›', 26, '#fff2a8').setOrigin(0.5).setAlpha(more ? 1 : 0.25));
        if (!more) return;
        const z = this.add.zone(x, 138, 24, 60).setInteractive();
        z.on('pointerdown', () => {
          this.barOff += d * vis;
          this.spellSig = '';
          sfx.click();
        });
        c.add(z);
      });
    }
    list.forEach((id, i) => {
      if (i < off || i >= off + vis) return;
      const x = 13 + (paged ? 20 : 0) + slot / 2 + (i - off) * slot;
      const bw = slot - 4;
      const on = id === L.selected;
      const g = this.add.graphics();
      if (on) g.fillStyle(SPELLS[id].color, 0.35).fillRoundedRect(x - bw / 2, 115, bw, 30, 7);
      g.lineStyle(2, on ? 0xfff2a8 : 0x6a5a9a, 1).strokeRoundedRect(x - bw / 2, 115, bw, 30, 7);
      c.add(g);
      c.add(this.add.image(x, 130, 'spellIcons', SPELLS[id].icon).setScale(on ? 2 : 1.6).setAlpha(on ? 1 : 0.7));
      if (touch) {
        const z = this.add.zone(x, 144, slot, 72).setInteractive();
        z.on('pointerdown', () => {
          L.pickSpell(id);
          sfx.click();
        });
        c.add(z);
      }
      const key = this.keyFor(id, i);
      if (key) c.add(txt(this, x - (key.length > 1 ? 10 : 16), 116, key, key.length > 1 ? 12 : 18, '#fff2a8').setOrigin(0.5));
    });
    c.add([name, hint]);
    // with more than one spell, a tap on an icon is the quick way to change
    if (showTap) c.add(tap!.setX(w));
  }

  /** Draws the wheel of shapes while the shape button is held: yourself on top, one slice per shape. */
  private refreshFormWheel(): void {
    const L = this.level;
    const w = L.formWheel?.open ? L.formWheel : undefined;
    const list = L.formChoices();
    const sig = w ? `${list.join(',')}|${w.sel}` : '';
    if (sig === this.formSig) return;
    this.formSig = sig;
    const c = this.formWheelC;
    c.removeAll(true);
    c.setVisible(!!w);
    if (!w) return;
    const { x, y, r } = WHEEL;
    const bg = this.add.graphics();
    bg.fillStyle(0x0b0a1a, 0.55).fillCircle(x, y, r + 46);
    bg.lineStyle(2, 0x7fe0a0, 0.6).strokeCircle(x, y, r + 46);
    c.add(bg);
    list.forEach((k, i) => {
      const a = -Math.PI / 2 + (i / list.length) * Math.PI * 2;
      const sx = x + Math.cos(a) * r;
      const sy = y + Math.sin(a) * r;
      const on = i === w.sel;
      const g = this.add.graphics();
      g.fillStyle(on ? 0x3a9a6a : 0x1f3a35, on ? 0.7 : 0.9).fillCircle(sx, sy, on ? 36 : 28);
      g.lineStyle(on ? 3 : 2, on ? 0xfff2a8 : 0x5a8a7a, 1).strokeCircle(sx, sy, on ? 36 : 28);
      c.add(g);
      const pic = k ? this.add.sprite(sx, sy, k, 0) : this.add.sprite(sx, sy, L.heroTexture, 0);
      c.add(pic.setScale(on ? 2.4 : 1.8).setAlpha(on ? 1 : 0.8));
    });
    const k = list[w.sel];
    const name = txt(this, x, y - 30, k ? speakerName(`form_${k}`) : t('formSelf'), 30, '#fff6d0').setOrigin(0.5);
    const how = txt(this, x, y + 6, k ? t(`way_${WAY_OF[k]}`) : '', 15, '#9fffb0', { align: 'center', wordWrap: { width: 190 } }).setOrigin(0.5, 0);
    const cost = txt(this, x, y - 4, k && k !== L.form ? `✦ ${FORM_COST}` : t('free'), 17, '#d8b4ff').setOrigin(0.5);
    c.add([name, cost, how]);
  }

  /** Draws the spell wheel when it is open: one slice per spell, the aimed one big, its name in the middle. */
  private refreshWheel(): void {
    const L = this.level;
    const w = L.wheel;
    const list = L.usableSpells();
    const sig = w ? `${list.join(',')}|${w.sel}|${w.sticky}|${lastDevice}` : '';
    if (sig === this.wheelSig) return;
    this.wheelSig = sig;
    const c = this.wheel;
    c.removeAll(true);
    c.setVisible(!!w);
    if (!w) {
      this.wheelFrom = undefined;
      return;
    }
    if (!this.wheelFrom) {
      const p = this.input.activePointer;
      this.wheelFrom = { x: (p.x / RES), y: (p.y / RES) };
    }
    const { x, y, r } = WHEEL;
    const bg = this.add.graphics();
    bg.fillStyle(0x0b0a1a, 0.55).fillCircle(x, y, r + 46);
    bg.lineStyle(2, 0xb48cff, 0.6).strokeCircle(x, y, r + 46);
    bg.lineStyle(1, 0xfff2a8, 0.25).strokeCircle(x, y, r);
    c.add(bg);
    const n = list.length;
    list.forEach((id, i) => {
      const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const sx = x + Math.cos(a) * r;
      const sy = y + Math.sin(a) * r;
      const on = i === w.sel;
      const g = this.add.graphics();
      g.fillStyle(on ? SPELLS[id].color : 0x2a1f55, on ? 0.55 : 0.9).fillCircle(sx, sy, on ? 34 : 27);
      g.lineStyle(on ? 3 : 2, on ? 0xfff2a8 : 0x6a5a9a, 1).strokeCircle(sx, sy, on ? 34 : 27);
      c.add(g);
      if (on) {
        const glow = this.add.image(sx, sy, 'glow').setScale(1.8).setBlendMode('ADD').setTint(SPELLS[id].color).setAlpha(0.7);
        this.tweens.add({ targets: glow, alpha: 0.35, duration: 500, yoyo: true, repeat: -1 });
        c.add(glow);
      }
      c.add(this.add.image(sx, sy, 'spellIcons', SPELLS[id].icon).setScale(on ? 3.4 : 2.6).setAlpha(on ? 1 : 0.75));
      const key = this.keyFor(id, i);
      if (key) c.add(txt(this, sx - 26, sy - 26, key, key.length > 1 ? 12 : 16, '#fff2a8').setOrigin(0.5));
    });
    // in the middle: the name, what it costs, how to confirm
    const id = list[w.sel];
    const name = txt(this, x, y - 30, t(`sp_${id}_name`), 30, '#fff6d0').setOrigin(0.5);
    name.setPadding(16, 16, 16, 16);
    name.setShadow(0, 0, '#' + SPELLS[id].color.toString(16).padStart(6, '0'), 10, true, true);
    const cost = SPELLS[id].cost;
    const costText = txt(this, x, y + 4, cost ? `✦ ${cost}${id === 'carpet' ? t('perSecond') : ''}` : t('free'), 17, '#d8b4ff').setOrigin(0.5);
    // on the controller X, Y or B puts the spell on that button
    const parts = lastDevice === 'gamepad' ? [t('wheelPad'), '#X', '#Y', '#B'] : w.sticky ? [t('wheelConfirm'), '{fire}'] : [t('wheelRelease'), '{cycle}'];
    const hint = keyHint(this, 0, y + 36, parts, lastDevice, 14);
    hint.setX(x - hint.width / 2);
    c.add([name, costText, hint]);
  }

  /** The key or button that casts a spell (`i`: its place in the bar). On the controller, X, Y and B come first. */
  private keyFor(id: SpellId, i: number, device: Device = lastDevice): string {
    return (device === 'gamepad' && this.level.padButtonOf(id)) || slotKey(i, device);
  }

  /**
   * How a spell is cast on a device, as key-hint parts: choose it (number key or the cycle button), then cast.
   * In the spell bar the spell is already chosen, so only the cast key is shown.
   */
  private howParts(id: SpellId, device: Device, chosen = false): string[] {
    const how = SPELLS[id].how;
    const slot = this.level.usableSpells().indexOf(id);
    // keyboard, gamepad: the first spells have their own key, which casts them straight away
    const key = slot >= 0 ? this.keyFor(id, slot, device) : '';
    if (key && !chosen) return [`#${key}`];
    // touch: a tap on its icon chooses it (said once, in its own row), so only the cast is shown
    if (chosen || device === 'touch' || (id === 'carpet' && device !== 'gamepad') || id === 'swarm' || id === 'voice') return how;
    // gamepad: hold the wheel button to choose it, then cast
    return ['hold', '{cycle}', '→', ...how];
  }

  // ---------------- new spell card ----------------
  spellCard(id: SpellId, done: () => void): void {
    releaseAll();
    const c = this.add.container(0, 0).setDepth(85).setAlpha(0);
    c.setData('card', true);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.7).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 290, 40, 580, 460));
    const sp = SPELLS[id];
    c.add(txt(this, W / 2, 76, t(id === 'voice' ? 'newAbility' : 'newSpell'), 24, '#c9b8ff').setOrigin(0.5));
    const glow = this.add.image(W / 2, 140, 'glow').setScale(2.4).setBlendMode('ADD').setTint(sp.color);
    this.tweens.add({ targets: glow, alpha: 0.4, scale: 2.8, duration: 700, yoyo: true, repeat: -1 });
    const icon = this.add.image(W / 2, 140, 'spellIcons', sp.icon).setScale(0.5);
    this.tweens.add({ targets: icon, scale: 5, duration: 600, ease: 'Back.out' });
    const name = txt(this, W / 2, 204, t(`sp_${id}_name`), 40, '#fff6d0').setOrigin(0.5);
    name.setPadding(20, 20, 20, 20);
    name.setShadow(0, 0, '#' + sp.color.toString(16).padStart(6, '0'), 14, true, true);
    c.add([glow, icon, name]);
    const desc = txt(this, W / 2, 252, t(`sp_${id}_desc`), 19, '#ffffff', { wordWrap: { width: 500 }, align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0);
    c.add(desc);
    // a long description pushes the controls down instead of running into them
    const howY = Math.max(350, desc.y + desc.height + 10);
    c.add(txt(this, W / 2 - 250, howY, t('howToCast'), 18, '#9ff3ff'));
    // one row per device, the one in use first
    const devices: Device[] = [lastDevice, ...(['keyboard', 'gamepad', 'touch'] as Device[]).filter((d) => d !== lastDevice)];
    const shown = devices.filter((d) => d !== 'touch' || lastDevice === 'touch').slice(0, 2);
    shown.forEach((d, i) => {
      const y = howY + 42 + i * 34;
      c.add(txt(this, W / 2 - 250, y, t(d === 'keyboard' ? 'colKeyboard' : d === 'gamepad' ? 'colGamepad' : 'colTouch'), 16, '#c9b8ff').setOrigin(0, 0.5));
      c.add(keyHint(this, W / 2 - 130, y, this.howParts(id, d), d, 16));
    });
    const close = () => {
      if (!c.active) return;
      this.overlay = undefined;
      this.tweens.add({ targets: c, alpha: 0, duration: 200, onComplete: () => c.destroy() });
      this.spellSig = '';
      done();
    };
    c.add(button(this, W / 2 + 170, 460, 200, 46, t('gotIt'), close, 0x2fb6a6, 22));
    this.overlay = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 300 });
    sfx.gate();
  }

  /**
   * A lesson: the animal sings a call (stones of light that ring one note each), then you sing it back with the
   * arrow keys or the d-pad (on touch, four big arrows). Every right note flies into the magic circle around the
   * spell, which lights up a little more; a wrong note costs nothing: the call is sung again.
   * Longer calls (the later levels) are also sung a little faster.
   */
  lesson(song: Dir[], spell: SpellId, singing: (on: boolean) => void, done: () => void): void {
    releaseAll();
    const color = SPELLS[spell].color;
    const touch = this.sys.game.device.input.touch || location.search.includes('touch');
    const c = this.add.container(0, 0).setDepth(85).setAlpha(0);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.78).setOrigin(0).setInteractive());
    c.add(txt(this, W / 2, 38, t('lessonTitle'), 28, '#fff6d0').setOrigin(0.5));
    const say = txt(this, W / 2, 74, '', 19, '#c9b8ff', { align: 'center', wordWrap: { width: 700 } }).setOrigin(0.5);
    c.add(say);
    // the magic circle: it turns slowly and brightens with every right note
    const cy = 178;
    const halo = this.add.image(W / 2, cy, 'glow').setScale(3).setBlendMode('ADD').setTint(color).setAlpha(0.15);
    const ring = this.add.image(W / 2, cy, 'rune').setScale(2.2).setBlendMode('ADD').setTint(color).setAlpha(0.25);
    const ring2 = this.add.image(W / 2, cy, 'rune').setScale(1.5).setBlendMode('ADD').setTint(0xfff2c8).setAlpha(0.12);
    const icon = this.add.image(W / 2, cy, 'spellIcons', SPELLS[spell].icon).setScale(3.4).setAlpha(0.45);
    this.tweens.add({ targets: ring, angle: 360, duration: 12000, repeat: -1 });
    this.tweens.add({ targets: ring2, angle: -360, duration: 9000, repeat: -1 });
    this.tweens.add({ targets: halo, scale: 3.4, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    c.add([halo, ring, ring2, icon]);
    const sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 40, max: 160 },
      lifespan: { min: 400, max: 900 },
      scale: { start: 1.6, end: 0 },
      tint: [color, 0xfff2c8, 0xffffff],
      blendMode: 'ADD',
      emitting: false,
    });
    const motes = this.add.particles(0, 0, 'spark', {
      x: { min: W / 2 - 330, max: W / 2 + 330 },
      y: { min: 120, max: 380 },
      speedY: { min: -18, max: -6 },
      lifespan: 2600,
      alpha: { start: 0, end: 0.7, ease: 'Sine.inOut' },
      scale: { start: 0.9, end: 0 },
      tint: color,
      blendMode: 'ADD',
      frequency: 120,
    });
    c.add([motes, sparks]);
    const NOTE: Record<Dir, number> = { up: 79, right: 76, down: 72, left: 74 };
    const ARROW: Record<Dir, string> = { up: '▲', right: '▶', down: '▼', left: '◀' };
    const step = Math.max(340, 560 - song.length * 28);
    const gap = Math.min(80, 640 / song.length);
    const sy = 318;
    const x0 = W / 2 - ((song.length - 1) * gap) / 2;
    const cells = song.map((d, i) => {
      const x = x0 + i * gap;
      const g = this.add.graphics();
      const glow = this.add.image(x, sy, 'glow').setScale(1.3).setBlendMode('ADD').setTint(color).setAlpha(0);
      const tx = txt(this, x, sy, ARROW[d], 28, '#5a4f80').setOrigin(0.5);
      c.add([glow, g, tx]);
      const paint = (state: 'off' | 'on' | 'ok' | 'hint') => {
        g.clear();
        const fill = state === 'off' ? 0x1c1636 : state === 'on' ? color : state === 'ok' ? 0x2fb6a6 : 0x2a2050;
        g.fillStyle(fill, 1).fillRoundedRect(x - 28, sy - 28, 56, 56, 14);
        g.lineStyle(2, state === 'off' ? 0x3a2f66 : 0xfff2c8, state === 'off' ? 1 : 0.8).strokeRoundedRect(x - 28, sy - 28, 56, 56, 14);
        // while you sing a long call (the later levels), the stones stay dark: you sing it from memory
        tx.setText(state === 'hint' && song.length >= 6 ? '·' : ARROW[d]).setColor(state === 'off' || state === 'hint' ? '#5a4f80' : '#ffffff');
        if (state === 'on' || state === 'ok') {
          glow.setAlpha(0.9).setScale(1.3);
          this.tweens.add({ targets: glow, alpha: 0, scale: 2.2, duration: 500 });
          sparks.explode(state === 'ok' ? 14 : 8, x, sy);
        }
      };
      paint('off');
      return { paint, x };
    });
    const brighten = (k: number) => {
      const f = k / song.length;
      ring.setAlpha(0.25 + f * 0.7);
      ring2.setAlpha(0.12 + f * 0.6);
      icon.setAlpha(0.45 + f * 0.55);
    };
    let at = 0;
    let listening = false;
    const sing = () => {
      if (!c.active) return;
      listening = false;
      at = 0;
      brighten(0);
      say.setText(t('lessonListen'));
      singing(true);
      cells.forEach((cl) => cl.paint('off'));
      song.forEach((d, i) => {
        this.time.delayedCall(500 + i * step, () => {
          if (!c.active) return;
          cells[i].paint('on');
          sfx.note(NOTE[d]);
        });
        this.time.delayedCall(500 + i * step + step * 0.6, () => c.active && cells[i].paint('off'));
      });
      this.time.delayedCall(500 + song.length * step + 200, () => {
        if (!c.active) return;
        singing(false);
        say.setText(t(touch ? 'lessonYouTouch' : 'lessonYou'));
        cells.forEach((cl) => cl.paint('hint'));
        listening = true;
      });
    };
    const press = (d: Dir) => {
      if (!listening || !c.active) return;
      if (d !== song[at]) {
        listening = false;
        sfx.blocked();
        this.cameras.main.shake(160, 0.004);
        rumbleNow(0.25, 60);
        // the circle goes dim and the notes scatter like ash
        brighten(0);
        for (const cl of cells) this.add.particles(0, 0, 'spark', { x: cl.x, y: sy, speed: 40, lifespan: 500, scale: { start: 1, end: 0 }, tint: 0x6a6a80, emitting: false }).setDepth(86).explode(5);
        say.setText(t('lessonAgain'));
        this.time.delayedCall(1100, sing);
        return;
      }
      sfx.note(NOTE[d]);
      const cl = cells[at++];
      cl.paint('ok');
      // the note flies into the circle
      const fly = txt(this, cl.x, sy - 20, '♪', 26, '#fff2c8').setOrigin(0.5).setDepth(87);
      this.tweens.add({ targets: fly, x: W / 2 + (Math.random() - 0.5) * 40, y: cy, alpha: 0.2, scale: 0.6, duration: 380, ease: 'Sine.in', onComplete: () => {
        fly.destroy();
        if (!c.active) return;
        sparks.explode(10, W / 2, cy);
      } });
      brighten(at);
      if (at < song.length) return;
      listening = false;
      say.setText(t('lessonDone'));
      sfx.ally();
      // the spell is born: the circle flares and a shower of light falls from it
      this.tweens.add({ targets: [ring, ring2], scale: '*=1.6', alpha: 0, duration: 900, ease: 'Cubic.out' });
      this.tweens.add({ targets: icon, scale: 5, duration: 500, ease: 'Back.out' });
      this.time.delayedCall(150, () => c.active && sparks.explode(60, W / 2, cy));
      this.cameras.main.flash(300, 255, 245, 210);
      this.time.delayedCall(1300, close);
    };
    if (touch) {
      // four big arrows in a row along the bottom, easy to reach with the thumbs
      (['left', 'up', 'down', 'right'] as Dir[]).forEach((d, i) => {
        const b = button(this, W / 2 + (i - 1.5) * 150, 460, 128, 92, ARROW[d], () => press(d), 0x4a3a7a, 40);
        b.setData('noNav', true);
        c.add(b);
      });
    } else {
      const hint = keyHint(this, 0, 452, [t('lessonKeys'), '{left}', '{up}', '{down}', '{right}'], lastDevice === 'touch' ? 'keyboard' : lastDevice, 17);
      hint.setX(W / 2 - hint.width / 2);
      c.add(hint);
    }
    const keys: [string, Dir][] = [['LEFT', 'left'], ['A', 'left'], ['RIGHT', 'right'], ['D', 'right'], ['UP', 'up'], ['W', 'up'], ['DOWN', 'down'], ['S', 'down']];
    const handlers = keys.map(([k, d]) => [`keydown-${k}`, () => press(d)] as const);
    handlers.forEach(([ev, fn]) => this.input.keyboard?.on(ev, fn));
    const close = () => {
      handlers.forEach(([ev, fn]) => this.input.keyboard?.off(ev, fn));
      this.overlay = undefined;
      this.tweens.add({ targets: c, alpha: 0, duration: 250, onComplete: () => c.destroy() });
      done();
    };
    this.overlay = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 300 });
    sing();
  }

  /**
   * The stone basin: the recipe is a riddle to read carefully; the ingredients carried are buttons, put in one by
   * one. A wrong potion only makes a grey puff, and the ingredients are not lost.
   */
  brew(pd: PotionDef, have: [Ingredient, number][], check: (picked: Ingredient[]) => boolean, done: () => void): void {
    releaseAll();
    const c = this.add.container(0, 0).setDepth(85).setAlpha(0);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.6).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 390, 40, 780, 460));
    c.add(txt(this, W / 2, 72, `🧪 ${t(pd.name)}`, 26, '#fff6d0').setOrigin(0.5));
    c.add(txt(this, W / 2, 102, t(pd.riddle), 19, '#ffffff', { align: 'center', wordWrap: { width: 700 }, lineSpacing: 4 }).setOrigin(0.5, 0));
    const say = txt(this, W / 2, 304, '', 19, '#c9b8ff', { align: 'center', wordWrap: { width: 580 } }).setOrigin(0.5);
    c.add(say);
    // the slots, one per ingredient of the recipe
    const n = pd.recipe.length;
    const slots = this.add.container(0, 0);
    c.add(slots);
    const picked: Ingredient[] = [];
    const left = new Map(have);
    const drawSlots = () => {
      slots.removeAll(true);
      for (let i = 0; i < n; i++) {
        const x = W / 2 + (i - (n - 1) / 2) * 70;
        slots.add(this.add.graphics().fillStyle(0x1c1636, 1).fillRoundedRect(x - 26, 226, 52, 52, 10));
        if (picked[i]) slots.add(this.add.image(x, 252, 'ingredients', INGREDIENTS.indexOf(picked[i])).setScale(3.6));
        else slots.add(txt(this, x, 252, String(i + 1), 20, '#5a4f80').setOrigin(0.5));
      }
    };
    drawSlots();
    const counts: Phaser.GameObjects.Text[] = [];
    const refresh = () => counts.forEach((ct, i) => ct.setText(`×${left.get(have[i][0])}`));
    say.setText(have.length ? t('brewHint') : t('brewEmpty'));
    const close = () => {
      if (!c.active) return;
      this.overlay = undefined;
      this.tweens.add({ targets: c, alpha: 0, duration: 200, onComplete: () => c.destroy() });
      done();
    };
    have.forEach(([ing], i) => {
      const x = W / 2 + (i - (have.length - 1) / 2) * 150;
      const b = button(this, x, 376, 140, 64, '', () => {
        if (picked.length >= n || !left.get(ing)) return;
        left.set(ing, left.get(ing)! - 1);
        picked.push(ing);
        sfx.click();
        drawSlots();
        refresh();
        if (picked.length < n) return;
        if (check(picked)) {
          say.setText(t('brewOk')).setColor('#9fffb0');
          this.time.delayedCall(1100, close);
          return;
        }
        say.setText(t('brewFail')).setColor('#ffb070');
        // a grey puff, then everything back on the table
        const puff = this.add.image(W / 2, 252, 'glow').setTint(0x8a869c).setScale(1.5).setAlpha(0.8);
        c.add(puff);
        this.tweens.add({ targets: puff, scale: 3, alpha: 0, y: 200, duration: 900, onComplete: () => puff.destroy() });
        this.time.delayedCall(900, () => {
          picked.length = 0;
          have.forEach(([k, v]) => left.set(k, v));
          drawSlots();
          refresh();
        });
      });
      b.add(this.add.image(-44, -2, 'ingredients', INGREDIENTS.indexOf(ing)).setScale(3.2));
      // long names go on two lines, inside the button
      b.add(txt(this, -22, -6, t(`ing_${ing}`), 14, '#ffffff', { wordWrap: { width: 86 }, lineSpacing: -2 }).setOrigin(0, 0.5));
      const ct = txt(this, 62, 28, '', 14, '#fff2a8').setOrigin(1, 1);
      b.add(ct);
      counts.push(ct);
      c.add(b);
    });
    refresh();
    c.add(button(this, W / 2, 464, 200, 46, t('back'), close, 0x4a3a7a, 20));
    this.overlay = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 250 });
  }

  // ---------------- controls ----------------
  private toggleHelp(): void {
    if (this.level.finished) return;
    if (this.overlay?.getData('help')) return this.closeOverlayAndResume();
    if (this.overlay && !this.overlay.getData('pause')) return; // a card or the level end is open
    if (this.overlay) this.overlay.destroy();
    else {
      releaseAll();
      this.scene.pause('Level');
    }
    const L = this.level;
    const touch = lastDevice === 'touch';
    const c = this.add.container(0, 0).setDepth(80);
    c.setData('help', true);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.7).setOrigin(0).setInteractive());
    c.add(panel(this, 50, 14, W - 100, 516));
    c.add(txt(this, W / 2, 40, t('controls'), 28, '#fff6d0').setOrigin(0.5));
    const cols: Device[] = PHONE ? ['touch'] : touch ? ['touch', 'keyboard'] : ['keyboard', 'gamepad'];
    const colX = PHONE ? [340] : [380, 640];
    cols.forEach((d, i) => c.add(txt(this, colX[i], 74, t(d === 'keyboard' ? 'colKeyboard' : d === 'gamepad' ? 'colGamepad' : 'colTouch'), 17, '#9ff3ff')));
    const rows: [string, (d: Device) => string[]][] = [
      [t('aMove'), () => ['{left}', '{right}']],
      [t('aJump'), () => ['{jump}']],
      [t('aCast'), () => ['{fire}']],
      [t('aAim'), (d) => (d === 'touch' ? [t('aimTouch')] : ['{aim}', '+', '{fire}'])],
    ];
    if (L.usableSpells().length > 1) rows.push([t('aCycle'), (d) => (d === 'touch' ? [t('tapIcon')] : ['hold', '{cycle}'])]);
    for (const id of L.usableSpells()) {
      if (id === 'spark' || id === 'voice') continue;
      rows.push([`${t(`sp_${id}_name`)}`, (d) => this.howParts(id, d)]);
    }
    if (!L.magicOn) rows.push([t('sp_voice_name'), () => ['{fire}']]);
    if (forms().length) rows.push([t('aMorph'), () => ['{morph}']]);
    rows.push([t('aTalk'), () => ['{talk}']], [t('aPause'), () => ['{pause}']], [t('aHelp'), () => ['{help}']]);
    // the last row must end well above the Resume button, however many spells are known
    const step = Math.min(34, (452 - 108) / Math.max(1, rows.length - 1));
    rows.forEach(([label, parts], r) => {
      const y = 108 + r * step;
      c.add(txt(this, 90, y, label, PHONE ? 20 : 17, '#ffffff').setOrigin(0, 0.5));
      cols.forEach((d, i) => c.add(keyHint(this, colX[i], y, parts(d), d, PHONE ? 16 : 14)));
    });
    c.add(button(this, W / 2, 496, 220, 42, t('resume'), () => this.closeOverlayAndResume(), 0x2fb6a6, 20));
    this.overlay = c;
  }

  /** The book of animals, over the pause menu. */
  private showAnimals(): void {
    this.overlay?.destroy();
    const c = showBestiary(this, () => {
      this.overlay = undefined;
      this.openPause(true);
    });
    c.setData('help', true);
    this.overlay = c;
  }

  // ---------------- HUD update ----------------
  update(): void {
    const L = this.level;
    // the hero grew a heart: one more on screen
    while (this.hearts.length < L.maxHp) {
      const h = this.add.image(0, 30, 'heart');
      this.hearts.push(h);
      this.hudItems.push(h);
    }
    // the hearts keep clear of the star and the points on their right: when one row is not enough, two smaller ones
    const n = this.hearts.length;
    const room = this.pointsText.x - this.pointsText.width - 30;
    const rows = n * 26 <= room ? 1 : 2;
    const per = Math.ceil(n / rows);
    const step = Math.min(rows === 1 ? 34 : 22, room / per);
    const scale = rows === 1 ? (step < 30 ? 2 : 2.6) : Math.min(1.6, step / 13);
    this.hearts.forEach((h, i) =>
      h.setPosition(20 + step / 2 + (i % per) * step, rows === 1 ? 30 : i < per ? 21 : 38).setScale(scale).setTexture(i < L.hp ? 'heart' : 'heartEmpty'),
    );
    this.bar.clear();
    const magic = L.magicOn;
    this.barLabel.setText(magic ? t('energy') : t('voice'));
    this.bar.fillStyle(0x140c24, 1).fillRoundedRect(86, 56, 160, 16, 6);
    const pct = magic ? L.energy / 100 : 1;
    this.bar.fillStyle(magic ? 0xb48cff : 0xff9ad5, 1).fillRoundedRect(88, 58, 156 * pct, 12, 5);
    this.bar.fillStyle(0xffffff, 0.35).fillRect(92, 59, Math.max(0, 148 * pct), 3);
    this.alliesText.setText(`👥 ${L.crew}  🌍 ${L.pct}%  ✦ ${t('lv')} ${heroLevel()}`);
    // emoji are wider on some devices: the row shrinks to stay inside the panel
    const base = (this.alliesBase ??= this.alliesText.scaleX);
    this.alliesText.setScale(base);
    if (this.alliesText.displayWidth > 228) this.alliesText.setScale((base * 228) / this.alliesText.displayWidth);
    // breath underwater (or warmth in icy water): a row of bubbles that pop one by one
    if ((L.underwater || L.chilled) && L.air < L.airMax && !this.dialogOpen) {
      const n = 6;
      const left = Math.ceil((L.air / L.airMax) * n);
      for (let i = 0; i < n; i++) {
        const on = i < left;
        this.bar.fillStyle(on ? (L.chilled ? 0xe8f4ff : 0xbff0ff) : 0x140c24, on ? 0.95 : 0.5).fillCircle(268 + i * 22, 30, 8);
        if (on) this.bar.fillStyle(0xffffff, 0.9).fillCircle(265 + i * 22, 27, 2.5);
      }
    }
    // the potion: a bar that empties, under the HUD
    const potion = L.potionT > 0 && !this.dialogOpen;
    this.potionText.setVisible(potion);
    if (potion) {
      const k = L.potionT / L.potionMax;
      this.bar.fillStyle(0x140c24, 0.8).fillRoundedRect(46, 114, 160, 16, 6);
      this.bar.fillStyle(L.potionT < 5 && Math.floor(this.time.now / 200) % 2 ? 0xfff2a8 : 0x6ff0c0, 1).fillRoundedRect(48, 116, 156 * k, 12, 5);
    }
    this.booksText?.setText(`📘 ${L.books}/${L.bookTotal}`);
    this.pointsText.setText(`⭐ ${L.points}`);

    this.bossBar.clear();
    const b = L.boss;
    const showBoss = !!b && b.active && L.bossAwake && !this.dialogOpen;
    this.bossLabel.setVisible(showBoss);
    if (showBoss && b) {
      this.bossLabel.setText(L.bossName);
      this.bossBar.fillStyle(0x140c24, 0.9).fillRoundedRect(W / 2 - 202, 38, 404, 18, 6);
      this.bossBar.fillStyle(0xff7a1a, 1).fillRoundedRect(W / 2 - 200, 40, 400 * (b.hp / b.maxHp), 14, 5);
    }
    this.talkBtn?.setVisible((!!L.talkTarget || L.nearBasin || !!L.nearEcho) && !this.dialogOpen && !this.overlay);
    this.cycleBtn?.setVisible(L.usableSpells().length > 1);
    this.carpetBtn?.setVisible(L.magicOn && L.known.includes('carpet') && !L.form);
    this.morphBtn?.setVisible(L.formChoices().length > 1);
    if (this.downBtn && this.downBtn.visible !== L.wantsDown) {
      if (!L.wantsDown) pad.down = false;
      this.downBtn.setVisible(L.wantsDown);
    }
    if (this.jumpBtn && this.jumpBtn.visible === L.flying) {
      // swapping buttons under a finger: let go of both directions first
      pad.jump = pad.down = false;
      this.jumpBtn.setVisible(!L.flying);
      this.flyBtns.forEach((b) => b.setVisible(L.flying));
    }
    this.syncSlots();
    this.refreshSpellBar();
    this.refreshWheel();
    this.refreshFormWheel();
    if (this.touchLayer) {
      const show = touchControls() && !this.dialogOpen && !this.overlay;
      // the buttons go away under a finger (a controller took over): nothing stays pressed
      const on = touchControls();
      if (this.touchWasOn && !on) releaseAll();
      this.touchWasOn = on;
      this.touchLayer.setVisible(show);
    }
    this.hudItems.forEach((o) => (o as unknown as Phaser.GameObjects.Components.Visible).setVisible(!this.dialogOpen));
  }

  /**
   * A great one is shown before the fight: the world stops, black bands close in, its shape comes out of the dark
   * up close with its name, what people say of it and what it really is. A tap or a key goes on (or it does by itself).
   */
  presentGreat(kind: string, name: string): void {
    if (this.overlay) return;
    releaseAll();
    this.scene.pause('Level');
    const c = this.add.container(0, 0).setDepth(85);
    this.overlay = c;
    const veil = this.add.rectangle(0, 0, W, H, 0x05030c, 0).setOrigin(0).setInteractive();
    const top = this.add.rectangle(0, -70, W, 70, 0x000000, 1).setOrigin(0);
    const bottom = this.add.rectangle(0, H, W, 70, 0x000000, 1).setOrigin(0);
    const px = 250;
    const py = H / 2 + 6;
    const halo = this.add.image(px, py, 'glow').setBlendMode('ADD').setTint(0xb04aff).setScale(9).setAlpha(0);
    const pic = this.add.sprite(px + 60, py, kind, 0).setTintFill(0x05030c).setAlpha(0);
    const s = Math.min(300 / pic.height, 400 / pic.width, 7);
    pic.setScale(s * 1.25);
    const tx = 500;
    const cap = txt(this, tx, 150, t('greatWakes'), 18, '#d8b4ff').setAlpha(0);
    const title = txt(this, tx + 80, 176, name, 50, '#ffb35a').setAlpha(0);
    if (title.width > W - tx - 30) title.setScale((W - tx - 30) / title.width);
    const sub = txt(this, tx, 254, `«${t(`bossSub_${kind}`)}»`, 19, '#fff2c8', { wordWrap: { width: W - tx - 36 }, fontStyle: 'italic' }).setAlpha(0);
    const line = this.add.rectangle(tx, 242, 0, 2, 0xffb35a).setOrigin(0, 0.5);
    const desc = txt(this, tx, 262 + sub.height + 10, t(`bossDesc_${kind}`), 17, '#e8dcff', { wordWrap: { width: W - tx - 36 }, lineSpacing: 3 }).setAlpha(0);
    const go = txt(this, W - 30, H - 36, `${t('tapToGo')} ▶`, 16, '#c9b8ff').setOrigin(1, 0.5).setAlpha(0);
    c.add([veil, halo, pic, top, bottom, cap, title, line, sub, desc, go]);
    this.tweens.add({ targets: veil, fillAlpha: 0.8, duration: 300 });
    this.tweens.add({ targets: top, y: 0, duration: 300, ease: 'Cubic.out' });
    this.tweens.add({ targets: bottom, y: H - 70, duration: 300, ease: 'Cubic.out' });
    // first only its shadow, growing; then a flash, and there it is
    this.tweens.add({ targets: pic, alpha: 1, x: px, scale: s, duration: 700, ease: 'Cubic.out' });
    this.tweens.add({ targets: halo, alpha: 0.5, duration: 700 });
    this.time.delayedCall(720, () => {
      if (!pic.active) return;
      pic.clearTint();
      this.cameras.main.flash(220, 255, 240, 220);
      this.cameras.main.shake(320, 0.012);
      rumbleNow(1, 400);
      sfx.thunder(0.9);
      this.tweens.add({ targets: pic, scale: s * 1.04, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: halo, alpha: 0.3, scale: 10, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: cap, alpha: 1, duration: 250 });
      this.tweens.add({ targets: title, alpha: 1, x: tx, duration: 380, ease: 'Back.out' });
      this.tweens.add({ targets: line, width: Math.min(W - tx - 36, 380), duration: 420, delay: 200 });
      this.tweens.add({ targets: [sub, desc], alpha: 1, duration: 400, delay: 380 });
      this.tweens.add({ targets: go, alpha: 1, duration: 300, delay: 1400 });
    });
    let closing = false;
    const close = () => {
      if (closing || !c.active || this.time.now - born < 1500) return;
      closing = true;
      this.input.keyboard?.off('keydown', close);
      this.tweens.add({ targets: c, alpha: 0, duration: 250, onComplete: () => {
        c.destroy();
        if (this.overlay === c) this.overlay = undefined;
        this.scene.resume('Level');
      } });
    };
    const born = this.time.now;
    veil.on('pointerdown', close);
    this.input.keyboard?.on('keydown', close);
    this.time.delayedCall(9000, close);
  }

  toast(msg: string, color = '#fff6d0'): void {
    this.tweens.killTweensOf(this.toastText);
    // under the HUD, or under the dialogue box when one is open
    const y = this.dialogOpen ? 196 : 128;
    this.toastText.setText(msg).setColor(color).setAlpha(1).setY(y);
    this.tweens.add({ targets: this.toastText, alpha: 0, y: y - 16, delay: 1600, duration: 500 });
  }

  // ---------------- dialogue ----------------
  dialog(ls: Line[], portraitOf: (speaker: string) => Portrait, done: () => void, onLine?: (i: number) => void): void {
    if (ls.length === 0) {
      done();
      return;
    }
    releaseAll();
    this.dlgLines = ls;
    this.dlgIdx = -1;
    this.dlgDone = done;
    this.dlgOnLine = onLine;
    this.dlgPortraitOf = portraitOf;
    this.dialogOpen = true;
    this.dlg.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.dlg, alpha: 1, duration: 150 });
    this.advance();
  }

  private advance(): void {
    if (this.typing && this.typing.getRepeatCount() > 0) {
      this.typing.remove();
      this.typing = undefined;
      this.dlgText.setText(this.full);
      this.keyCaps.forEach((k) => k.c.setVisible(true));
      return;
    }
    this.dlgIdx++;
    if (this.dlgIdx >= this.dlgLines.length) {
      this.dialogOpen = false;
      this.dlg.setVisible(false);
      const d = this.dlgDone;
      this.dlgDone = undefined;
      // let the key that closed the dialogue be released before gameplay reads it
      this.time.delayedCall(60, () => d?.());
      return;
    }
    const [who, text] = this.dlgLines[this.dlgIdx];
    this.dlgOnLine?.(this.dlgIdx);
    const p = this.dlgPortraitOf!(who);
    this.dlgPortrait.setTexture(p.key, p.frame ?? 0).setScale(p.scale ?? 3.4);
    this.dlgPortrait.setVisible(who !== 'narr');
    this.dlgName.setText(speakerName(who));
    this.dlgName.setColor({ lumi: '#e8ff6a', hero: '#9ff3ff', cervo: '#9fffd8', balena: '#9fe0ff', gufo: '#fff2c8', ombra: '#9a96ac', rana: '#9fffb0', delfino: '#9fe0ff', bradipo: '#d8c89a', airone: '#c8d8e8', gufetto: '#fff2c8', cerbiatto: '#9fffd8', beluga: '#e8f4ff', martin: '#7ad0ff', polpo: '#ffb3d0' }[who] ?? '#ffc38a');
    this.full = this.layoutKeys(text);
    const full = this.full;
    this.dlgText.setText('');
    let n = 0;
    this.typing = this.time.addEvent({
      delay: 20,
      repeat: full.length - 1,
      callback: () => {
        n++;
        this.dlgText.setText(full.slice(0, n));
        this.keyCaps.forEach((k) => k.c.setVisible(k.at < n));
      },
    });
  }

  /**
   * Keys in a dialogue line ("[X]", "[Spazio]") are drawn as key caps inside the sentence:
   * the text keeps a gap of non-breaking spaces (never split by word wrap) and a cap is placed over it.
   */
  private layoutKeys(text: string): string {
    this.keyCaps.forEach((k) => k.c.destroy());
    this.keyCaps = [];
    const T = this.dlgText;
    T.setText('\u00a0');
    const nb = T.context.measureText('\u00a0').width || 5;
    const caps: Phaser.GameObjects.Container[] = [];
    const display = text.replace(/\[([^\]\s]{1,10})\]/g, (_m, label: string) => {
      const c = keyHint(this, 0, 0, ['#' + label], lastDevice, 14).setVisible(false);
      caps.push(c);
      return '\u00a0'.repeat(Math.ceil((c.width + 6) / nb));
    });
    if (caps.length === 0) return text;
    T.setText(display);
    const lineH = T.getTextMetrics().fontSize + T.lineSpacing;
    const runs = [...display.matchAll(/\u00a0+/g)].map((m) => m.index ?? 0);
    let i = 0;
    T.getWrappedText(display).forEach((line, li) => {
      for (const m of line.matchAll(/\u00a0+/g)) {
        const c = caps[i];
        if (!c) return;
        const x = T.context.measureText(line.slice(0, m.index)).width;
        c.setPosition(T.x + (T.padding.left ?? 0) + x + 3, T.y + (T.padding.top ?? 0) + li * lineH + lineH / 2 - 1);
        this.dlg.add(c);
        this.keyCaps.push({ at: runs[i], c });
        i++;
      }
    });
    return display;
  }

  // ---------------- overlays ----------------
  private togglePause(): void {
    if (this.overlay) {
      if (this.overlay.getData('pause') || this.overlay.getData('help')) this.closeOverlayAndResume();
    } else this.openPause();
  }

  private openPause(already = false): void {
    if (this.overlay || this.level.finished) return;
    if (!already) {
      releaseAll();
      this.scene.pause('Level');
    }
    const c = this.add.container(0, 0).setDepth(80);
    c.setData('pause', true);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.6).setOrigin(0).setInteractive());
    c.add(panel(this, W / 2 - 170, 30, 340, 498));
    c.add(txt(this, W / 2, 62, t('pause'), 32, '#fff6d0').setOrigin(0.5));
    const row = (i: number) => 110 + i * 50;
    c.add(button(this, W / 2, row(0), 260, 44, t('resume'), () => this.closeOverlayAndResume(), 0x2fb6a6, 22));
    c.add(button(this, W / 2 - 67, row(1), 126, 44, t('controls'), () => this.toggleHelp(), 0x6a4fd8, 19));
    c.add(button(this, W / 2 + 67, row(1), 126, 44, `🐾 ${t('bestiary')}`, () => this.showAnimals(), 0x3a9a6a, 17));
    // which key or button casts which spell
    c.add(button(this, W / 2, row(2), 260, 44, `✦ ${t('spellKeys')}`, () => this.showSpellKeys(), 0x8a5ad8, 20));
    // starting over undoes what was healed here: it asks once more
    let sure = false;
    const again0 = button(this, W / 2, row(3), 260, 44, t('restart'), () => {
      if (sure) return this.level.restartLevel();
      sure = true;
      again0.setLabel(t('restartSure'));
    }, 0x6a4fd8, 20);
    c.add(again0);
    c.add(button(this, W / 2, row(4), 260, 44, t('toMap'), () => this.level.goMap(), 0x4a3a7a, 22));
    const again = () => {
      persist();
      this.overlay?.destroy();
      this.overlay = undefined;
      this.openPause();
    };
    // how hard: it can be changed at any time
    c.add(button(this, W / 2, row(5), 260, 44, `${t('difficulty')}: ${t(`diff${difficulty()}`)}`, () => ((save.difficulty = (difficulty() + 1) % 3), again()), [0x2fb6a6, 0x6a4fd8, 0xc0507a][difficulty()], 19));
    // sound: music and effects, each on its own switch (kept in the save)
    const flip = (key: 'musicOff' | 'sfxOff' | 'rumbleOff') => ((save[key] = !save[key]), again());
    c.add(button(this, W / 2 - 67, row(6), 126, 44, `${t('music')}: ${t(save.musicOff ? 'off' : 'on')}`, () => flip('musicOff'), save.musicOff ? 0x4a3a7a : 0x2fb6a6, 17));
    c.add(button(this, W / 2 + 67, row(6), 126, 44, `${t('effects')}: ${t(save.sfxOff ? 'off' : 'on')}`, () => flip('sfxOff'), save.sfxOff ? 0x4a3a7a : 0x2fb6a6, 17));
    // vibration; and on a touch screen, when the on-screen buttons are shown (auto: not while a controller is used)
    const rumble = () => {
      flip('rumbleOff');
      if (!save.rumbleOff) rumbleNow(0.6, 120);
    };
    const rumbleW = HAS_TOUCH ? 126 : 260;
    c.add(button(this, HAS_TOUCH ? W / 2 + 67 : W / 2, row(7), rumbleW, 44, `${t('rumble')}: ${t(save.rumbleOff ? 'off' : 'on')}`, rumble, save.rumbleOff ? 0x4a3a7a : 0x2fb6a6, 17));
    if (HAS_TOUCH) {
      const modes = ['auto', 'on', 'off'] as const;
      const mode = save.touchUi ?? 'auto';
      const next = () => ((save.touchUi = modes[(modes.indexOf(mode) + 1) % 3]), again());
      c.add(button(this, W / 2 - 67, row(7), 126, 44, `${t('touchUi')}: ${t(mode === 'auto' ? 'auto' : mode)}`, next, mode === 'off' ? 0x4a3a7a : 0x2fb6a6, 17));
    }
    this.overlay = c;
  }

  /**
   * The spells in the player's order: the place of each decides its key (1-9 and 0), its controller button (right
   * stick, L3, R3) and, on touch, the two magic buttons (the first two). Choose one, then another: they change places.
   */
  private showSpellKeys(first?: SpellId): void {
    this.overlay?.destroy();
    const L = this.level;
    const list = L.usableSpells();
    const c = this.add.container(0, 0).setDepth(80);
    c.setData('help', true);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.7).setOrigin(0).setInteractive());
    c.add(panel(this, 50, 14, W - 100, 516));
    c.add(txt(this, W / 2, 40, `✦ ${t('spellKeys')}`, 28, '#fff6d0').setOrigin(0.5));
    c.add(txt(this, W / 2, 74, t(first ? 'spellKeysSwap' : list.length > 1 ? 'spellKeysHow' : 'spellKeysOne'), 17, '#c9b8ff', { align: 'center', wordWrap: { width: W - 160 } }).setOrigin(0.5));
    const touch = lastDevice === 'touch';
    const cast = list.filter((id) => id !== 'carpet');
    const cols = 3;
    const bw = 262;
    const stepY = Math.min(58, 340 / Math.ceil(list.length / cols));
    list.forEach((id, i) => {
      const x = W / 2 + ((i % cols) - 1) * (bw + 10);
      const y = 124 + Math.floor(i / cols) * stepY;
      // on touch the first two spells that are cast with the magic buttons sit on them: the big one, then the small one
      const key = touch ? (id === cast[0] ? '✦ 1' : id === cast[1] ? '✦ 2' : '') : id === 'carpet' && !this.keyFor(id, i) ? '' : this.keyFor(id, i);
      const b = button(this, x, y, bw, Math.min(48, stepY - 6), `     ${t(`sp_${id}_name`)}${key ? `  [${key}]` : ''}`, () => {
        if (!first) return this.showSpellKeys(id);
        if (first !== id) {
          const order = spellOrder();
          const a = order.indexOf(first);
          const z = order.indexOf(id);
          [order[a], order[z]] = [order[z], order[a]];
          save.spellOrder = order;
          persist();
          this.slots = [];
          this.spellSig = '';
          sfx.pickup();
        }
        this.showSpellKeys();
      }, id === first ? 0xd8a03a : 0x4a3a7a, 18);
      b.add(this.add.image(-bw / 2 + 24, 0, 'spellIcons', SPELLS[id].icon).setScale(1.8));
      c.add(b);
    });
    c.add(button(this, W / 2, 496, 220, 42, t('resume'), () => this.closeOverlayAndResume(), 0x2fb6a6, 20));
    this.overlay = c;
  }

  private closeOverlayAndResume(): void {
    this.overlay?.destroy();
    this.overlay = undefined;
    this.scene.resume('Level');
  }

  complete(
    stats: { allies: number; color: number; books?: string; points: number; bonus: number; total: number; record: boolean },
    tip: string,
    onContinue: () => void,
  ): void {
    releaseAll();
    const c = this.add.container(0, 0).setDepth(80).setAlpha(0);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.55).setOrigin(0).setInteractive());
    // everything is placed first, then the panel is sized to fit it, so no text can spill over the edges
    const body = this.add.container(0, 0);
    body.add(txt(this, W / 2, 34, t('lcTitle'), 36, '#fff2a8').setOrigin(0.5));
    let y = 82;
    const stat = (label: string, value: string, color = '#ffffff') => {
      body.add(txt(this, W / 2 - 20, y, label, 21, '#c9b8ff').setOrigin(1, 0.5));
      const v = txt(this, W / 2 + 10, y, value, 23, color).setOrigin(0, 0.5);
      body.add(v);
      y += 32;
      return v;
    };
    stat(`👥 ${t('lcAllies')}`, String(stats.allies));
    stat(`🌈 ${t('lcColor')}`, `${stats.color}%`);
    if (stats.books) stat(`📘 ${t('lcBooks')}`, stats.books);
    stat(`⭐ ${t('points')}`, t('pointsSum', { p: stats.points, b: stats.bonus, t: stats.total }), '#fff2a8');
    if (stats.record) {
      // on its own line, centered: next to the points it ran past the panel
      const rec = txt(this, W / 2, y - 4, `🏆 ${t('record')}`, 18, '#ffd23f').setOrigin(0.5);
      body.add(rec);
      this.tweens.add({ targets: rec, scale: 1.12, duration: 400, yoyo: true, repeat: -1 });
      y += 26;
    }
    y += 4;
    const boxX = 160;
    const boxW = W - 320;
    const head = txt(this, boxX + 24, y + 14, `✦ ${t('lcNoMagic')}`, 22, '#9ff3ff');
    const tipText = txt(this, boxX + 24, y + 50, tip, 18, '#ffffff', { wordWrap: { width: boxW - 48 }, lineSpacing: 4 });
    const boxH = 50 + tipText.height + 16;
    const g = this.add.graphics();
    g.fillStyle(0x2a1f55, 0.9).fillRoundedRect(boxX, y, boxW, boxH, 12);
    body.add([g, head, tipText]);
    y += boxH + 44;
    body.add(button(this, W / 2, y, 240, 50, t('lcContinue'), onContinue, 0x2fb6a6, 24));
    const h = y + 40;
    const top = Math.max(8, Math.round((H - h) / 2));
    body.setY(top);
    c.add(panel(this, 120, top, W - 240, h));
    c.add(body);
    this.overlay = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 500 });
    sfx.gate();
  }
}
