import type { LevelDef } from './data';

/** The great one of each place that had none written into its map: which it is, whether it lives in the sea, and the room it needs above the ground. */
export const GREAT_OF: Record<number, { kind: string; sea?: boolean; high?: number }> = {
  0: { kind: 'chiazza' },
  2: { kind: 'idrovora' },
  4: { kind: 'arsura' },
  5: { kind: 'trivella' },
  7: { kind: 'isola', sea: true },
  8: { kind: 'pallore', sea: true },
  9: { kind: 'silenzio' },
  11: { kind: 'frana' },
  12: { kind: 'groviglio', high: 4 },
};

/**
 * Finds the ground of a place's great one: the widest bare, level stretch with open air above it, as near the
 * way out as there is one (under the sea: open water near its far end). Nothing in the map is moved or
 * rewritten, so everything the world remembers of a place keeps its number.
 */
export function placeGreat(def: LevelDef): LevelDef {
  const g = GREAT_OF[def.id];
  if (!g) return def;
  const rows = def.rows;
  const H = rows.length;
  const W = rows[0].length;
  const at = (x: number, y: number) => (y < 0 ? ' ' : y >= H || x < 0 || x >= W ? '#' : rows[y][x]);
  const find = (ch: string): [number, number] | undefined => {
    for (let y = 0; y < H; y++) {
      const x = rows[y].indexOf(ch);
      if (x >= 0) return [x, y];
    }
    return undefined;
  };
  const P = find('P') ?? [0, 0];
  const E = find('E') ?? [P[0] > W / 2 ? 8 : W - 9, P[1]];
  const inRange = (x: number, rs?: [number, number, ...unknown[]][]) => !!rs?.some(([a, b]) => x >= a - 2 && x <= b + 2);
  const far = (x: number, y: number) => Math.abs(x - E[0]) + 2 * Math.abs(y - E[1]);
  let best: { x: number; y: number; d: number } | undefined;
  // lights, lanterns and the small ones may share its ground; people, gates, animals and passages may not
  const clear = (x: number, y: number) => ' *CLmqsftnXy'.includes(at(x, y));
  const open = (x: number, y: number, w: number, up: number, down: number) => {
    for (let dx = -w; dx <= w; dx++) for (let dy = -up; dy <= down; dy++) if (!clear(x + dx, y + dy)) return false;
    return true;
  };
  const take = (x: number, y: number, bonus = 0) => {
    const d = far(x, y) - bonus;
    if (Math.abs(x - P[0]) + Math.abs(y - P[1]) > 30 && (!best || d < best.d)) best = { x, y, d };
  };
  let wet = false;
  // the sea's row is written for a map twenty rows high: taller maps grow upwards
  const seaTop = def.sea ? def.sea[2] + H - 20 : 0;
  if (g.sea && def.sea) {
    const [a, b] = def.sea;
    const top = seaTop;
    // deep open water; or, where the sea is shallow, the open surface
    for (let x = a + 9; x <= b - 9; x++) for (let y = top + 4; y < H - 3; y++) if (open(x, y, 8, 3, 3)) take(x, y);
    wet = !!best;
    if (!best) for (let x = a + 9; x <= b - 9; x++) if (open(x, top - 1, 8, 6, 1)) take(x, top - 1);
  }
  const high = g.high ?? 7;
  if (!best)
    for (let y = 2; y < H - 1; y++) {
      let run = 0;
      for (let x = 0; x <= W; x++) {
        let ok = x < W && at(x, y + 1) === '#' && !inRange(x, def.bog) && !inRange(x, def.trials) && !(def.sea && x >= def.sea[0] - 1 && x <= def.sea[1] + 1 && y >= seaTop - 1);
        for (let k = 0; k < high && ok; k++) ok = clear(x, y - k);
        if (ok) {
          run++;
          continue;
        }
        if (run >= 12) {
          // within a long plain, the end nearest the way out (but not on top of it)
          const lo = x - run + 6;
          const hi = x - 6;
          const cx = Math.round(Math.min(hi, Math.max(lo, E[0])));
          if (Math.abs(cx - E[0]) >= 8) take(cx, y, run >= 18 ? 12 : 0);
        }
        run = 0;
      }
    }
  if (!best) return def;
  // a lantern at the edge of its ground: a long way back would only be walking (the Level leaves it out at the hardest)
  const lx = best.x - 6;
  const lit = !wet && at(lx, best.y) === ' ' && at(lx, best.y + 1) === '#';
  const out = lit ? rows.map((r, y) => (y === best!.y ? r.slice(0, lx) + 'C' + r.slice(lx + 1) : r)) : rows;
  return { ...def, rows: out, great: { kind: g.kind, x: best.x, y: best.y, wet } };
}
