/**
 * Gamepad / joystick support.
 * Each pad button is translated into the keyboard key that already does the same thing,
 * so every scene (menus, dialogues, pause, levels) works with a controller for free.
 * Standard mapping: d-pad or left stick = arrows, A = jump / confirm (and talk where the speech bubble shows),
 * X or RT, Y and B = three magic buttons (each casts the spell put on it with the wheel), RB = animal shape,
 * LB or LT = spell wheel, Start = pause, Select = controls.
 * Right stick up, right, down, left = spells 4-7 of the bar, L3 and R3 = 8 and 9.
 */
import { setDevice } from './input';

const KEYS: Record<string, [string, number]> = {
  left: ['ArrowLeft', 37],
  right: ['ArrowRight', 39],
  up: ['ArrowUp', 38],
  down: ['ArrowDown', 40],
  a: [' ', 32],
  x: ['x', 88],
  y: ['v', 86],
  b: ['b', 66],
  lb: ['q', 81],
  rb: ['f', 70],
  start: ['Escape', 27],
  select: ['h', 72],
  s1: ['4', 52],
  s2: ['5', 53],
  s3: ['6', 54],
  s4: ['7', 55],
  s5: ['8', 56],
  s6: ['9', 57],
};

const held: Record<string, boolean> = {};

/** Position of the left stick, for aiming in the spell wheel. */
export const stick = { x: 0, y: 0 };

function send(type: 'keydown' | 'keyup', name: string): void {
  const [key, code] = KEYS[name];
  const ev = new KeyboardEvent(type, { key, bubbles: true, cancelable: true });
  // Phaser reads the legacy keyCode, which a synthetic event does not set by itself
  Object.defineProperty(ev, 'keyCode', { get: () => code });
  Object.defineProperty(ev, 'which', { get: () => code });
  Object.defineProperty(ev, 'fromGamepad', { get: () => true });
  window.dispatchEvent(ev);
}

function set(name: string, down: boolean): void {
  if (!!held[name] === down) return;
  held[name] = down;
  if (down) setDevice('gamepad');
  send(down ? 'keydown' : 'keyup', name);
}

/** Call once per frame. */
export function pollGamepads(): void {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  const state: Record<string, boolean> = {};
  stick.x = 0;
  stick.y = 0;
  for (const p of pads) {
    if (!p) continue;
    if (Math.hypot(p.axes[0] ?? 0, p.axes[1] ?? 0) > Math.hypot(stick.x, stick.y)) {
      stick.x = p.axes[0] ?? 0;
      stick.y = p.axes[1] ?? 0;
    }
    const b = (i: number) => !!p.buttons[i]?.pressed;
    const ax = p.axes[0] ?? 0;
    const ay = p.axes[1] ?? 0;
    state.left ||= b(14) || ax < -0.5;
    state.right ||= b(15) || ax > 0.5;
    // the stick needs a firmer push upward, so walking does not make the hero jump by mistake
    state.up ||= b(12) || ay < -0.75;
    state.down ||= b(13) || ay > 0.75;
    state.a ||= b(0);
    state.x ||= b(2) || b(7);
    state.y ||= b(3);
    state.rb ||= b(5);
    state.b ||= b(1);
    state.lb ||= b(4) || b(6);
    state.start ||= b(9);
    state.select ||= b(8);
    const rx = p.axes[2] ?? 0;
    const ry = p.axes[3] ?? 0;
    // one direction at a time: the stronger axis wins
    const side = Math.abs(rx) > Math.abs(ry);
    state.s1 ||= !side && ry < -0.7;
    state.s2 ||= side && rx > 0.7;
    state.s3 ||= !side && ry > 0.7;
    state.s4 ||= side && rx < -0.7;
    state.s5 ||= b(10);
    state.s6 ||= b(11);
  }
  for (const name of Object.keys(KEYS)) set(name, !!state[name]);
}
