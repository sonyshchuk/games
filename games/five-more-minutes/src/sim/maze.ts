import { CONFIG } from '../config';

export interface Vec { x: number; z: number }
export interface Rect { x0: number; z0: number; x1: number; z1: number }
export const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);
export const norm = (v: Vec): Vec => { const l = Math.hypot(v.x, v.z) || 1; return { x: v.x / l, z: v.z / l }; };

export const inRect = (p: Vec, r: Rect) => p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1;

const WALLS = '#=%';
/** Grid of tiles: odd/odd = 4 m cells, even lines = thin walls or doorways between them. */
export class Maze {
  readonly cols: number; readonly rows: number;
  readonly width: number; readonly depth: number;
  private kidRects = new Map<number, Rect[]>();
  private momRects = new Map<number, Rect[]>();
  /** Tiles of every classroom, by room. */
  readonly rooms: Set<number>[] = [];
  constructor(readonly map: string[]) {
    this.rows = map.length; this.cols = map[0].length;
    if (map.some(r => r.length !== this.cols)) throw new Error('Maze rows must have equal length');
    this.width = this.edge(this.cols); this.depth = this.edge(this.rows);
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const full = this.rect(c, r), k = this.key(c, r);
      if (this.isKid(c, r)) {
        this.momRects.set(k, [full]);
        const g = CONFIG.maze.gapWidth / 2, p = this.pos(c, r);
        this.kidRects.set(k, r % 2 === 0
          ? [{ ...full, x1: p.x - g }, { ...full, x0: p.x + g }]
          : [{ ...full, z1: p.z - g }, { ...full, z0: p.z + g }]);
      } else if (this.solid(c, r)) { this.kidRects.set(k, [full]); this.momRects.set(k, [full]); }
    }
    for (const h of this.find('h')) if (!this.inClass(h.pos)) {
      const room = new Set([this.key(h.c, h.r)]), todo = [{ c: h.c, r: h.r }];
      while (todo.length) { const t = todo.pop()!; for (const n of this.neighbours(t.c, t.r, false)) if (!room.has(this.key(n.c, n.r))) { room.add(this.key(n.c, n.r)); todo.push(n); } }
      this.rooms.push(room);
    }
  }
  key(c: number, r: number) { return r * this.cols + c; }
  char(c: number, r: number) { return this.map[r]?.[c] ?? '#'; }
  isCell(c: number, r: number) { return (c & 1) === 1 && (r & 1) === 1; }
  isKid(c: number, r: number) { return this.char(c, r) === 'k'; }
  solid(c: number, r: number): boolean {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return true;
    if (!(c & 1) && !(r & 1)) return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => {
      const x = c + a, y = r + b;
      return x >= 0 && y >= 0 && x < this.cols && y < this.rows && (WALLS + 'k').includes(this.char(x, y));
    });
    return WALLS.includes(this.char(c, r)) || 'XA'.includes(this.char(c, r));
  }
  inClass(p: Vec) { const t = this.tile(p), k = this.key(t.c, t.r); return this.rooms.some(r => r.has(k)); }
  open(c: number, r: number, kid: boolean) { return !this.solid(c, r) && (kid || !this.isKid(c, r)); }
  /** Start coordinate of tile i along one axis. */
  edge(i: number) { const { path, wall } = CONFIG.maze; return Math.ceil(i / 2) * wall + Math.floor(i / 2) * path; }
  rect(c: number, r: number): Rect { return { x0: this.edge(c), z0: this.edge(r), x1: this.edge(c + 1), z1: this.edge(r + 1) }; }
  pos(c: number, r: number): Vec { const q = this.rect(c, r); return { x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 }; }
  private index(v: number) {
    const { path, wall } = CONFIG.maze, p = path + wall, n = Math.floor(v / p);
    return n * 2 + (v - n * p >= wall ? 1 : 0);
  }
  tile(v: Vec) { return { c: this.index(v.x), r: this.index(v.z) }; }
  find(ch: string) {
    const out: { c: number; r: number; pos: Vec }[] = [];
    this.map.forEach((row, r) => [...row].forEach((x, c) => { if (x === ch) out.push({ c, r, pos: this.pos(c, r) }); }));
    return out;
  }
  private near(p: Vec, rad: number, kid: boolean): Rect[] {
    const a = this.tile({ x: p.x - rad, z: p.z - rad }), b = this.tile({ x: p.x + rad, z: p.z + rad });
    const out: Rect[] = [], m = kid ? this.kidRects : this.momRects;
    for (let r = a.r; r <= b.r; r++) for (let c = a.c; c <= b.c; c++) { const q = m.get(this.key(c, r)); if (q) out.push(...q); }
    return out;
  }
  /** Circle-against-wall push-out. */
  collide(p: Vec, rad: number, kid: boolean): Vec {
    let { x, z } = p;
    for (let i = 0; i < 3; i++) for (const q of this.near({ x, z }, rad, kid)) {
      const nx = Math.max(q.x0, Math.min(x, q.x1)), nz = Math.max(q.z0, Math.min(z, q.z1));
      const dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz);
      if (d >= rad) continue;
      if (d > 1e-6) { x = nx + dx / d * rad; z = nz + dz / d * rad; }
      else {
        const o = [x - q.x0, q.x1 - x, z - q.z0, q.z1 - z], m = o.indexOf(Math.min(...o));
        if (m === 0) x = q.x0 - rad; else if (m === 1) x = q.x1 + rad; else if (m === 2) z = q.z0 - rad; else z = q.z1 + rad;
      }
    }
    return { x, z };
  }
  free(p: Vec, rad: number, kid: boolean) {
    return this.near(p, rad, kid).every(q => {
      const dx = p.x - Math.max(q.x0, Math.min(p.x, q.x1)), dz = p.z - Math.max(q.z0, Math.min(p.z, q.z1));
      return dx * dx + dz * dz >= rad * rad - 1e-4;
    });
  }
  clear(a: Vec, b: Vec, rad: number, kid: boolean) {
    const d = dist(a, b), n = Math.ceil(d / 0.25);
    for (let i = 1; i <= n; i++) if (!this.free({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n }, rad, kid)) return false;
    return true;
  }
  neighbours(c: number, r: number, kid: boolean) {
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ({ c: c + a, r: r + b })).filter(t => this.open(t.c, t.r, kid));
  }
  /** Walking distance from `from` to every tile, in metres (Dijkstra on a small grid). */
  distances(from: Vec, kid: boolean): Float64Array {
    const D = new Float64Array(this.cols * this.rows).fill(Infinity), s = this.nearestTile(from, kid);
    const open: { c: number; r: number; d: number }[] = [{ ...s, d: 0 }];
    D[this.key(s.c, s.r)] = 0;
    while (open.length) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i].d < open[bi].d) bi = i;
      const t = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (t.d > D[this.key(t.c, t.r)]) continue;
      const p = this.pos(t.c, t.r);
      for (const n of this.neighbours(t.c, t.r, kid)) {
        const d = t.d + dist(p, this.pos(n.c, n.r)), k = this.key(n.c, n.r);
        if (d < D[k]) { D[k] = d; open.push({ ...n, d }); }
      }
    }
    return D;
  }
  nearestTile(p: Vec, kid: boolean) {
    const t = this.tile(p);
    if (this.open(t.c, t.r, kid)) return t;
    let best = t, bd = Infinity;
    for (let r = t.r - 2; r <= t.r + 2; r++) for (let c = t.c - 2; c <= t.c + 2; c++) if (this.open(c, r, kid)) {
      const d = dist(p, this.pos(c, r)); if (d < bd) { bd = d; best = { c, r }; }
    }
    return best;
  }
  path(a: Vec, b: Vec, kid: boolean): Vec[] {
    const D = this.distances(b, kid); let t = this.nearestTile(a, kid);
    const out = [this.pos(t.c, t.r)];
    while (D[this.key(t.c, t.r)] > 0) {
      const n = this.neighbours(t.c, t.r, kid).reduce<{ c: number; r: number } | null>((m, q) =>
        !m || D[this.key(q.c, q.r)] < D[this.key(m.c, m.r)] ? q : m, null);
      if (!n || !(D[this.key(n.c, n.r)] < D[this.key(t.c, t.r)])) break;
      t = n; out.push(this.pos(t.c, t.r));
    }
    return out;
  }
  /** Closest place an adult can stand. */
  momSpot(p: Vec): Vec {
    if (this.free(p, CONFIG.mom.radius, false)) return p;
    const q = this.collide(p, CONFIG.mom.radius, false);
    if (this.free(q, CONFIG.mom.radius, false)) return q;
    const t = this.nearestTile(p, false); return this.pos(t.c, t.r);
  }
}
