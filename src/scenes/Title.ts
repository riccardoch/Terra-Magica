import Phaser from 'phaser';
import { t } from '../i18n';
import { save, persist } from '../state';
import { button, txt, TITLE_FONT, motes, fadeTo, W, H, RES } from '../ui';
import { sfx, music } from '../audio';
import { rng } from '../gfx/pixel';

const ER = 34; // radius of the Earth, in its own pixels

export class TitleScene extends Phaser.Scene {
  private far!: Phaser.GameObjects.TileSprite;
  private mid!: Phaser.GameObjects.TileSprite;
  private fog!: Phaser.GameObjects.TileSprite;
  private earth!: Phaser.Textures.CanvasTexture;
  private land: [number, number, number, number][] = [];
  private clouds: [number, number, number, number][] = [];
  private earthAt = -1;
  private orbit: Phaser.GameObjects.Image[] = [];

  constructor() {
    super('Title');
  }

  create(): void {
    music.play('title');
    this.cameras.main.fadeIn(400, 11, 10, 26);
    document.title = t('title').replace('\n', ' ');
    // a magic night: the Earth turning over the hills, floating islands, shooting stars
    this.add.image(0, 0, 'title_sky').setOrigin(0).setScale(2);
    for (let i = 0; i < 26; i++) {
      const s = this.add.image(Math.random() * W, Math.random() * H * 0.6, 'spark').setScale(0.5 + Math.random() * 0.8).setAlpha(0.2).setBlendMode('ADD');
      s.setTint([0xffffff, 0x9ff3ff, 0xfff2a8, 0xd8b4ff][i % 4]);
      this.tweens.add({ targets: s, alpha: 1, scale: s.scale * 1.6, duration: 700 + Math.random() * 1600, yoyo: true, repeat: -1, delay: Math.random() * 2000 });
    }
    // the right side is the world still sick: the night there thickens into a murky dark, little by little
    this.gloom('gloom_sky', 0x1a0b1c, 0.86, () => 1);
    this.add.image(0, 0, 'gloom_sky').setOrigin(0).setScale(2);
    const sick = this.add.image(900, 470, 'glow').setScale(11, 5).setBlendMode('ADD').setTint(0x8a2a1a).setAlpha(0.3);
    this.tweens.add({ targets: sick, alpha: 0.12, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    for (let i = 0; i < 5; i++) {
      const c = this.add.image(620 + i * 90, 40 + ((i * 53) % 150), 'smog').setScale(2.5 + (i % 3)).setAlpha(0.75).setTint(0x5a3a52);
      this.tweens.add({ targets: c, x: c.x - 70, duration: 9000 + i * 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    // eyes open and close in the dark
    for (const [x, y] of [[690, 90], [930, 250], [610, 215]]) {
      const eyes = [this.add.image(x, y, 'dot').setScale(2), this.add.image(x + 12, y, 'dot').setScale(2)];
      eyes.forEach((e) => e.setTint(0xff5a3a).setAlpha(0));
      this.tweens.add({ targets: eyes, alpha: 0.9, duration: 500, hold: 1800, yoyo: true, repeat: -1, repeatDelay: 2200 + x * 3, delay: x * 4 });
    }
    const ex = 800;
    const ey = 150;
    const halo = this.add.image(ex, ey, 'glow').setScale(7).setBlendMode('ADD').setTint(0x7ad7ff).setAlpha(0.45);
    this.tweens.add({ targets: halo, scale: 7.8, alpha: 0.3, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    // the Earth turns: continents and clouds are placed by longitude and latitude and drawn on a sphere
    const er = rng(7);
    this.land = [];
    this.clouds = [];
    for (let i = 0; i < 9; i++) this.land.push([er() * Math.PI * 2, (er() - 0.5) * 2.2, 0.3 + er() * 0.45, 0.18 + er() * 0.3]);
    for (let i = 0; i < 8; i++) this.clouds.push([er() * Math.PI * 2, (er() - 0.5) * 2, 0.16 + er() * 0.14, 0.1 + er() * 0.08]);
    if (this.textures.exists('earth_live')) this.textures.remove('earth_live');
    this.earth = this.textures.createCanvas('earth_live', ER * 2 + 2, ER * 2 + 2)!;
    this.earthAt = -1;
    this.drawEarth(0);
    this.add.image(ex, ey, 'earth_live').setScale(3);
    // orbs of light circle the Earth
    this.orbit = [0, 1, 2, 3, 4].map((i) => this.add.image(ex, ey, 'spark').setScale(1.6).setBlendMode('ADD').setTint([0x9ff3ff, 0xfff2a8, 0xffb3e1, 0x9fffb0, 0xd8b4ff][i]));
    this.far = this.add.tileSprite(0, 0, W / 2, H / 2, 'far_valley').setOrigin(0).setScale(2).setTint(0x4a3a8a);
    // the Custodi watch over the night: the Whale swims slowly across the sky, the Owl looks out of the stars
    const whale = this.add.sprite(-160, 250, 'whale', 0).setScale(1.6).setAlpha(0.85).setTint(0xb8d8ff);
    const whaleGlow = this.add.image(-160, 250, 'glow').setScale(6, 3).setBlendMode('ADD').setTint(0x7ad7ff).setAlpha(0.25);
    this.tweens.add({ targets: [whale, whaleGlow], x: W + 160, duration: 60000, repeat: -1 }).seek(14000); // already in sight when the title opens
    this.tweens.add({ targets: [whale, whaleGlow], y: 236, duration: 3200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const owl = this.add.image(120, 74, 'owlface').setScale(3).setAlpha(0.95).setBlendMode('ADD');
    this.tweens.add({ targets: owl, alpha: 0.55, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.mid = this.add.tileSprite(0, 0, W / 2, H / 2, 'mid_valley').setOrigin(0).setScale(2).setTint(0x6a5aa8);
    // the Stag stands on the hill, a mountain of moss with light in its antlers
    const stagGlow = this.add.image(96, 410, 'glow').setScale(5).setBlendMode('ADD').setTint(0x9fffb0).setAlpha(0.3);
    this.add.sprite(110, 506, 'stag', 1).setOrigin(0.5, 1).setScale(2);
    this.tweens.add({ targets: stagGlow, alpha: 0.15, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.fog = this.add.tileSprite(0, 400, W / 2, 40, 'fog').setOrigin(0).setScale(2).setTint(0xb8a8ff).setAlpha(0.35);
    const ground = this.add.graphics();
    ground.fillStyle(0x6ad05a, 1).fillRect(0, 500, W, 40);
    ground.fillStyle(0x3f9a3a, 1).fillRect(0, 508, W, 32);
    // the right side is still polluted: dark ground under the oil monsters
    // (the same darkening lies over the hills and the grass: no line between the two halves)
    this.gloom('gloom_land', 0x140a18, 0.92, (y) => Math.min(1, Math.max(0, (y - 125) / 45)));
    this.add.image(0, 0, 'gloom_land').setOrigin(0).setScale(2);
    // glowing flowers where the magic has already passed
    for (let i = 0; i < 9; i++) {
      const x = 30 + i * 62 + Math.random() * 20;
      const tint = [0x9ff3ff, 0xffb3e1, 0xfff2a8, 0x9fffb0, 0xd8b4ff][i % 5];
      const g = this.add.image(x, 492, 'glow').setScale(0.9).setBlendMode('ADD').setTint(tint).setAlpha(0.6);
      this.add.image(x, 502, 'flora', i % 2).setOrigin(0.5, 1).setScale(2).setTint(tint);
      this.tweens.add({ targets: g, alpha: 0.25, duration: 800 + i * 120, yoyo: true, repeat: -1 });
    }
    motes(this);
    this.add.particles(0, 0, 'leafp', {
      x: { min: 0, max: W },
      y: -10,
      lifespan: 9000,
      speedY: { min: 30, max: 60 },
      speedX: { min: -30, max: 10 },
      rotate: { start: 0, end: 360 },
      scale: 2,
      tint: [0xffb3e1, 0xffffff, 0xd8b4ff],
      alpha: 0.8,
      frequency: 260,
    });
    // feathers of light drift down: each one carries a word of the Custodi
    for (let i = 0; i < 4; i++) {
      const fx = 200 + i * 190;
      const f = this.add.image(fx, -20, 'feather').setScale(1.6).setAlpha(0.9);
      const fg = this.add.image(fx, -20, 'glow').setScale(0.9).setBlendMode('ADD').setTint(0xfff2c8).setAlpha(0.5);
      this.tweens.add({ targets: [f, fg], y: H + 20, duration: 14000 + i * 2500, delay: i * 3300, repeat: -1 });
      this.tweens.add({ targets: [f, fg], x: fx + 30, duration: 2100 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: f, angle: 25, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    // shooting stars
    this.time.addEvent({
      delay: 2400,
      loop: true,
      callback: () => {
        const x = 100 + Math.random() * 700;
        const y = 20 + Math.random() * 120;
        const st = this.add.image(x, y, 'streak').setScale(2, 9).setAngle(-60).setBlendMode('ADD').setTint(0xfff6d0);
        this.tweens.add({ targets: st, x: x + 220, y: y + 127, alpha: 0, duration: 700, ease: 'Quad.in', onComplete: () => st.destroy() });
      },
    });

    // half of the world is still dark: oil blobs creeping on the right, wrapped in a dark smoke
    const smoke = this.add.particles(0, 0, 'dot', {
      speedY: { min: -40, max: -15 },
      speedX: { min: -10, max: 10 },
      lifespan: 1400,
      scale: { start: 3, end: 0 },
      alpha: { start: 0.6, end: 0 },
      tint: [0x1a1422, 0x3a2a4a],
      emitting: false,
    });
    // all that pollutes is there: a bulldozer, a shadow, smoke clouds and a moth in the air, a plastic bag adrift
    const walkers: [string, number, number][] = [['melmoso', 590, 3], ['ombra', 660, 3], ['melmoso', 730, 3], ['ruspa', 838, 2], ['melmoso', 930, 3]];
    walkers.forEach(([key, x, sc], i) => {
      const m = this.add.sprite(x, 502, key).setScale(sc).setOrigin(0.5, 1);
      if (key === 'ruspa') this.tweens.add({ targets: m, x: x - 14, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      else this.tweens.add({ targets: m, y: 496, duration: 500 + i * 90, yoyo: true, repeat: -1 });
      this.time.addEvent({ delay: 160 + i * 30, loop: true, callback: () => smoke.emitParticleAt(m.x + (Math.random() - 0.5) * 40, m.y - 20) });
    });
    const fliers: [string, number, number][] = [['fumarola', 650, 380], ['tarma', 760, 330], ['fumarola', 890, 300], ['sacchetto', 700, 250]];
    fliers.forEach(([key, x, y], i) => {
      const m = this.add.sprite(x, y, key).setScale(3);
      this.tweens.add({ targets: m, y: y - 16, duration: 1300 + i * 260, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tweens.add({ targets: m, x: x - 40, duration: 4200 + i * 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    });
    if (this.textures.exists('hero')) {
      const g = this.add.image(250, 440, 'glow').setScale(3).setBlendMode('ADD').setTint(0x7ad7ff).setAlpha(0.5);
      const hero = this.add.sprite(250, 502, 'hero').setScale(4).setOrigin(0.5, 1);
      hero.play('hero-idle');
      this.tweens.add({ targets: g, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
      // magic rises around the hero
      this.add.particles(250, 500, 'spark', {
        x: { min: -44, max: 44 },
        speedY: { min: -90, max: -40 },
        lifespan: 1300,
        scale: { start: 1.6, end: 0 },
        tint: [0x9ff3ff, 0xd8b4ff, 0xfff2a8],
        blendMode: 'ADD',
        frequency: 70,
      });
    }
    const lumi = this.add.sprite(330, 360, 'lumi').setScale(3);
    lumi.play('lumi-fly');
    const lumiGlow = this.add.image(330, 360, 'glow').setScale(2.2).setBlendMode('ADD').setTint(0xfff2a8).setAlpha(0.7);
    this.tweens.add({ targets: [lumi, lumiGlow], y: 340, duration: 1200, yoyo: true, ease: 'Sine.inOut', repeat: -1 });
    this.add.image(0, 0, 'vignette').setOrigin(0).setScale(2);

    const title = txt(this, W / 2, 110, t('title'), 64, '#fff6d0', { fontFamily: TITLE_FONT, fontSize: '64px', align: 'center', strokeThickness: 10, stroke: '#2a1660' })
      .setOrigin(0.5)
      .setLineSpacing(-6);
    title.setPadding(28, 28, 28, 28); // room for the halo, or the text box cuts it
    title.setShadow(0, 0, '#9ff3ff', 18, true, true);
    this.tweens.add({ targets: title, y: 104, duration: 1800, yoyo: true, ease: 'Sine.inOut', repeat: -1 });
    txt(this, W / 2, 196, t('subtitle'), 22, '#c9b8ff').setOrigin(0.5);

    const hasHero = !!save.look;
    let y = 262;
    if (hasHero) {
      button(this, W / 2, y, 300, 50, t('continue'), () => this.go('Map'), 0x2fb6a6, 24);
      y += 62;
    }
    button(this, W / 2, y, 300, 50, t('newGame'), () => {
      this.go('Character', { fresh: true });
    }, 0x6a4fd8, 24);
    y += 62;
    if (hasHero) {
      button(this, W / 2, y, 300, 44, t('editHero'), () => this.go('Character', { edit: true }), 0x4a3a7a, 20);
      y += 56;
    }
    button(this, W / 2, y, 300, 44, t('language'), () => {
      save.lang = save.lang === 'it' ? 'en' : 'it';
      persist();
      this.scene.restart();
    }, 0x4a3a7a, 20);

    txt(this, W - 12, H - 10, `v1.1 (23) · ${H * RES}p`, 14, '#8f86b8').setOrigin(1, 1);
    this.input.once('pointerdown', () => sfx.unlock());
  }

  private go(key: string, data?: object): void {
    fadeTo(this, key, data);
  }

  /** One frame of the turning Earth. */
  private drawEarth(time: number): void {
    const ctx = this.earth.getContext();
    const img = ctx.createImageData(ER * 2 + 2, ER * 2 + 2);
    const hit = (list: [number, number, number, number][], lon: number, lat: number) =>
      list.some(([bl, bt, rl, rt]) => {
        let d = Math.abs(lon - bl) % (Math.PI * 2);
        if (d > Math.PI) d = Math.PI * 2 - d;
        return (d / rl) ** 2 + ((lat - bt) / rt) ** 2 < 1;
      });
    const TAU = Math.PI * 2;
    for (let y = 0; y <= ER * 2; y++)
      for (let x = 0; x <= ER * 2; x++) {
        const dx = (x - ER) / ER;
        const dy = (y - ER) / ER;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const lat = Math.asin(dy);
        const lon0 = Math.asin(Math.max(-1, Math.min(1, dx / Math.cos(lat))));
        const lon = (((lon0 + time * 0.25) % TAU) + TAU) % TAU;
        const lonC = (((lon0 + time * 0.38) % TAU) + TAU) % TAU;
        const ice = Math.abs(lat) > 1.2;
        const isLand = hit(this.land, lon, lat);
        let [r, g, b] = ice ? [234, 244, 255] : isLand ? [74, 176, 90] : [58, 122, 216];
        if (isLand && !ice && (x * 3 + y * 5) % 7 === 0) [r, g, b] = [110, 196, 100];
        if (hit(this.clouds, lonC, lat)) [r, g, b] = [240, 246, 255];
        // light from the upper left; the night side keeps a few lights of home
        const shade = (dx + dy) / 1.6;
        const k = shade > 0.55 ? 0.4 : shade > 0.25 ? 0.68 : shade < -0.6 ? 1.18 : 1;
        r *= k; g *= k; b = b * k + (k < 1 ? 14 : 0);
        if (shade > 0.55 && isLand && !ice && Math.floor(lon * 9) % 3 === 0 && Math.floor(lat * 11) % 2 === 0) [r, g, b] = [255, 226, 122];
        if (d2 > 0.9 && shade < 0.2) { r = r * 0.7 + 60; g = g * 0.7 + 70; b = b * 0.7 + 76; } // thin bright air on the lit rim
        const i = (y * (ER * 2 + 2) + x) * 4;
        img.data[i] = Math.min(255, r);
        img.data[i + 1] = Math.min(255, g);
        img.data[i + 2] = Math.min(255, b);
        img.data[i + 3] = 255;
      }
    ctx.putImageData(img, 0, 0);
    this.earth.refresh();
  }

  /** A veil of dark that grows from the middle of the picture to the right edge; `down` says how much of it each row takes. */
  private gloom(key: string, color: number, max: number, down: (y: number) => number): void {
    if (this.textures.exists(key)) return;
    const tex = this.textures.createCanvas(key, W / 2, H / 2)!;
    const ctx = tex.getContext();
    const img = ctx.createImageData(W / 2, H / 2);
    for (let y = 0; y < H / 2; y++)
      for (let x = 0; x < W / 2; x++) {
        const k = Math.min(1, Math.max(0, (x - 190) / 210));
        const i = (y * (W / 2) + x) * 4;
        img.data[i] = color >> 16;
        img.data[i + 1] = (color >> 8) & 255;
        img.data[i + 2] = color & 255;
        img.data[i + 3] = 255 * max * k * k * (3 - 2 * k) * down(y);
      }
    ctx.putImageData(img, 0, 0);
    tex.refresh();
  }

  update(_t: number, dt: number): void {
    this.far.tilePositionX += dt * 0.004;
    this.mid.tilePositionX += dt * 0.012;
    this.fog.tilePositionX += dt * 0.02;
    const now = this.time.now / 1000;
    // redrawn about 12 times a second: enough for a slow spin
    if (Math.floor(now * 12) !== this.earthAt) {
      this.earthAt = Math.floor(now * 12);
      this.drawEarth(now);
    }
    this.orbit.forEach((o, i) => {
      const a = now * 0.5 + (i * Math.PI * 2) / this.orbit.length;
      // a tilted orbit: the orbs pass in front of the Earth and behind it
      o.setPosition(800 + Math.cos(a) * 140, 150 + Math.sin(a) * 38).setAlpha(Math.sin(a) > 0 ? 1 : 0.35);
    });
  }
}
