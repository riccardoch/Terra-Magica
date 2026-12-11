import Phaser from 'phaser';
import { t, speakerName } from '../i18n';
import { save } from '../state';
import { FEATHERS } from '../levels/data';
import { button, txt, panel, fadeTo, W, H } from '../ui';
import { sfx, music } from '../audio';
import { pad } from '../input';

const CUSTODI = ['cervo', 'balena', 'gufo'];
const COLOR: Record<string, string> = { cervo: '#9fffd8', balena: '#9fe0ff', gufo: '#fff2c8' };

/**
 * The threshold of dawn: for every feather found, the Custodi's word and the Shadow's version of it. Only reading
 * carefully tells them apart; a wrong choice costs nothing but a dimmer sky and a second look. Then the Custodi read
 * the whole letter, the sun comes up, and the dream ends.
 */
export class DawnScene extends Phaser.Scene {
  private ids: number[] = [];
  private step = 0;
  private sky!: Phaser.GameObjects.Graphics;
  private light = 0; // 0 night, 1 sunrise
  private prompt!: Phaser.GameObjects.Text;
  private note!: Phaser.GameObjects.Text;
  private cards: { c: Phaser.GameObjects.Container; frame: Phaser.GameObjects.Graphics; text: Phaser.GameObjects.Text; right: boolean }[] = [];
  private focus = 0;
  private locked = false;
  private prev = { left: false, right: false, fire: false };
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sun!: Phaser.GameObjects.Image;

  constructor() {
    super('Dawn');
  }

  create(): void {
    this.step = 0;
    this.light = 0;
    this.cards = [];
    this.locked = false;
    this.cameras.main.fadeIn(600, 0, 0, 0);
    music.play('prologue');
    music.mix(0.35, 0.3);
    this.add.image(0, 0, 'clearing_back').setOrigin(0).setScale(3);
    this.sky = this.add.graphics();
    this.sun = this.add.image(W / 2, 330, 'glow').setScale(2).setBlendMode('ADD').setTint(0xffc870).setAlpha(0);
    this.add.image(0, 0, 'clearing_front').setOrigin(0).setScale(3);
    this.add.rectangle(0, 405, W, H - 405, 0x163a2c).setOrigin(0);
    this.add.sprite(70, 530, 'stag', 1).setOrigin(0.5, 1).setScale(1.1).setAlpha(0.8);
    this.add.sprite(880, 42, 'whale', 0).setScale(0.7).setAlpha(0.7);
    this.add.sprite(W - 90, 520, 'hero').setScale(3).setOrigin(0.5, 1).setFlipX(true).play('hero-idle');
    const lumi = this.add.sprite(W - 150, 430, 'lumi').setScale(2.6).setFlipX(true).play('lumi-fly');
    this.tweens.add({ targets: lumi, y: 420, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 40, max: 160 },
      lifespan: 800,
      scale: { start: 2, end: 0 },
      tint: [0xfff2c8, 0xffc870, 0x9ff3ff],
      blendMode: 'ADD',
      emitting: false,
    }).setDepth(30);
    this.paintSky();
    txt(this, W / 2, 30, t('dawnTitle'), 30, '#fff2c8').setOrigin(0.5);
    this.prompt = txt(this, W / 2, 76, '', 19, '#ffffff', { align: 'center', wordWrap: { width: 820 } }).setOrigin(0.5, 0);
    this.note = txt(this, W / 2, 392, '', 19, '#e8ff6a', { align: 'center', wordWrap: { width: 760 } }).setOrigin(0.5, 0);

