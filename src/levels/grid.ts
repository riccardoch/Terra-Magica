// rows 17-19 are extra ground, so on phones the action sits above the touch buttons
export const ROWS = 20;
export const TILE = 16;

/**
 * Rows are counted from the top of the usual 20-row strip: a taller level adds `sky` rows above it,
 * reached with negative row numbers (row -1 is just above row 0).
 */
export class Grid {
  rows: string[][];
  constructor(
    readonly w: number,
    readonly sky = 0,
    fill = ' ',
  ) {
    this.rows = Array.from({ length: ROWS + sky }, () => Array(w).fill(fill));
  }
  /** Fills a rectangle of cells with a character: with ' ' it digs a room or a tunnel out of the rock. */
  fill(a: number, b: number, top: number, bottom: number, ch = ' '): this {
    for (let x = a; x <= b; x++) for (let y = top; y <= bottom; y++) this.set(x, y, ch);
    return this;
  }
  /** A flight of steps, one cell up for every `run` cells, from (x, row) going `dir` (1 right, -1 left) for `n` steps; solid down to `bottom`. */
  stairs(x: number, row: number, n: number, dir: number, run: number, bottom: number): this {
    for (let i = 0; i < n; i++) for (let k = 0; k < run; k++) this.fill(x + dir * (i * run + k), x + dir * (i * run + k), row - i, bottom, '#');
    return this;
  }
  private set(x: number, row: number, ch: string): void {
    this.rows[row + this.sky][x] = ch;
  }
  /** Solid ground from column a to b (inclusive), top surface at row `top`. */
  ground(a: number, b: number, top = 14): this {
    for (let x = a; x <= b; x++) for (let y = top; y < ROWS; y++) this.set(x, y, '#');
    return this;
  }
  /** A solid block (a wall or a ledge) from row `top` to row `bottom`, inclusive. */
  block(a: number, b: number, top: number, bottom: number): this {
    for (let x = a; x <= b; x++) for (let y = top; y <= bottom; y++) this.set(x, y, '#');
    return this;
  }
  platform(a: number, b: number, row: number): this {
    for (let x = a; x <= b; x++) this.set(x, row, '=');
    return this;
  }
  bridge(a: number, b: number, row = 14): this {
    for (let x = a; x <= b; x++) this.set(x, row, '_');
    return this;
  }
  /** Puts something standing on ground whose top is at row `top`. */
  at(x: number, top: number, ch: string): this {
    this.set(x, top - 1, ch);
    return this;
  }
  /** Puts entity characters standing on the surface at row `row` (default: above row 14). */
  put(x: number, ch: string, row = 13): this {
    this.set(x, row, ch);
    return this;
  }
  /** A floating island: a grassy top from a to b at `row`, tapering underneath. */
  island(a: number, b: number, row: number): this {
    for (let d = 0; a + d <= b - d && d < 3; d++) for (let x = a + d; x <= b - d; x++) this.set(x, row + d, '#');
    return this;
  }
  /** A column of barbed wire from row `top` down to row `bottom` (Transform turns it into a vine). */
  wire(x: number, top: number, bottom: number): this {
    for (let y = top; y <= bottom; y++) this.set(x, y, 'w');
    return this;
  }
  pool(a: number, b: number, row = 13): this {
    for (let x = a; x <= b; x++) this.set(x, row, '~');
    return this;
  }
  done(): string[] {
    return this.rows.map((r) => r.join(''));
  }
}

