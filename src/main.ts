import Phaser from 'phaser';
import '@fontsource/vt323/400.css';
import { BootScene } from './scenes/Boot';
import { TitleScene } from './scenes/Title';
import { SplashScene } from './scenes/Splash';
import { CharacterScene } from './scenes/CharacterCreate';
import { StoryScene } from './scenes/Story';
import { DawnScene } from './scenes/Dawn';
import { MapScene } from './scenes/Map';
import { LevelScene } from './scenes/Level';
import { UIScene } from './scenes/UI';
import { W, H, RES, fitCamera, resTrying, resOk } from './ui';
import { pollGamepads } from './gamepad';

// Pixelify Sans draws the "fi"/"fl" ligatures as odd glyphs ("fiori" reads "Aori"):
// a zero-width non-joiner after every f keeps the letters apart in all game texts.
const setText = Phaser.GameObjects.Text.prototype.setText;
Phaser.GameObjects.Text.prototype.setText = function (this: Phaser.GameObjects.Text, value: string | string[]) {
  const fix = (v: string) => String(v).replace(/f(?=[il])/g, 'f\u200c');
  return setText.call(this, Array.isArray(value) ? value.map(fix) : fix(value));
};

async function start(): Promise<void> {
  // the pixel font must be ready before the first text is drawn
  try {
    await document.fonts.load('20px "VT323"');
  } catch {
    /* fall back to the system font */
  }
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: W * RES,
    height: H * RES,
    backgroundColor: '#0b0a1a',
    pixelArt: true,
    roundPixels: true,
    antialiasGL: false, // no multisampling: on a canvas this fine it only costs memory
    powerPreference: 'high-performance',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { activePointers: 4 },
    dom: { createContainer: true }, // for the name field in character creation
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 950 }, debug: false } },
    scene: [BootScene, SplashScene, TitleScene, CharacterScene, StoryScene, MapScene, LevelScene, UIScene, DawnScene],
  });
  game.events.on('prestep', pollGamepads);
  // the canvas is finer than the game's own pixels: scaled to the screen smoothly, every pixel keeps the same size
  if (RES > 1) game.canvas.style.imageRendering = 'auto';
  // each start of a scene must reach two seconds of drawing; leaving the app on purpose is not a failure
  let drawn = 0;
  const trying = () => ((drawn = 0), resTrying());
  if (RES > 1) {
    trying();
    game.events.on('postrender', () => ++drawn === 120 && resOk());
    document.addEventListener('visibilitychange', () => document.hidden && resOk());
    window.addEventListener('pagehide', resOk);
  }
  game.events.once('ready', () => {
    for (const s of game.scene.scenes) {
      s.events.on('start', () => fitCamera(s));
      if (RES > 1 && s.scene.key !== 'UI') s.events.on('start', trying);
      if (s.cameras?.main) fitCamera(s);
    }
  });
  if (import.meta.env.DEV) (window as unknown as { game: Phaser.Game }).game = game;
}

void start();
