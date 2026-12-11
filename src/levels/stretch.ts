import type { LevelDef } from './data';
import { WAY_OF, type Way } from '../forms';

/** A small fixed random source: a place must come out the same every time. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Makes a place longer. Where the land runs plain (the same bare column twice), it is cut and a new stretch is
 * let in: the same land carried on, at every height it has there, with things to get past on each walkable
 * level: a pool to jump, a rock to climb, a pit, something that pollutes, a light to collect. Every obstacle
 * can be passed both ways with a plain jump (a step of three cells at most, a pool of four), so a longer
 * place never needs a spell the shorter one did not. Everything the level names by column moves along.
 */
export function stretch(def: LevelDef, cuts: number, len0: number): LevelDef {
  let len = len0;
  const r = rng(def.id * 2654435761 + 97);
  let rows = def.rows.map((row) => row.split(''));
  const H = rows.length;
  const W = rows[0].length;
  const col = (x: number) => rows.map((row) => row[x]).join('');
  const pure = (x: number) => x >= 0 && x < W && !/[^# ]/.test(col(x));
  const inRange = (x: number, rs?: [number, number, ...unknown[]][]) => !!rs?.some(([a, b]) => x >= a - 1 && x <= b + 1);
  // where not to cut: near where you arrive or leave, near a gate, and anywhere in a boss's ground
  const keep: [number, number][] = [];
  for (let x = 0; x < W; x++) {
    const c = col(x);
    if (/[BU]/.test(c)) keep.push([x, 40]);
    else if (/[PEG1-9QT]/.test(c)) keep.push([x, 7]);
  }
  const ok = (x: number) =>
    [0, 1].every((d) => pure(x + d) && col(x + d) === col(x)) &&
    keep.every(([k, d]) => Math.abs(k - x) > d) &&
    open(x) &&
    !inRange(x, def.bog) &&
    !inRange(x, def.heat) &&
    !inRange(x, def.space) &&
    !inRange(x, def.fixed) &&
    surfaces(x).length > 0;
  // never where the cut would pull two ledges apart: no row of air here may have something to stand on, or a wall,
  // within six cells on both sides (the gap between two platforms, a well, a hollow)
  const hard = (x: number, y: number) => x >= 0 && x < W && '#=_Hwzu~'.includes(rows[y][x]);
  // (ledges a few rows apart count too: only rows where this column is air are looked at, so its own ground does not)
  const near = (x: number, y: number, dir: number) =>
    [1, 2, 3, 4, 5, 6].some((k) => [-3, -2, -1, 0, 1, 2, 3].some((dy) => y + dy >= 0 && y + dy < H && rows[y + dy][x] === ' ' && hard(x + dir * k, y + dy)));
  const open = (x: number) => rows.every((row, y) => row[x] !== ' ' || !(near(x, y, -1) && near(x + 1, y, 1)));
  /** The walkable levels of a column: [row you stand in, free cells above it, solid cells under it]. */
  function surfaces(x: number): [number, number, number][] {
    const out: [number, number, number][] = [];
    for (let y = 1; y < H - 1; y++) {
      if (rows[y][x] !== ' ' || rows[y + 1][x] !== '#') continue;
      let up = 0;
      while (y - up - 1 >= 0 && rows[y - up - 1][x] === ' ' && up < 9) up++;
      let down = 0;
      while (y + 1 + down < H && rows[y + 1 + down][x] === '#') down++;
      if (up >= 2) out.push([y, up, down]);
    }
    return out;
  }
  const cand: number[] = [];
  for (let x = 4; x < W - 4; x++) if (ok(x)) cand.push(x);
  const chosen: number[] = [];
  for (let i = 0; i < cuts; i++) {
    const want = (W * (i + 1)) / (cuts + 1);
    const best = cand.filter((x) => chosen.every((c) => Math.abs(c - x) > 12)).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0];
    if (best !== undefined) chosen.push(best);
  }

  // Trials for the shapes of animals. One is essential: past the first animal you meet here that can teach a way
  // of moving, the road is closed to anyone who does not move that way (a gorge for wings, a wall of soft earth
  // for diggers, a cliff for leapers and climbers). Two more are extras: lights only that way of moving reaches.
  type Kind = Exclude<Way, 'swim'>;
  const roomiest = (ss: [number, number, number][]) => [...ss].sort((a, b) => b[1] - a[1])[0];
  const trials: { x: number; kind: Kind; ess: boolean }[] = [];
  if (def.id !== 0 && !def.space) {
    const find = (ch: string) => {
      for (let x = 0; x < W; x++) if (col(x).includes(ch)) return x;
      return -1;
    };
    const aCols: number[] = [];
    for (let x = 0; x < W; x++) if (col(x).includes('A')) aCols.push(x);
    const pCol = find('P');
    const eCol = find('E') >= 0 ? find('E') : pCol > W / 2 ? 0 : W - 1;
    const dir = eCol > pCol ? 1 : -1;
    const dry = (x: number) => !def.sea || x < def.sea[0] - 2 || x > def.sea[1] + 2;
    const free = (x: number) => dry(x) && [...chosen, ...trials.map((t) => t.x)].every((c) => Math.abs(c - x) > 4);
    const fits = (x: number, kind: Kind, ess: boolean) => {
      const ss = surfaces(x);
      if (!ss.length) return false;
      const up = roomiest(ss)[1];
      if (ess) return kind === 'fly' || kind === 'dig' || (ss.length === 1 && up >= 9);
      return up >= (kind === 'dig' ? 4 : kind === 'leap' ? 7 : 9);
    };
    const order = aCols
      .map((c, i) => ({ c, way: def.animals?.[i] && WAY_OF[def.animals[i].key] }))
      .filter((a): a is { c: number; way: Kind } => !!a.way && a.way !== 'swim')
      .sort((a, b) => dir * (a.c - b.c));
    const first = order[0];
    if (first) {
      const xs = cand.filter((x) => dir * (x - first.c) > 6 && dir * (eCol - x) > 10 && free(x) && fits(x, first.way, true)).sort((a, b) => dir * (a - b));
      if (xs.length) trials.push({ x: xs[0], kind: first.way, ess: true });
    }
    const all4: Kind[] = ['dig', 'leap', 'fly', 'climb'];
    const pref = [...order.slice(1).map((a) => a.way), ...all4.slice(def.id % 4), ...all4.slice(0, def.id % 4)].filter((k, i, a) => a.indexOf(k) === i && k !== trials[0]?.kind);
    let made = 0;
    for (const kind of pref) {
      if (made >= 2) break;
      const xs = cand.filter((x) => free(x) && fits(x, kind, false));
      const x = xs[Math.floor(xs.length * (made ? 0.7 : 0.3))];
      if (x === undefined) continue;
      trials.push({ x, kind, ess: false });
      made++;
    }
  }
  const cutsAll: { x: number; kind?: Kind; ess?: boolean }[] = [...chosen.map((x) => ({ x })), ...trials];
  cutsAll.sort((a, b) => b.x - a.x); // from the right, so the columns still to cut keep their numbers

  const all = def.rows.join('');
  const pools = all.includes('~');
  const flier = ['f', 'q', 't', 's'].find((c) => all.includes(c));
  const windy = (x: number) => inRange(x, def.wind);
  const wet = (y: number) => !!def.sea && y >= def.sea[2];
  const out: LevelDef = { ...def };
  const movePoint = <T extends unknown[]>(p: T | undefined, i: number, x: number): T | undefined => (p && (p[i] as number) > x ? (p.map((v, k) => (k === i ? (v as number) + len : v)) as T) : p);
  const moveRange = <T extends unknown[]>(p: T, x: number): T => ((p[0] as number) > x ? (p.map((v, k) => (k < 2 ? (v as number) + len : v)) as T) : (p[1] as number) > x ? (p.map((v, k) => (k === 1 ? (v as number) + len : v)) as T) : p);

  cutsAll.forEach(({ x, kind, ess }, n) => {
    len = kind ? 22 : len0;
    const base = rows.map((row) => row[x]);
    const part = base.map((c) => Array<string>(len).fill(c));
    const set = (lx: number, y: number, ch: string) => {
      if (y >= 0 && y < H && lx >= 0 && lx < len) part[y][lx] = ch;
    };
    let lit = false;
    let bigHere = false;
    if (kind) {
      const ss = surfaces(x);
      const top = roomiest(ss)[0];
      const mid = Math.floor(len / 2);
      if (ess) {
        // a lantern on each side: whoever falls or turns back starts again close by
        for (const [y] of ss) {
          set(1, y, 'C');
          set(len - 2, y, 'C');
        }
        if (kind === 'fly') {
          for (let lx = 4; lx <= 17; lx++) for (let y = 0; y < H; y++) part[y][lx] = ' ';
        } else if (kind === 'dig') {
          for (let lx = mid - 1; lx <= mid + 1; lx++) for (let y = 0; y < H; y++) part[y][lx] = ss.some(([sy]) => sy === y) ? 'd' : '#';
        } else {
          for (let lx = mid - 1; lx <= mid + 1; lx++) for (let k = 0; k < (kind === 'leap' ? 5 : 8); k++) set(lx, top - k, '#');
        }
      } else if (kind === 'dig') {
        // a burrow under a slab of rock, closed by soft earth at both ends
        for (let lx = 6; lx <= 13; lx++) {
          set(lx, top - 1, '#');
          set(lx, top, lx === 6 || lx === 13 ? 'd' : lx % 2 ? '*' : ' ');
        }
      } else if (kind === 'fly') {
        for (let lx = mid - 1; lx <= mid + 1; lx++) {
          set(lx, top - 8, '=');
          set(lx, top - 9, '*');
        }
      } else {
        // a rock too high for a person's jump, with lights on top; it hangs clear of the ground, so the road
        // under it stays open to anyone: a leaper lands on it, a climber clings to its side
        const h = kind === 'leap' ? 5 : 8;
        for (let lx = mid; lx <= mid + 1; lx++) {
          for (let k = 3; k < h; k++) set(lx, top - k, '#');
          set(lx, top - h, '*');
        }
      }
    }
    for (const [y, up, down] of kind ? [] : surfaces(x)) {
      if (up < 3) continue;
      const rise = Math.min(3, up - 3);
      const gap = windy(x) ? 3 : 4;
      // three things to get past along the stretch, each in its own third
      for (let k = 0; k < 3; k++) {
        const at = 3 + k * Math.floor((len - 4) / 3);
        const roll = r();
        if (rise >= 2 && roll < 0.36) {
          // a rock to climb, with a light on top
          for (let d = 0; d < 2; d++) for (let h = 0; h < rise; h++) set(at + d, y - h, '#');
          if (r() < 0.6) set(at, y - rise - 1, '*');
        } else if (down >= 4 && roll < 0.62 && base.slice(y + 1, y + 5).every((c) => c === '#')) {
          // a pit, three cells wide: you climb out with a jump, but something may be waiting in it
          const deep = 2 + Math.floor(r() * 2);
          for (let d = 0; d < 3; d++) for (let h = 1; h <= deep; h++) set(at + d, y + h, ' ');
          if (!wet(y) && !def.space && r() < 0.5) set(at + 1, y + deep, 'm');
        } else if (!wet(y) && !def.space && roll > 0.82) {
          // dry brambles: jump them, or heal them
          set(at, y, 'X');
          set(at + 3, y, 'X');
        } else if (pools && !wet(y)) {
          for (let d = 0; d < gap; d++) set(at + d, y, '~');
        } else if (!wet(y) && !def.space) set(at + 1, y, 'm');
      }
      // one of the great ones in every second stretch, where there is room for it
      const great = n % 2 === 1 && up >= 4 && !wet(y) && !def.space && !bigHere;
      if (great) {
        bigHere = true;
        if (flier && up >= 6 && n % 4 === 1) set(len - 5, y - 4, 'K');
        else set(len - 4, y, 'J');
      } else if (!wet(y) && !def.space && r() < 0.4) set(len - 3, y, 'm');
      if (flier && up >= 5 && r() < 0.45) set(Math.floor(len / 2), y - 3, flier);
      // oil seeping from a low ceiling
      if (up >= 3 && up < 9 && !def.space && base[y - up - 1] === '#' && r() < 0.7) set(Math.floor(len / 2) + 3, y - up, 'y');
      // a lantern to start again from, now and then
      if (!lit && n % 2 === 0) {
        set(1, y, 'C');
        lit = true;
      }
    }
    rows = rows.map((row, y) => [...row.slice(0, x + 1), ...part[y], ...row.slice(x + 1)]);
    out.feather = movePoint(out.feather, 0, x);
    out.whisper = movePoint(out.whisper, 0, x);
    out.props = out.props?.map((p) => movePoint(p, 1, x)!);
    out.falls = out.falls?.map((p) => movePoint(p, 0, x)!);
    out.sea = out.sea && moveRange(out.sea, x);
    out.space = out.space?.map((p) => moveRange(p, x));
    out.fixed = out.fixed?.map((p) => moveRange(p, x));
    out.trials = out.trials?.map((p) => moveRange(p, x));
    if (ess) out.trials = [...(out.trials ?? []), [x + 1, x + len]];
    out.bog = out.bog?.map((p) => moveRange(p, x));
    out.dark = out.dark?.map((p) => moveRange(p, x));
    out.heat = out.heat?.map((p) => moveRange(p, x));
    out.wind = out.wind?.map((p) => moveRange(p, x));
    out.caves = out.caves?.map((p) => moveRange(p, x));
  });
  out.rows = rows.map((row) => row.join(''));
  return out;
}