    this.ids = [...(save.feathers ?? [])].sort((a, b) => a - b);
    const need = Math.ceil(FEATHERS * 0.6);
    if (this.ids.length < need) {
      this.prompt.setText(t('dawnFew', { n: need, k: this.ids.length }));
      button(this, W / 2, 300, 260, 48, '‹ ' + t('toMap'), () => fadeTo(this, 'Map'), 0x4a3a7a, 20);
      return;
    }
    this.prompt.setText(t('dawnAsk'));
    this.showPair();
  }

  /** The sky goes from night to sunrise as the right words are chosen. */
  private paintSky(): void {
    const a = this.light;
    this.sky.clear();
    this.sky.fillGradientStyle(0x1a2a6a, 0x1a2a6a, 0xff9a6a, 0xff9a6a, 0.15 + a * 0.55, 0.15 + a * 0.55, 0.25 + a * 0.6, 0.25 + a * 0.6);
    this.sky.fillRect(0, 0, W, 330);
    this.sun.setAlpha(a).setScale(2 + a * 4).setY(340 - a * 50);
  }

  private showPair(): void {
    for (const k of this.cards) k.c.destroy();
    this.cards = [];
    const id = this.ids[this.step];
    const pair = [
      { s: t(`word${id}`), right: true },
      { s: t(`shadow${id}`), right: false },
    ];
    if (Math.random() < 0.5) pair.reverse();
    pair.forEach((p, i) => {
      const x = i === 0 ? 70 : 500;
      const c = this.add.container(x, 150).setDepth(10);
      const frame = this.add.graphics();
      const text = txt(this, 195, 100, `«${p.s}»`, 19, '#ffffff', { align: 'center', wordWrap: { width: 350 }, lineSpacing: 3 }).setOrigin(0.5);
      c.add([panel(this, 0, 0, 390, 200, 0.85), frame, text]);
      const zone = this.add.zone(195, 100, 390, 200).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => this.setFocus(i));
      zone.on('pointerdown', () => {
        this.setFocus(i);
        this.choose(i);
      });
      c.add(zone);
      c.setAlpha(0);
      this.tweens.add({ targets: c, alpha: 1, duration: 400, delay: i * 120 });
      this.cards.push({ c, frame, text, right: p.right });
    });
    this.setFocus(0);
    this.note.setText(`${this.step + 1} / ${this.ids.length}`).setColor('#a9a2c8');
    this.locked = false;
  }

  private setFocus(i: number): void {
    this.focus = i;
    this.cards.forEach((k, j) => {
      k.frame.clear();
      if (j === i) k.frame.lineStyle(3, 0xfff2c8, 1).strokeRoundedRect(-3, -3, 396, 206, 14);
    });
  }

  private choose(i: number): void {
    if (this.locked) return;
    this.locked = true;
    const k = this.cards[i];
    if (k.right) {
      // the right word: it shines, the other one fades, the sky gets lighter
      k.text.setColor('#fff2a8');
      this.sparks.explode(30, k.c.x + 195, k.c.y + 100);
      this.cards[1 - i].c.setAlpha(0.25);
      const who = CUSTODI[this.ids[this.step] % 3];
      this.note.setText(`${speakerName(who)}: ${t('dawnRight')}`).setColor(COLOR[who]);
      sfx.ally();
      this.step++;
      this.light = this.step / this.ids.length;
      this.tweens.addCounter({ from: this.light - 1 / this.ids.length, to: this.light, duration: 900, onUpdate: () => this.paintSky() });
      music.mix(0.35 * (1 - this.light), 0.3 + 0.7 * this.light);
      this.time.delayedCall(1500, () => (this.step < this.ids.length ? this.showPair() : this.readLetter()));
    } else {
      // the Shadow's voice: no penalty, just a dimmer moment and a second look
      k.text.setColor('#8a86a0');
      this.tweens.add({ targets: k.c, x: k.c.x + 8, duration: 60, yoyo: true, repeat: 3 });
      this.cameras.main.flash(300, 20, 20, 40);
      this.note.setText(`${speakerName('lumi')}: ${t('dawnWrong')}`).setColor('#e8ff6a');
      sfx.blocked();
      this.time.delayedCall(2600, () => this.showPair());
    }
  }

  /** All the words, read by the Custodi in turn, while the sun comes up. */
  private readLetter(): void {
    for (const k of this.cards) k.c.destroy();
    this.cards = [];
    this.note.setText('');
    this.prompt.setText(t('dawnRead'));
    const words = this.ids.map((id) => ({ who: CUSTODI[id % 3], s: t(`word${id}`) }));
    if (this.ids.length === FEATHERS) words.push({ who: 'gufo', s: t('wordBonus') });
    const name = txt(this, W / 2, 170, '', 20, '#fff2c8').setOrigin(0.5).setDepth(10);
    const body = txt(this, W / 2, 205, '', 24, '#ffffff', { align: 'center', wordWrap: { width: 760 }, lineSpacing: 4 }).setOrigin(0.5, 0).setDepth(10);
    let i = 0;
    const next = () => {
      if (i >= words.length) {
        // the last line, then the dream ends
        name.setText('');
        body.setText(t('dawnLast')).setFontSize(34).setColor('#fff2a8');
        this.sparks.explode(60, W / 2, 230);
        sfx.gate();
        this.input.once('pointerdown', () => fadeTo(this, 'Story', { kind: 'ending' }));
        this.time.delayedCall(6000, () => fadeTo(this, 'Story', { kind: 'ending' }));
        return;
      }
      const w = words[i++];
      name.setText(speakerName(w.who)).setColor(COLOR[w.who]);
      body.setText(w.s).setAlpha(0);
      this.tweens.add({ targets: [body, name], alpha: 1, duration: 600 });
      this.time.delayedCall(Math.max(3200, w.s.length * 60), next);
    };
    this.time.delayedCall(1200, next);
  }

  update(): void {
    if (this.locked || this.cards.length === 0) {
      this.prev = { left: pad.left, right: pad.right, fire: pad.fire };
      return;
    }
    const kb = this.input.keyboard;
    const press = (code: string) => !!kb && Phaser.Input.Keyboard.JustDown(kb.addKey(code));
    if (press('LEFT') || press('A') || (pad.left && !this.prev.left)) this.setFocus(0);
    if (press('RIGHT') || press('D') || (pad.right && !this.prev.right)) this.setFocus(1);
    if (press('ENTER') || press('SPACE') || press('X') || press('Z') || (pad.fire && !this.prev.fire)) this.choose(this.focus);
    this.prev = { left: pad.left, right: pad.right, fire: pad.fire };
  }
}
