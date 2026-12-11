/**
 * Vibration: the controller rumbles when a controller is in use, the phone or tablet vibrates when it is played
 * by touch (Capacitor Haptics in the app, navigator.vibrate in a browser that has it). A keyboard feels nothing.
 * Off with save.rumbleOff (pause menu).
 */
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { save } from './state';
import { lastDevice } from './input';

let until = 0;
let felt = 0;

/** A jolt: strength 0..1, length in ms. A weaker one while a stronger one is still felt is left out. */
export function rumbleNow(strength: number, ms: number): void {
  if (save.rumbleOff || strength <= 0) return;
  const now = performance.now();
  if (now < until && strength <= felt) return;
  until = now + ms;
  felt = Math.min(1, strength);
  if (lastDevice === 'gamepad') {
    for (const p of navigator.getGamepads ? navigator.getGamepads() : []) {
      const act = (p as (Gamepad & { vibrationActuator?: { playEffect?: (t: string, o: object) => Promise<unknown> } }) | null)?.vibrationActuator;
      act?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: felt, weakMagnitude: Math.min(1, felt * 1.3) })?.catch(() => {});
    }
  } else if (lastDevice === 'touch') {
    // a strong, long one is a real buzz; the others are taps, which iPhones make much finer
    const go = felt >= 0.8 && ms >= 250 ? Haptics.vibrate({ duration: ms }) : Haptics.impact({ style: felt >= 0.6 ? ImpactStyle.Heavy : felt >= 0.3 ? ImpactStyle.Medium : ImpactStyle.Light });
    go.catch(() => {});
  }
}
