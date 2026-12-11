import { world } from './state';

/** What each great polluter leaves behind when it turns back into what it was: a gift, yours for good. */
export const GIFTS: Record<string, string> = { granruspa: 'acorn', boss: 'drop', occhio: 'plume', nuberottami: 'star' };

const TOP = 12;
/** The hero's level: it grows with the light gathered by healing (the same points shown on screen). */
export function levelOf(xp: number): number {
  return Math.min(TOP, 1 + Math.floor(Math.sqrt(xp / 400)));
}
/** The light needed to reach a level. */
export function xpFor(level: number): number {
  return 400 * (level - 1) ** 2;
}
export function heroLevel(): number {
  return levelOf(world().xp ?? 0);
}
export function hasGift(id: string): boolean {
  return !!world().gifts?.includes(id);
}
/** Hearts: three, one for each great one healed (a place saved), one for each heart of light found, two from the Star. */
export function heroHearts(): number {
  const w = world();
  const healed = w.flags.filter((f) => f.startsWith('greatok:')).length;
  return Math.min(12, 3 + healed + w.items.filter((i) => i.startsWith('heart')).length + (hasGift('star') ? 2 : 0));
}
/** What a new level brings, as i18n keys. */
export function levelPerks(level: number): string[] {
  const out = ['lvFlow'];
  if ((level - 1) % 4 === 0) out.push('lvMight');
  return out;
}
