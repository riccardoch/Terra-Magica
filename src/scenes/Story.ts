import Phaser from 'phaser';
import { lines, t, speakerName, type Line } from '../i18n';
import { save, persist } from '../state';
import { button, txt, panel, fadeTo, W, H } from '../ui';
import { sfx, music } from '../audio';
import { GLASS, TV } from '../gfx/home';
import { rumbleNow } from '../haptics';

type Kind = 'intro' | 'ending';

/** Cutscenes: the beginning of the story and the ending of the prototype. */
export class StoryScene extends Phaser.Scene {
  private kind: Kind = 'intro';
  private script: Line[] = [];
  private idx = -1;
  private box!: Phaser.GameObjects.Container;
  private nameText!: Phaser.GameObjects.Text;
  private bodyText!: Phaser.GameObjects.Text;
  private typing?: Phaser.Time.TimerEvent;
  private full = '';
  private hero!: Phaser.GameObjects.Sprite;
  private lumi!: Phaser.GameObjects.Sprite;
  private lumiGlow!: Phaser.GameObjects.Image;
  private room!: Phaser.GameObjects.Image;
  private tvGlow?: Phaser.GameObjects.Image;
  private sparks!: Phaser.GameObjects.Particles.ParticleEmitter;
  private ended = false;
  private dim?: Phaser.GameObjects.Rectangle;
  private clock!: Phaser.GameObjects.Text;
  private city!: Phaser.GameObjects.Image;
  private panes: Phaser.GameObjects.Image[] = [];
  private curtains: Phaser.GameObjects.Image[] = [];
  private cityLights!: Phaser.GameObjects.Image;
  private skyFlash!: Phaser.GameObjects.Rectangle;
  private roomFlash!: Phaser.GameObjects.Rectangle;
  private bolt!: Phaser.GameObjects.Graphics;
  private rainOut!: Phaser.GameObjects.Particles.ParticleEmitter;
  private rainIn?: Phaser.GameObjects.Particles.ParticleEmitter;
  private glass!: Phaser.GameObjects.Rectangle;
  private drops!: Phaser.GameObjects.Particles.ParticleEmitter;
  private tv!: Phaser.GameObjects.Sprite;
  private lamp!: Phaser.GameObjects.Image;
  /** How wild the storm is, from 0 to 1: how often lightning strikes, and how near. */
  private stormy = 0;

  constructor() {
    super('Story');
  }

  init(data: { kind?: Kind }): void {
    this.kind = data?.kind ?? 'intro';
    this.idx = -1;
    this.ended = false;
  }

  create(): void {
    this.cameras.main.fadeIn(500, 0, 0, 0);
    this.script = lines(this.kind);
    this.sparks = this.add.particles(0, 0, 'spark', {
      speed: { min: 40, max: 160 },
      lifespan: 700,
      scale: { start: 2, end: 0 },
      tint: [0x9ff3ff, 0xfff2a8, 0xd8b4ff],
      blendMode: 'ADD',
      emitting: false,
    });
    this.sparks.setDepth(20);
    if (this.kind === 'intro') this.setupIntro();
    else this.setupEnding();

    // dialogue box
    this.box = this.add.container(0, 0).setDepth(30);
    this.box.add(panel(this, 40, 410, W - 80, 120));
    this.nameText = txt(this, 70, 420, '', 22, '#fff2a8');
    this.bodyText = txt(this, 70, 452, '', 22, '#ffffff', { wordWrap: { width: W - 150 } });
    this.box.add([this.nameText, this.bodyText]);
    const arrow = txt(this, W - 80, 508, '▸', 26, '#fff2a8').setOrigin(0.5);
    this.tweens.add({ targets: arrow, x: W - 74, duration: 400, yoyo: true, repeat: -1 });
    this.box.add(arrow);

    const skipBtn = button(this, W - 80, 30, 120, 38, t('skip'), () => this.finish(), 0x4a3a7a, 18).setDepth(40);
    skipBtn.setData('noNav', true); // Space / Enter already advance the story
    this.events.once('story-ended', () => skipBtn.destroy());
    this.input.on('pointerdown', (_p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (over.length === 0) this.advance();
    });
    this.input.keyboard?.on('keydown-SPACE', () => this.advance());
    this.input.keyboard?.on('keydown-ENTER', () => this.advance());
    this.input.keyboard?.on('keydown-Z', () => this.advance());
    this.time.delayedCall(600, () => this.advance());
  }

