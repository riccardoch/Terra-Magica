import Phaser from 'phaser';
import { t } from '../i18n';
import { txt, TITLE_FONT, motes, W } from '../ui';

/** Who made the game: shown in the opening cards. */
const AUTHOR = 'Riccardo';

/** The opening cards, before the title: who made the game, then two lines that set the mood. A tap moves on. */
export class SplashScene extends Phaser.Scene {
  private card?: Phaser.GameObjects.Container;
  private step = 0;
  private wait?: Phaser.Time.TimerEvent;

  constructor() {
    super('Splash');
  }

  create(): void {
    this.step = 0;
    this.card = undefined;
    this.cameras.main.setBackgroundColor(0x0b0a1a);
    motes(this);
    this.input.on('pointerdown', () => this.next());
    this.input.keyboard?.on('keydown', () => this.next());
    this.next();
  }

  private cards(): Phaser.GameObjects.GameObject[][] {
    const big = (y: number, s: string, size: number, color: string) => txt(this, W / 2, y, s, size, color, { fontFamily: TITLE_FONT, align: 'center' }).setOrigin(0.5);
    const lumi = this.add.sprite(W / 2, 170, 'lumi').play('lumi-fly').setScale(4);
    const glow = this.add.image(W / 2, 170, 'glow').setBlendMode('ADD').setTint(0xfff2a8).setScale(4).setAlpha(0.6);
    this.tweens.add({ targets: [lumi, glow], y: 162, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return [
      [glow, lumi, big(262, t('splashBy'), 24, '#c9b8ff'), big(312, AUTHOR, 48, '#fff6d0'), big(380, t('splashNote'), 20, '#8f86b8')],
      [big(230, t('splash1'), 34, '#fff6d0'), big(300, t('splash2'), 34, '#9ff3ff')],
    ];
  }

  private next(): void {
    this.wait?.remove();
    const old = this.card;
    if (old) this.tweens.add({ targets: old, alpha: 0, duration: 350, onComplete: () => old.destroy() });
    this.card = undefined;
    if (this.step >= 2) {
      this.input.removeAllListeners();
      this.input.keyboard?.removeAllListeners();
      this.time.delayedCall(old ? 380 : 0, () => this.scene.start('Title'));
      return;
    }
    const all = this.cards();
    all[1 - this.step].forEach((o) => o.destroy());
    const c = this.add.container(0, 0, all[this.step]).setAlpha(0);
    this.card = c;
    this.step++;
    this.tweens.add({ targets: c, alpha: 1, duration: 600, delay: old ? 350 : 150 });
    this.wait = this.time.delayedCall(3600, () => this.next());
  }
}
