import { save } from './state';

/** Virtual buttons pressed on the touch screen. The Level scene merges them with the keyboard. */
export const pad = {
  left: false,
  right: false,
  jump: false,
  down: false, // the carpet goes down
  fire: false,
  aim: false, // a finger slid up on a magic button: the Spark goes up at a slant
  talk: false,
  cycle: false, // spell wheel
  carpet: false,
  morph: false, // take the shape of an animal you freed, or your own again
};

export type PadKey = keyof typeof pad;

export function releaseAll(): void {
  (Object.keys(pad) as PadKey[]).forEach((k) => (pad[k] = false));
}

/** The device the player used last: key hints are shown for it. */
export type Device = 'keyboard' | 'gamepad' | 'touch';
export let lastDevice: Device = 'ontouchstart' in window ? 'touch' : 'keyboard';

export function setDevice(d: Device): void {
  lastDevice = d;
}

// real key presses mean keyboard; the gamepad module marks its own synthetic events
window.addEventListener('keydown', (e) => {
  if (!(e as KeyboardEvent & { fromGamepad?: boolean }).fromGamepad) lastDevice = 'keyboard';
});
window.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') lastDevice = 'touch';
});

/** Key names for each action, per device. Words are translated by the caller (see i18n keyLabel). */
export const KEYS: Record<Device, Record<string, string>> = {
  keyboard: {
    left: '←',
    right: '→',
    up: '↑',
    down: '↓',
    jump: 'SPACE',
    fire: 'X',
    aim: 'Shift',
    talk: 'E',
    carpet: 'C',
    morph: 'F',
    cycle: 'Q',
    pause: 'Esc',
    help: 'H',
  },
  gamepad: {
    left: '◀',
    right: '▶',
    up: '▲',
    down: '▼',
    jump: 'A',
    fire: 'X',
    aim: '▲',
    talk: 'A',
    carpet: 'X',
    morph: 'RB',
    cycle: 'LB',
    pause: 'Start',
    help: 'Select',
  },
  touch: {
    left: '◀',
    right: '▶',
    up: '⤒',
    down: '▼',
    jump: '⤒',
    fire: '✦',
    aim: '✦',
    talk: '💬',
    carpet: '≋',
    morph: '🐾',
    cycle: '⟳',
    pause: '⏸',
    help: '?',
  },
};

/** The key that casts the spell in slot `i` of the bar on a device ('' where it has none). */
export function slotKey(i: number, device: Device = lastDevice): string {
  if (device === 'keyboard') return i < 9 ? String(i + 1) : i === 9 ? '0' : '';
  if (device === 'gamepad') return ['', '', '', 'R▲', 'R▶', 'R▼', 'R◀', 'L3', 'R3'][i] ?? '';
  return '';
}

/** The screen can be touched (or ?touch is in the address, to try the buttons on a computer). */
export const HAS_TOUCH = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || location.search.includes('touch');

/**
 * Whether the on-screen buttons are shown now. In auto they go away as soon as a controller or a keyboard is used
 * and come back at the first touch of the screen.
 */
export function touchControls(): boolean {
  const mode = save.touchUi ?? 'auto';
  return HAS_TOUCH && (mode === 'on' || (mode === 'auto' && lastDevice === 'touch'));
}