  /** The room at home: the city behind the glass, the window, the clock. Same room for the first and the last scene. */
  private setupRoom(night: boolean): void {
    const g = { x: GLASS.x * 3, y: GLASS.y * 3, w: GLASS.w * 3, h: GLASS.h * 3 };
    this.city = this.add.image(g.x, g.y, night ? 'city_night' : 'city_day').setOrigin(0).setScale(3).setDepth(0);
    this.room = this.add.image(0, 0, night ? 'room_night' : 'room_day', '__BASE').setOrigin(0).setScale(3).setDepth(1);
    this.panes = [0, 1].map((i) =>
      this.add.image(g.x + i * g.w, g.y, 'pane').setOrigin(i, 0).setScale(3).setDepth(1.2).setFlipX(i === 1),
    );
    this.curtains = [0, 1].map((i) =>
      this.add.image(g.x - 4 + i * (g.w + 8), g.y - 14, 'curtain').setOrigin(0.5, 0).setScale(3).setDepth(1.3).setTint(night ? 0x8a8aa8 : 0xffffff),
    );
    // the alarm clock on the shelf
    this.clock = txt(this, 120 + 41 * 3, 56.5 * 3, night ? '23:59' : '6:00', 13, '#ff6a5a').setOrigin(0.5).setDepth(6);
  }

  private setupIntro(): void {
    music.play('prologue');
    music.mix(0.45, 0.1);
    sfx.rain(0.03);
    this.events.once('shutdown', () => sfx.rain(0));
    this.setupRoom(true);
    const g = { x: GLASS.x * 3, y: GLASS.y * 3, w: GLASS.w * 3, h: GLASS.h * 3 };
    this.cityLights = this.add.image(g.x, g.y, 'city_lights').setOrigin(0).setScale(3).setDepth(0.1);
    this.skyFlash = this.add.rectangle(g.x, g.y, g.w, g.h, 0xdfe8ff, 0).setOrigin(0).setDepth(0.2);
    this.bolt = this.add.graphics().setDepth(0.3);
    // rain behind the glass, driven by the wind: it only shows through the window
    const hole = this.make.graphics({}, false).fillRect(g.x, g.y, g.w, g.h);
    this.rainOut = this.add
      .particles(0, 0, 'streak', {
        x: { min: g.x, max: g.x + g.w + 90 },
        y: g.y - 20,
        speedY: { min: 520, max: 640 },
        speedX: { min: -230, max: -170 },
        rotate: 20,
        scaleY: 3,
        lifespan: 420,
        alpha: 0.55,
        tint: [0x9fb0d8, 0xc8d4f0],
        frequency: 14,
      })
      .setDepth(0.4);
    this.rainOut.setMask(hole.createGeometryMask());
    // the glass, wet
    this.glass = this.add.rectangle(g.x, g.y, g.w, g.h, 0x7088c0, 0.16).setOrigin(0).setDepth(1.1);
    this.drops = this.add
      .particles(0, 0, 'dot', {
        x: { min: g.x + 4, max: g.x + g.w - 4 },
        y: { min: g.y, max: g.y + g.h - 40 },
        speedY: { min: 30, max: 90 },
        speedX: { min: -14, max: -4 },
        lifespan: 900,
        alpha: { start: 0.5, end: 0 },
        tint: 0xc8d8ff,
        frequency: 90,
      })
      .setDepth(1.15);
    // the TV: a great storm seen from the sky, turning
    if (!this.anims.exists('tv-map')) {
      this.anims.create({ key: 'tv-map', frames: this.anims.generateFrameNumbers('tv_news', { frames: [0, 1] }), frameRate: 3, repeat: -1 });
      this.anims.create({ key: 'tv-warn', frames: this.anims.generateFrameNumbers('tv_news', { frames: [2, 3] }), frameRate: 4, repeat: -1 });
      this.anims.create({ key: 'tv-snow', frames: this.anims.generateFrameNumbers('tv_news', { frames: [4, 5] }), frameRate: 14, repeat: -1 });
    }
    this.tv = this.add.sprite(TV.x * 3, TV.y * 3, 'tv_news').setOrigin(0).setScale(3).setDepth(1.5).play('tv-map');
    this.tvGlow = this.add.image((TV.x + TV.w / 2) * 3, (TV.y + TV.h / 2) * 3, 'glow').setScale(6).setBlendMode('ADD').setTint(0x6ab0ff).setAlpha(0.45).setDepth(8);
    this.tweens.add({ targets: this.tvGlow, alpha: 0.25, duration: 160, yoyo: true, repeat: -1, repeatDelay: 300 });
    this.lamp = this.glowAt(120 + 24 * 3, 54 * 3, 2.2, 0xffc870, 6);
    this.hero = this.add.sprite(520, 384, 'hero').setScale(3).setOrigin(0.5, 1).setDepth(7);
    this.hero.play('hero-idle');
    this.lumi = this.add.sprite(640, 120, 'lumi').setScale(3).setAlpha(0).setDepth(12).play('lumi-fly');
    this.lumiGlow = this.add.image(640, 120, 'glow').setScale(2).setBlendMode('ADD').setTint(0xe8ff6a).setAlpha(0).setDepth(11);
    // the night outside lights the room in flashes
    this.dim = this.add.rectangle(0, 0, W, H, 0x05040e, 0.25).setOrigin(0).setDepth(5);
    this.roomFlash = this.add.rectangle(0, 0, W, H, 0xbfd0ff, 0).setOrigin(0).setDepth(9).setBlendMode('ADD');
    this.stormy = 0.35;
    this.time.addEvent({ delay: 1700, loop: true, callback: () => !this.ended && Math.random() < this.stormy && this.lightning(this.stormy) });
  }

