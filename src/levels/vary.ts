/**
 * Small changes to a level at every play, so no two runs are quite the same: the things that pollute
 * move, change or go missing, and the pools shift. The path, the people and the gates never change.
 */
export function vary(rows: string[], r: () => number, smog: boolean): string[] {
  const g = rows.map((row) => row.split(''));
  const H = g.length;
  const W = g[0].length;
  const at = (x: number, y: number) => (y >= 0 && y < H && x >= 0 && x < W ? g[y][x] : '#');
  const free = (x: number, y: number) => at(x, y) === ' ';
  const floor = (x: number, y: number) => at(x, y) === '#' || at(x, y) === '=';

  const foes: [number, number][] = [];
  const pools: [number, number, number][] = []; // first column, last column, row
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = g[y][x];
      if (ch === 'm' || ch === 'f' || ch === 't') foes.push([x, y]);
      if (ch === '~' && at(x - 1, y) !== '~') {
        let b = x;
        while (at(b + 1, y) === '~') b++;
        pools.push([x, b, y]);
      }
    }

  for (const [x, y] of foes) {
    const ch = g[y][x];
    // now and then one is not there at all
    if (foes.length > 3 && r() < 0.12) {
      g[y][x] = ' ';
      continue;
    }
    if (ch === 'm') {
      // where the air is foul, oil on the ground may have risen as smog instead
      if (smog && r() < 0.25 && [1, 2, 3, 4].every((k) => free(x, y - k))) {
        g[y][x] = ' ';
        g[y - 4][x] = 'f';
        continue;
      }
      // or it waits a little further along the same ledge
      const d = [-2, -1, 0, 0, 1, 2][Math.floor(r() * 6)];
      const step = Math.sign(d);
      let ok = d !== 0;
      for (let k = step; ok && k !== d + step; k += step) ok = free(x + k, y) && floor(x + k, y + 1);
      if (ok) {
        g[y][x] = ' ';
        g[y][x + d] = 'm';
      }
    } else {
      // what flies drifts
      const dx = Math.floor(r() * 5) - 2;
      const dy = Math.floor(r() * 3) - 1;
      if ((dx || dy) && free(x + dx, y + dy)) {
        g[y][x] = ' ';
        g[y + dy][x + dx] = ch;
      }
    }
  }

  for (const [a, b, y] of pools) {
    const roll = r();
    if (roll < 0.4) continue;
    const d = r() < 0.5 ? -1 : 1;
    const nx = d > 0 ? b + 1 : a - 1;
    if (!free(nx, y) || at(nx, y + 1) !== '#' || at(nx + d, y) === '~') continue;
    g[y][nx] = '~';
    // it spreads by one tile, or creeps one tile to the side
    if (roll < 0.75 || b - a > 2) g[y][d > 0 ? a : b] = ' ';
  }
  return g.map((row) => row.join(''));
}

/**
 * More of what pollutes, for more challenge: whatever walks gets a companion further along its own ledge, whatever
 * flies gets another a little way off. Nothing is added next to where you arrive (the start, a passage).
 */
export function harden(rows: string[], r: () => number): string[] {
  const g = rows.map((row) => row.split(''));
  const H = g.length;
  const W = g[0].length;
  const at = (x: number, y: number) => (y >= 0 && y < H && x >= 0 && x < W ? g[y][x] : '#');
  const free = (x: number, y: number) => at(x, y) === ' ';
  const floor = (x: number, y: number) => at(x, y) === '#';
  const arrivals: [number, number][] = [];
  const foes: [number, number, string][] = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ch = g[y][x];
      if ('P123456789'.includes(ch)) arrivals.push([x, y]);
      if ('mftqs'.includes(ch)) foes.push([x, y, ch]);
    }
  const calm = (x: number, y: number) => arrivals.every(([ax, ay]) => Math.abs(ax - x) > 9 || Math.abs(ay - y) > 6);
  const alone = (x: number, y: number) => [-2, -1, 0, 1, 2].every((dx) => [-1, 0].every((dy) => (dx === 0 && dy === 0) || free(x + dx, y + dy) || at(x + dx, y + dy) === '#'));
  for (const [x, y, ch] of foes) {
    const from = Math.floor(r() * 8);
    if (ch === 'm') {
      const steps = [4, -4, 5, -5, 6, -6, 3, -3];
      for (let i = 0; i < steps.length; i++) {
        const d = steps[(i + from) % steps.length];
        const s = Math.sign(d);
        let ok = calm(x + d, y) && alone(x + d, y);
        for (let k = s; ok && k !== d + s; k += s) ok = (free(x + k, y) || k === 0) && floor(x + k, y + 1);
        if (ok) {
          g[y][x + d] = 'm';
          break;
        }
      }
    } else {
      const spots = [[6, 0], [-6, 0], [5, -1], [-5, 1], [7, 1], [-7, -1], [4, -2], [-4, 2]];
      for (let i = 0; i < spots.length; i++) {
        const [dx, dy] = spots[(i + from) % spots.length];
        const nx = x + dx;
        const ny = y + dy;
        if (calm(nx, ny) && free(nx, ny) && free(nx - 1, ny) && free(nx + 1, ny) && free(nx, ny - 1) && free(nx, ny + 1)) {
          g[ny][nx] = ch;
          break;
        }
      }
    }
  }
  return g.map((row) => row.join(''));
}
