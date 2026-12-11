import Phaser from 'phaser';
import { generateAll } from '../gfx/sprites';
import { buildCharacterSheet, randomLook, shadowPalette } from '../gfx/character';
import { rng } from '../gfx/pixel';
import { save } from '../state';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create(): void {
    generateAll(this);
    buildCharacterSheet(this, 'ombra', { ...randomLook(rng(5)), accessory: 0 }, shadowPalette());
    const loop = (key: string, rate: number) =>
      this.anims.create({ key: `${key}-loop`, frames: this.anims.generateFrameNumbers(key, {}), frameRate: rate, repeat: -1 });
    this.anims.create({ key: 'lumi-fly', frames: this.anims.generateFrameNumbers('lumi', {}), frameRate: 8, repeat: -1 });
    loop('melmoso', 5);
    loop('fumarola', 4);
    loop('tarma', 12);
    loop('boss', 3);
    loop('exit', 2);
    if (save.look) buildCharacterSheet(this, 'hero', save.look);
    this.scene.start('Splash');
  }
}
