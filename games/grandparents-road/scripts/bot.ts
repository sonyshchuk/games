/** Bots that play like children of different experience. */
import { CONFIG } from '../src/config';
import { SLOW_HALF, type DriveSim } from '../src/sim/drive';
import type { Mini, MiniOf } from '../src/sim/mini';
import type { Input } from '../src/sim/types';
export interface Skill { name: 'beginner' | 'average' | 'good'; /** seconds between two looks at the road */ look: number; /** metres seen ahead */ far: number; /** how often a hazard is overlooked */ miss: number; /** seconds until the big button is pressed */ press: number; /** place across the road, metres of error */ err: number }
export const SKILLS: Skill[] = [{ name: 'beginner', look: 1, far: 16, miss: 0.55, press: 4, err: 0.9 }, { name: 'average', look: 0.5, far: 26, miss: 0.2, press: 1.6, err: 0.4 }, { name: 'good', look: 0.15, far: 38, miss: 0, press: 0.35, err: 0.1 }];
export const seeded = (n: number) => () => { n = (n * 16807) % 2147483647; return (n - 1) / 2147483646; };
const NONE: Input = { dir: 0, press: false, held: false };
export class DriveBot {
  private next = 0; private goal = 0; private want = 0; private blind = new Set<unknown>(); private seen = new Set<unknown>();
  constructor(private w: DriveSim, private k: Skill, private rnd: () => number = Math.random) {}
  input(dt: number): Input {
    const w = this.w, k = this.k; this.next -= dt;
    if (this.next <= 0) {
      this.next = k.look; let best = 1e9; const holes = w.d.things.filter(t => (t.kind === 'pothole' || (t.kind === 'bump' && w.d.special !== 'balloons')) && t.s > w.s - 1 && t.s < w.s + k.far) as { s: number; x: number; w: number }[], cars = w.slows.filter(o => (o.on || o.s - w.s < k.far) && !o.off && o.s > w.s - 5 && o.s < w.s + k.far + 6);
      for (const o of [...holes.map(h => w.d.things.find(t => t.s === h.s && 'x' in t && t.x === h.x)!), ...cars]) if (!this.seen.has(o)) { this.seen.add(o); if (this.rnd() < k.miss) this.blind.add(o); }
      const lift = w.d.special === 'balloons' ? w.d.things.find(t => (t.kind === 'bump' || t.kind === 'ramp') && t.s > w.s && t.s < w.s + k.far) : undefined; if (lift && !this.seen.has(lift)) { this.seen.add(lift); if (this.rnd() < k.miss) this.blind.add(lift); }
      for (let x = -1.65; x <= 1.66; x += 0.33) {
        let c = Math.abs(x - w.x) * 0.5 + Math.abs(x) * 0.05; for (const h of holes) if (Math.abs(h.x - x) < h.w + CONFIG.car.half - 0.05 && ![...this.blind].some(b => (b as { s: number; x: number }).s === h.s && (b as { x: number }).x === h.x)) c += 30;
        for (const o of cars) { const d = Math.abs(o.x - x); if (d < SLOW_HALF + CONFIG.car.half + 0.14 && !this.blind.has(o)) c += 26; } for (const b of w.buttons) if (!b.got && b.s > w.s && b.s < w.s + k.far && Math.abs(b.x - x) < 1) c -= 2.5;
        if (lift && 'x' in lift && !this.blind.has(lift) && Math.abs(lift.x - x) < 1) c -= 6;
        if (c < best) { best = c; this.goal = x; }
      }
      this.goal = Math.max(-1.7, Math.min(1.7, this.goal + (this.rnd() - 0.5) * 2 * k.err)); if (this.w.behind) this.blind.delete(this.w.behind);
    }
    const d = this.goal - w.x, job = w.job, useful = w.ready && (job !== 'look' || (k.name === 'good' && w.lookedOut < 2)); this.want = useful ? this.want + dt : 0; const press = this.want > k.press; if (press) this.want = 0;
    return { dir: Math.abs(d) > 0.12 ? Math.sign(d) : 0, press, held: false };
  }
}
/** Plays a mini-game; a beginner is slower and less exact. */
export class MiniBot {
  private lag = 0; private t = 0; constructor(private k: Skill, private rnd: () => number = Math.random) {}
  input(m: Mini, dt: number): Input {
    this.t += dt; const sloppy = this.k.err, to = (x: number, goal: number, tol = 0.15) => { const d = goal - x; return Math.abs(d) > tol + sloppy * 0.3 ? Math.sign(d) : 0; }, now = (yes: boolean) => { if (!yes) { this.lag = 0; return false; } this.lag += dt; if (this.lag > sloppy * 0.35 * this.rnd()) { this.lag = -0.4; return true; } return false; };
    const a = m as unknown as MiniOf[keyof MiniOf];
    switch (a.id) {
      case 'fill': return { ...NONE, held: !a.pause && a.level < 0.76 + (this.rnd() - 0.5) * sloppy * 0.1 };
      case 'order': { const f = a.items.filter(o => a.order.includes(o.food) && !a.got.includes(o.food)).sort((p, q) => p.y - q.y)[0]; return { ...NONE, dir: f ? to(a.x, f.x, 0.3) : 0 }; }
      case 'trolley': { const c = a.things.find(o => !o.gone && o.s > a.s - 0.3 && o.s < a.s + 6); if (!c) return NONE; return { ...NONE, dir: c.kind === 'cans' ? (Math.abs(c.x - a.x) < 1 ? to(a.x, c.x > 0 ? 0 : 1.6) : 0) : to(a.x, c.x, 0.3) }; }
      case 'goose': return { ...NONE, dir: to(a.x, a.goose - 1.3, 0.2), press: this.rnd() < dt * 0.8 && a.x < a.goose };
      case 'stack': return { ...NONE, press: now(a.fall < 0 && Math.abs(a.x - a.targetX) < 0.2) };
      case 'snow': { const b = a.blocks.find(o => !o.gone); return { dir: b ? to(a.aim, b.x, 0.3) : 0, press: false, held: !!b && Math.abs(a.aim - b.x) < 0.6 }; }
      case 'cake': return { ...NONE, press: now(a.drop < 0 && a.near[1] > -0.38 && a.near[1] < -0.12) };
      case 'lullaby': return { ...NONE, press: now(a.wagons.some(w => w.note && !w.hit && Math.abs(a.at(w)) < 0.6)) };
      case 'tiptoe': { const o = a.toys.find(q => !q.used && q.s > a.s && q.s < a.s + 2.4); return { dir: o && Math.abs(o.x - a.x) < 1 ? to(a.x, o.x > 0 ? -0.2 : o.x < 0 ? 0.2 : 1.4, 0.05) : 0, press: false, held: a.dog === 2 || (a.dog === 1 && this.k.name !== 'beginner') }; }
      case 'wash': return { ...NONE, press: now(a.things.some(t => !t.state && a.to(t) > 0 && a.to(t) < 0.75) && !a.shut) };
      case 'balloon': return { ...NONE, held: !a.pause && a.size < a.goals[a.round] - 0.02 + (this.rnd() - 0.5) * sloppy * 0.12 };
      case 'photo': return { ...NONE, press: now(a.ready && !a.pause) || (this.k.name === 'beginner' && !a.pause && this.rnd() < dt * 0.1) };
      case 'tune': { this.lag -= dt; if (a.phase !== 'play' || this.lag > 0) return NONE; this.lag = 0.45 + sloppy * 0.5; const n = this.rnd() < sloppy * 0.25 ? Math.floor(this.rnd() * 3) - 1 : a.song[a.at]; return n ? { ...NONE, dir: n } : { ...NONE, press: true }; }
    }
  }
}
