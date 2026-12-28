/** A simple player: looks a few tiles ahead, keeps away from Mom and picks up what is near. Used for balance runs and browser play-tests. */
import { loadedPigs } from '../src/sim/game';
import { dist, type Vec } from '../src/sim/maze';
import type { World } from '../src/sim/types';
import { CONFIG, type PigId } from '../src/config';

export interface Skill { name: string; think: number; error: number; items: boolean; gaps: boolean; react: number }
export const SKILLS: Skill[] = [
  { name: 'beginner', think: 0.7, error: 0.3, items: false, gaps: false, react: 0.6 },
  { name: 'average', think: 0.45, error: 0.12, items: true, gaps: true, react: 0.92 },
  { name: 'good', think: 0.25, error: 0.03, items: true, gaps: true, react: 1 },
];
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
/** Chooses the next tile by scoring neighbours: far from Mom, near goodies, not turning back. */
function choose(w: World, s: Skill, prev: number) {
  const m = w.maze, t = m.nearestTile(w.player.pos, true), momD = m.distances(w.mom.pos, false), busy = w.mom.state !== 'chase' || w.safe;
  const goal = s.items ? w.items.filter(i => !i.taken && !i.ringing && !i.onPig && !'puddle gum'.includes(i.kind)).map(i => ({ i, d: dist(i.pos, w.player.pos) })).sort((a, b) => a.d - b.d)[0]?.i : null;
  const G = goal ? m.distances(goal.pos, true) : null;
  const opts = m.neighbours(t.c, t.r, true).filter(n => s.gaps || !m.isKid(n.c, n.r));
  // A wrong turn, but nobody turns round and runs into Mom's arms.
  if (rnd() < s.error) { const on = opts.filter(n => m.key(n.c, n.r) !== prev && dist(m.pos(n.c, n.r), w.mom.pos) > 2), o = on.length ? on : opts; return o[Math.floor(rnd() * o.length)]; }
  // Look a few tiles ahead.
  const look = (n: { c: number; r: number }, from: number, depth: number, len: number): number => {
    const k = m.key(n.c, n.r); let md = Math.min(momD[k], m.isKid(n.c, n.r) ? 99 : Infinity);
    if (md === Infinity) md = 20;
    let v = Math.min(md - len * 1.05, 25) * (busy ? 0.2 : 1.2) - (md < len + 1.2 && !busy ? 60 : 0) + (m.isKid(n.c, n.r) ? 6 : 0);
    if (!depth) return v;
    const next = m.neighbours(n.c, n.r, true).filter(q => m.key(q.c, q.r) !== from && (s.gaps || !m.isKid(q.c, q.r)));
    if (!next.length) return v - (busy ? 0 : 40);
    return v * 0.4 + Math.max(...next.map(q => look(q, k, depth - 1, len + 2.8)));
  };
  const here = m.key(t.c, t.r);
  return opts.map(n => ({ n, v: look(n, here, 5, 2.8) - (m.key(n.c, n.r) === prev ? 5 : 0) + (G ? (G[here] - G[m.key(n.c, n.r)]) * (busy ? 6 : 1.6) : 0) })).sort((a, b) => b.v - a.v)[0]?.n;
}
export class Bot {
  near = 0; private target: Vec; private prev = -1; private last = 0; private lastT = -1; private pressAt = -1;
  constructor(private w: World, private s: Skill) { this.target = w.player.pos; }
  input() {
    const { w, s } = this, t = w.maze.nearestTile(w.player.pos, true), k = w.maze.key(t.c, t.r);
    if (dist(w.player.pos, this.target) < 0.5 || w.elapsed - this.last > s.think * 2.5) {
      const n = choose(w, s, this.prev); if (n) this.target = w.maze.pos(n.c, n.r); if (k !== this.lastT) { this.prev = this.lastT; this.lastT = k; } this.last = w.elapsed;
    }
    let poop: PigId | null = null;
    if (w.near.active) { if (this.pressAt < 0) { this.near++; this.pressAt = rnd() < s.react ? 0.4 + rnd() * 1.2 : 99; } if (CONFIG.near.window - w.near.left > this.pressAt) poop = loadedPigs(w)[0]; } else this.pressAt = -1;
    return { move: { x: this.target.x - w.player.pos.x, z: this.target.z - w.player.pos.z }, poop };
  }
}