  /** A flash behind the glass, a bolt between the towers, the room lit for an instant, then the thunder. */
  private lightning(power: number): void {
    const g = { x: GLASS.x * 3, y: GLASS.y * 3, w: GLASS.w * 3, h: GLASS.h * 3 };
    const open = !this.skyFlash.active;
    const b = this.bolt;
    b.clear();
    let x = open ? 80 + Math.random() * (W - 160) : g.x + 20 + Math.random() * (g.w - 40);
    let y = open ? 0 : g.y;
    const end = open ? 300 + Math.random() * 60 : g.y + 60 + Math.random() * 50;
    b.lineStyle(open ? 5 : 3, 0xffffff, 1).beginPath().moveTo(x, y);
    while (y < end) {
      x += (Math.random() - 0.5) * (open ? 60 : 26);
      y += 10 + Math.random() * (open ? 26 : 12);
      b.lineTo(x, Math.min(y, end));
    }
    b.strokePath();
    this.time.delayedCall(110, () => b.clear());
    for (const [o, a] of [[this.skyFlash, 0.85], [this.roomFlash, 0.1 + 0.3 * power]] as [Phaser.GameObjects.Rectangle, number][]) {
      if (!o.active) continue;
      this.tweens.killTweensOf(o);
      o.setFillStyle(o.fillColor, a);
      this.tweens.add({ targets: o, fillAlpha: 0, duration: 90, yoyo: true, repeat: 1, hold: 30, onComplete: () => o.setFillStyle(o.fillColor, 0) });
    }
    if (power > 0.7) {
      this.cameras.main.shake(260, 0.004 * power);
      rumbleNow(power * 0.8, 260);
    }
    this.time.delayedCall(250 + (1 - power) * 900, () => !this.ended && sfx.thunder(power));
  }

  /** The wind comes in and takes things with it, to the left. */
  private windIn(): void {
    const g = { x: GLASS.x * 3, y: GLASS.y * 3, w: GLASS.w * 3, h: GLASS.h * 3 };
    sfx.gust();
    sfx.rain(0.07);
    this.cameras.main.shake(420, 0.006);
    rumbleNow(0.6, 420);
    this.glass.destroy();
    this.drops.destroy();
    this.panes.forEach((p, i) => this.tweens.add({ targets: p, scaleX: 0.5, duration: 160 + i * 60, ease: 'Back.out' }));
    this.curtains.forEach((c, i) =>
      this.tweens.add({ targets: c, angle: { from: 12, to: 46 - i * 8 }, duration: 170 + i * 40, yoyo: true, repeat: -1, ease: 'Sine.inOut' }),
    );
    // rain blown into the room
    this.rainIn = this.add
      .particles(0, 0, 'streak', {
        x: { min: g.x, max: g.x + g.w },
        y: { min: g.y, max: g.y + g.h },
        speedY: { min: 160, max: 300 },
        speedX: { min: -620, max: -380 },
        rotate: 62,
        scaleY: 3,
        lifespan: 700,
        alpha: { start: 0.6, end: 0 },
        tint: 0xc8d4f0,
        frequency: 18,
      })
      .setDepth(8);
    // gusts across the room
    this.add
      .particles(0, 0, 'dot', {
        x: { min: g.x + 10, max: g.x + g.w - 10 },
        y: { min: g.y + 6, max: g.y + g.h - 6 },
        speedX: { min: -1300, max: -900 },
        speedY: { min: 40, max: 260 },
        scaleX: { min: 14, max: 30 },
        scaleY: 0.6,
        lifespan: 900,
        alpha: { start: 0.25, end: 0 },
        frequency: 70,
      })
      .setDepth(8);
    this.tweens.add({ targets: this.hero, x: this.hero.x - 46, duration: 420, ease: 'Cubic.out' });
    this.lightning(1);
  }

