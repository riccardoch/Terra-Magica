import type { AnimalKey } from './gfx/animals';
import { world } from './state';

/**
 * The shapes you can take: an animal you freed lets you become one of its kind, and move as it moves.
 * dig: it burrows through soft earth and slips into low tunnels. leap: it jumps much higher.
 * fly: it beats its wings in mid-air and glides down. swim: it needs no air underwater and swims fast.
 * climb: it clings to walls and jumps off them.
 */
export type Way = 'dig' | 'leap' | 'fly' | 'swim' | 'climb';
export const WAYS: Way[] = ['dig', 'leap', 'fly', 'swim', 'climb'];
export const WAY_OF: Partial<Record<AnimalKey, Way>> = {
  mole: 'dig', marmot: 'dig', fennec: 'dig', beaver: 'dig', crab: 'dig',
  frog: 'leap', ibex: 'leap', arcticfox: 'leap', wolf: 'leap', deer: 'leap', horse: 'leap', giraffe: 'leap',
  parrot: 'fly', heron: 'fly', swift: 'fly', eagle: 'fly', kingfisher: 'fly', owl: 'fly', stork: 'fly', flamingo: 'fly', bees: 'fly',
  turtle: 'swim', dolphin: 'swim', seal: 'swim', beluga: 'swim', manta: 'swim', clownfish: 'swim', octopus: 'swim', polarbear: 'swim',
  sloth: 'climb', orangutan: 'climb', salamander: 'climb',
};

/** The shapes open to you, one animal for each way of moving: the last one freed of its kind. */
export function forms(): AnimalKey[] {
  const freed = (world().forms ?? []) as AnimalKey[];
  const out: AnimalKey[] = [];
  for (const way of WAYS) {
    const k = [...freed].reverse().find((a) => WAY_OF[a] === way);
    if (k) out.push(k);
  }
  return out;
}

/** What a freed animal asks for before it teaches its shape. Always something that grows: nothing is hunted. */
export const FOODS = ['berry', 'leaf', 'alga', 'nectar', 'root', 'seed'] as const;
export type Food = (typeof FOODS)[number];
const FOOD_BY: Record<Exclude<Food, 'berry'>, AnimalKey[]> = {
  leaf: ['sloth', 'giraffe', 'deer', 'ibex', 'horse', 'beaver', 'orangutan'],
  alga: ['turtle', 'manta', 'clownfish', 'octopus', 'crab', 'dolphin', 'seal', 'beluga', 'polarbear', 'flamingo', 'heron', 'kingfisher', 'stork'],
  nectar: ['bees'],
  root: ['mole', 'marmot', 'fennec'],
  seed: ['parrot', 'swift', 'owl', 'eagle'],
};
export function foodOf(a: AnimalKey): Food {
  return (Object.keys(FOOD_BY) as Exclude<Food, 'berry'>[]).find((f) => FOOD_BY[f].includes(a)) ?? 'berry';
}

/**
 * Where each animal is at home, as indexes of THEMES. An animal that joined you comes along from place to place
 * only where the land is its own: a turtle follows you to the marsh and the sea, never to the mountain.
 */
const HABITAT: Partial<Record<AnimalKey, number[]>> = {
  turtle: [0, 8, 10, 6, 11], heron: [0, 8, 10], mole: [0, 7, 14, 15], frog: [0, 8, 7],
  parrot: [7, 0, 10], orangutan: [7, 0], sloth: [7], flamingo: [8, 10, 0], beaver: [8, 0, 14],
  bees: [1, 0, 7, 4, 14, 12], swift: [1, 12, 14, 4, 0], owl: [1, 12, 7], fennec: [4], giraffe: [4], deer: [4, 7, 14],
  polarbear: [9], arcticfox: [9, 14], beluga: [9, 6], seal: [6, 9, 10], crab: [10, 6, 11, 1], kingfisher: [10, 0, 8],
  dolphin: [6, 11, 10], clownfish: [11, 6], manta: [11, 6], octopus: [11, 6], ibex: [14], marmot: [14, 15], eagle: [14, 4],
  salamander: [15, 0, 8], wolf: [12, 14, 7], horse: [12, 4], stork: [12, 8, 1],
};

/** The animals that come with you into a place of this theme: at most three, a different way of moving each where they can. */
export function visitors(theme: number, local: string[]): AnimalKey[] {
  const at = ((world().forms ?? []) as AnimalKey[]).filter((k) => !local.includes(k) && HABITAT[k]?.includes(theme)).reverse();
  const out: AnimalKey[] = [];
  for (const k of at) if (out.length < 3 && !out.some((o) => WAY_OF[o] === WAY_OF[k])) out.push(k);
  for (const k of at) if (out.length < 3 && !out.includes(k)) out.push(k);
  return out;
}