  /** The room comes apart in the wind, piece by piece, and behind it is the grey world. */
  private takeRoomAway(): void {
    sfx.gust();
    this.stormy = 1;
    // behind the room: the storm, and the bank of the black river under it
    this.add.rectangle(0, 0, W, H, 0x0a0a12).setOrigin(0).setDepth(-3);
    for (const k of ['far_jungle', 'mid_jungle']) this.add.image(0, -40, k).setOrigin(0).setScale(2).setTint(0x4a4a56).setDepth(-2);
    this.add.rectangle(0, 384, W, H - 384, 0x15151c).setOrigin(0).setDepth(-1.5);
    [0, 1].forEach((i) => {
      const c = this.add.tileSprite(0, i * 50, W / 3, 80, 'clouds').setOrigin(0).setScale(3, 3 + i).setTint(i ? 0x1c1c28 : 0x2a2a38).setAlpha(0.95).setDepth(-1);
      this.tweens.add({ targets: c, tilePositionX: 900 + i * 500, duration: 9000, repeat: -1 });
    });
    // everything in the room goes with the walls
    for (const o of [this.clock, this.tv, this.lamp, this.city, this.cityLights, this.skyFlash, this.rainOut, this.rainIn, ...this.panes, ...this.curtains]) o?.destroy();
    this.room.setVisible(false);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 16; i++) {
        const t = this.add.image(i * 60 + 30, j * 60 + 30, 'room_night', `t${i}_${j}`).setScale(3).setDepth(1);
        this.tweens.add({
          targets: t,
          x: t.x - 500 - Math.random() * 700,
          y: t.y + (Math.random() - 0.6) * 320,
          angle: (Math.random() - 0.5) * 500,
          scale: 1.5,
          alpha: 0,
          duration: 900 + Math.random() * 700,
          delay: (15 - i) * 90 + Math.random() * 260,
          ease: 'Quad.in',
          onComplete: () => t.destroy(),
        });
      }
    this.tweens.add({ targets: this.dim, fillAlpha: 0.15, duration: 1500 });
    this.hero.setTint(0x9a9aa8);
    // Lumi's light grows until it is all there is to see
    this.lumiTo(this.hero.x + 40, this.hero.y - 110, 900);
    this.tweens.add({ targets: this.lumiGlow, scale: 7, alpha: 0.9, duration: 2600, ease: 'Sine.in' });
    this.sparks.explode(26, this.hero.x + 40, this.hero.y - 110);
    sfx.magic();
  }

  /** The awakening: the same room, in the morning. */
  private setupEnding(): void {
    music.play('title');
    this.setupRoom(false);
    this.hero = this.add.sprite(610, 384, 'hero').setScale(3).setOrigin(0.5, 1).setDepth(7).setFlipX(true);
    this.hero.play('hero-idle');
    this.lumi = this.add.sprite(120 + 168 * 3, 62 * 3, 'lumi').setScale(2).setAlpha(0).setDepth(12).play('lumi-fly');
    this.lumiGlow = this.add.image(this.lumi.x, this.lumi.y, 'glow').setScale(1.4).setBlendMode('ADD').setTint(0xe8ff6a).setAlpha(0).setDepth(11);
  }

  /** Beats of the awakening: the Custodi were in the room all along. */
  private endingBeat(i: number): void {
    const at = (x: number, y: number) => ({ x: 120 + x * 3, y: y * 3 });
    if (i === 0) {
      this.tweens.add({ targets: this.clock, scale: 1.4, duration: 120, yoyo: true, repeat: 5 });
      this.cameras.main.shake(300, 0.003);
      rumbleNow(0.3, 120);
      sfx.pickup();
    }
    if (i === 2) {
      // the plush whale, the stag poster, the owl lamp: one after the other
      [at(48, 78), at(75, 42), at(24, 54)].forEach((p, k) =>
        this.time.delayedCall(k * 700, () => {
          this.glowAt(p.x, p.y, 1.6, [0x9fe0ff, 0x9fffd8, 0xfff2c8][k], 5);
          this.sparks.explode(10, p.x, p.y);
          sfx.magic();
        }),
      );
    }
    if (i === 4) {
      // the photo, with its meadow of fireflies
      const p = at(107, 37);
      this.glowAt(p.x, p.y, 1.8, 0xfff27a, 5);
      this.add.particles(p.x, p.y, 'dot', {
        x: { min: -30, max: 30 },
        y: { min: -20, max: 20 },
        lifespan: 1600,
        scale: { start: 1.4, end: 0 },
        tint: 0xe8ff6a,
        blendMode: 'ADD',
        frequency: 160,
      }).setDepth(6);
      sfx.ally();
    }
    if (i === 6) {
      // a firefly on the windowsill glows one last time, then flies away into the day
      this.tweens.add({ targets: [this.lumi, this.lumiGlow], alpha: 1, duration: 700 });
      this.time.delayedCall(1400, () => {
        this.tweens.add({ targets: [this.lumi, this.lumiGlow], x: 660, y: 100, scale: 0.4, alpha: 0, duration: 2600, ease: 'Sine.in' }); // out of the window, far into the day
        sfx.pickup();
      });
    }
    if (i === 9) {
      // the message, sent
      this.hero.play('hero-cast');
      this.sparks.explode(12, this.hero.x - 20, this.hero.y - 50);
      sfx.click();
    }
  }

  /** Lumi (and its glow) glide to a point. */
  private lumiTo(x: number, y: number, duration: number, ease = 'Sine.inOut'): void {
    this.tweens.killTweensOf([this.lumi, this.lumiGlow]);
    this.tweens.add({ targets: [this.lumi, this.lumiGlow], x, y, duration, ease });
  }

  /** A soft light that breathes, for eyes and lamps. */
  private glowAt(x: number, y: number, scale: number, tint: number, depth: number): Phaser.GameObjects.Image {
    const g = this.add.image(x, y, 'glow').setScale(0).setBlendMode('ADD').setTint(tint).setDepth(depth);
    this.tweens.add({ targets: g, scale, duration: 700, ease: 'Sine.out' });
    this.tweens.add({ targets: g, alpha: 0.55, duration: 1300, yoyo: true, repeat: -1, delay: 700, ease: 'Sine.inOut' });
    return g;
  }

  /** Visual beats tied to specific lines of the prologue. */
  private introBeat(i: number): void {
    if (i === 1) {
      // the alert, then the signal goes
      this.tv.play('tv-warn');
      this.time.delayedCall(2300, () => this.tv.active && this.tv.anims.getName() === 'tv-warn' && this.tv.play('tv-snow'));
    }
    if (i === 2) {
      // the TV dies, then the lamp, then every window in the city
      this.tv.anims.stop();
      this.tv.setVisible(false);
      this.tvGlow?.destroy();
      this.tvGlow = undefined;
      this.tweens.killTweensOf(this.lamp);
      this.tweens.add({ targets: this.lamp, alpha: 0, duration: 120, yoyo: true, repeat: 2, onComplete: () => this.lamp.setAlpha(0) });
      this.tweens.add({ targets: this.cityLights, alpha: 0, duration: 140, yoyo: true, repeat: 1, delay: 500, onComplete: () => this.cityLights.setAlpha(0) });
      this.tweens.add({ targets: this.dim, fillAlpha: 0.62, duration: 700, delay: 300 });
      this.clock.setColor('#5a2a2a');
      music.mix(0.8, 0.05);
      sfx.rain(0.05);
      this.stormy = 0.75;
      this.time.delayedCall(1300, () => this.lightning(0.9));
    }
    if (i === 3) this.hero.setFlipX(false);
    if (i === 4) this.windIn();
    if (i === 5) {
      // a small light comes in with the rain, fighting the wind
      this.lumi.setPosition(GLASS.x * 3 + 150, 110).setAlpha(1).setFlipX(true);
      this.lumiGlow.setPosition(this.lumi.x, this.lumi.y).setAlpha(0.8);
      this.tweens.chain({
        targets: [this.lumi, this.lumiGlow],
        tweens: [
          { x: 560, y: 190, duration: 700, ease: 'Sine.inOut' },
          { x: 610, y: 150, duration: 500, ease: 'Sine.inOut' },
          { x: 520, y: 230, duration: 800, ease: 'Sine.inOut' },
        ],
      });
      sfx.pickup();
    }
    if (i === 6) {
      this.lumiTo(this.hero.x + 70, this.hero.y - 100, 900);
      this.tweens.add({ targets: this.lumiGlow, scale: 3.2, duration: 900 });
      this.tweens.add({ targets: this.dim, fillAlpha: 0.45, duration: 900 });
      this.stormy = 0.5;
    }
    if (i === 8) {
      this.tweens.chain({
        targets: [this.lumi, this.lumiGlow],
        tweens: [
          { x: this.hero.x + 110, y: this.hero.y - 150, duration: 500, ease: 'Sine.inOut' },
          { x: this.hero.x + 50, y: this.hero.y - 120, duration: 600, ease: 'Sine.inOut' },
        ],
      });
      this.lightning(1);
    }
    if (i === 9) this.takeRoomAway();
  }

  private advance(): void {
    if (this.ended) return;
    if (this.typing && this.typing.getRepeatCount() > 0) {
      this.typing.remove();
      this.typing = undefined;
      this.bodyText.setText(this.full);
      return;
    }
    this.idx++;
    if (this.idx >= this.script.length) {
      this.finish();
      return;
    }
    const [who, text] = this.script[this.idx];
    if (this.kind === 'intro') this.introBeat(this.idx);
    else this.endingBeat(this.idx);
    this.nameText.setText(speakerName(who));
    this.nameText.setColor({ lumi: '#e8ff6a', hero: '#9ff3ff', voce: '#ff8fc8', cervo: '#9fffd8', balena: '#9fe0ff', gufo: '#fff2c8' }[who] ?? '#c9b8ff');
    this.full = text;
    this.bodyText.setText('');
    this.bodyText.setFontStyle(who === 'narr' || who === 'tv' ? 'italic' : 'normal');
    let n = 0;
    this.typing = this.time.addEvent({
      delay: 22,
      repeat: text.length - 1,
      callback: () => {
        n++;
        this.bodyText.setText(text.slice(0, n));
      },
    });
  }

  private finish(): void {
    if (this.ended) return;
    this.ended = true;
    if (this.kind === 'intro') {
      save.introSeen = true;
      persist();
      // Lumi's light fills everything; when it fades you are on the bank of the black river
      this.cameras.main.fade(700, 255, 255, 240, true);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Level', { level: 0, flash: true }));
      return;
    }
    save.finished = true;
    persist();
    this.events.emit('story-ended');
    this.box.setVisible(false);
    // final card: what anyone can do, without magic
    const c = this.add.container(0, 0).setDepth(50).setAlpha(0);
    c.add(this.add.rectangle(0, 0, W, H, 0x0b0a1a, 0.75).setOrigin(0));
    // one text per point, each placed under the previous one, so wrapped lines never overlap what follows
    const body = this.add.container(0, 0);
    body.add(txt(this, W / 2, 40, t('endCardTitle'), 32, '#fff2a8').setOrigin(0.5));
    let y = 78;
    for (const point of t('endCardBody').split('\n')) {
      const p = txt(this, 150, y, point, 20, '#ffffff', { wordWrap: { width: W - 300 }, lineSpacing: 2 });
      body.add(p);
      y += p.height + 10;
    }
    body.add(txt(this, W / 2, y + 16, t('endThanks'), 20, '#9ff3ff').setOrigin(0.5));
    body.add(button(this, W / 2, y + 66, 240, 46, t('toMap'), () => fadeTo(this, 'Map'), 0x2fb6a6, 22));
    const h = y + 104;
    const top = Math.max(8, Math.round((H - h) / 2));
    body.setY(top);
    c.add(panel(this, 110, top, W - 220, h));
    c.add(body);
    this.tweens.add({ targets: c, alpha: 1, duration: 800 });
    sfx.gate();
  }
}
