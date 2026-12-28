import type { MiniId } from '../drives';
import type { Input } from './types';
/** Nine little games at the stops. Solomiia plays; same controls as driving. They always end by themselves and cannot be lost. Rules only, no graphics. */
export abstract class Mini {
  t = 0; done = false; events: string[] = []; /** 0..1 */ score = 0; abstract readonly id: MiniId; abstract readonly limit: number;
  constructor(protected rnd: () => number = Math.random) {}
  step(dt: number, i: Input) { this.events.length = 0; if (this.done) return; this.t += dt; this.play(dt, i); if (this.t >= this.limit) this.finish(); this.score = Math.max(0, Math.min(1, this.score)); }
  protected finish() { if (!this.done) { this.done = true; this.events.push('done'); } }
  protected abstract play(dt: number, i: Input): void;
}
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const walk = (x: number, i: Input, dt: number, speed: number, a: number, b: number) => clamp(x + Math.sign(i.dir) * speed * dt, a, b);

/** Hold to pump, let go on the smiley. Three rounds. */
export class Fill extends Mini {
  readonly id = 'fill'; readonly limit = 40; round = 0; level = 0; pumping = false; pause = 0; idle = 0; readonly lo = 0.68; readonly hi = 0.9; results: number[] = []; foam = 0;
  play(dt: number, i: Input) {
    if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { this.pause = 0; this.round++; this.level = 0; this.idle = 0; if (this.round >= 3) this.finish(); } return; }
    if (i.held) { this.pumping = true; this.level += dt * (0.30 + 0.07 * this.round); if (this.level > 1.06) this.end(0.3, 'foam'); }
    else if (this.pumping) { const mid = (this.lo + this.hi) / 2, off = Math.abs(this.level - mid); this.level >= this.lo && this.level <= this.hi ? this.end(1, 'smile') : this.level < 0.12 ? (this.pumping = false) : this.end(clamp(0.9 - off * 1.4, 0.25, 0.8), 'okay'); }
    else { this.idle += dt; if (this.idle > 9) this.end(0.2, 'okay'); }
  }
  private end(q: number, ev: string) { this.results.push(q); this.score += q / 3; if (ev === 'foam') this.foam++; this.pumping = false; this.pause = 1.5; this.events.push(ev); }
}
export type Food = 'burger' | 'fries' | 'salad' | 'cucumber' | 'icecream'; const FOODS: Food[] = ['burger', 'fries', 'salad', 'cucumber', 'icecream'];
/** Catch what was ordered; everything else goes to the pigs. */
export class Order extends Mini {
  readonly id = 'order'; readonly limit = 32; x = 0; order: Food[] = FOODS.filter((_, i) => i !== Math.floor(this.rnd() * 3) ); got: Food[] = []; wrong = 0; items: { food: Food; x: number; y: number; id: number }[] = []; private next = 1.6; private n = 0;
  play(dt: number, i: Input) {
    this.x = walk(this.x, i, dt, 4.6, -3, 3); this.next -= dt;
    if (this.next <= 0) { this.next = 1.45; const need = this.order.filter(f => !this.got.includes(f)), good = this.n++ % 3 !== 2 && need.length; const food = good ? need[Math.floor(this.rnd() * need.length)] : FOODS[Math.floor(this.rnd() * 5)]; this.items.push({ food, x: [-2.6, -1.3, 0, 1.3, 2.6][Math.floor(this.rnd() * 5)], y: 5.4, id: this.n }); }
    for (const f of this.items) { f.y -= dt * 1.75; if (f.y < 1.25 && f.y > 0.75 && Math.abs(f.x - this.x) < 0.85) { f.y = -9; if (this.order.includes(f.food) && !this.got.includes(f.food)) { this.got.push(f.food); this.score = this.got.length / this.order.length - this.wrong * 0.05; this.events.push('right'); } else { this.wrong++; this.score -= 0.05; this.events.push('wrong'); } } }
    this.items = this.items.filter(f => f.y > 0); if (this.got.length === this.order.length) this.finish();
  }
}
/** Down the aisle on a shopping trolley. */
export class Trolley extends Mini {
  readonly id = 'trolley'; readonly limit = 26; x = 0; s = 0; stun = 0; readonly length = 92; got = 0; bumps = 0;
  things: { s: number; x: number; kind: 'flour' | 'eggs' | 'milk' | 'cans'; gone: boolean }[] = Array.from({ length: 21 }, (_, i) => ({ s: 9 + i * 3.8, x: [-1.8, 0, 1.8][Math.floor(this.rnd() * 3)], kind: i % 3 === 2 ? 'cans' as const : (['flour', 'eggs', 'milk'] as const)[Math.floor(this.rnd() * 3)], gone: false }));
  play(dt: number, i: Input) {
    this.stun = Math.max(0, this.stun - dt); this.x = walk(this.x, i, dt, 4.2, -2.3, 2.3); this.s += dt * (this.stun ? 1.6 : 4.6);
    for (const o of this.things) if (!o.gone && Math.abs(o.s - this.s) < 0.6 && Math.abs(o.x - this.x) < (o.kind === 'cans' ? 0.75 : 0.95)) { o.gone = true; if (o.kind === 'cans') { this.stun = 0.9; this.bumps++; this.events.push('cans'); } else { this.got++; this.events.push('grab'); } }
    this.score = this.got / 12 - this.bumps * 0.05; if (this.s >= this.length) { this.events.push('flour'); this.finish(); }
  }
}
/** The goose walks away from Solomiia. The car stands on the right. */
export class Goose extends Mini {
  readonly id = 'goose'; readonly limit = 30; x = -5; goose = -1; dirG = 1; home = 5; hop = 0; dash = 0; private think = 2.5; honks = 0;
  play(dt: number, i: Input) {
    this.x = walk(this.x, i, dt, 3.6, -6, 5.5); this.hop = Math.max(0, this.hop - dt); this.dash = Math.max(0, this.dash - dt); const away = Math.sign(this.goose - this.x) || 1, d = Math.abs(this.goose - this.x);
    if (i.press) { this.honks++; this.events.push('honk'); if (d < 3.5) { this.hop = 0.45; this.dirG = away; } }
    this.think -= dt; if (this.think <= 0) { this.think = 3.5 + this.rnd() * 2; this.dash = 0.7; this.dirG = -1; this.events.push('dash'); }
    const v = this.dash > 0 ? 3.4 * this.dirG : this.hop > 0 ? 4.4 * this.dirG : d < 1.9 ? 2.3 * away : 0; if (!this.dash && v) this.dirG = Math.sign(v); this.goose = clamp(this.goose + v * dt, -5.5, this.home);
    if (this.goose >= this.home - 0.15) { this.score = clamp(1.25 - this.t / 30, 0.5, 1); this.events.push('in'); this.finish(); } else this.score = 0.3;
  }
}
/** A swinging jar: press to drop it on the roof. Five jars and the pumpkin. */
export class Stack extends Mini {
  readonly id = 'stack'; readonly limit = 34; n = 0; swing = 0; fall = -1; dropX = 0; placed: number[] = []; idle = 0;
  get targetX() { return [-0.62, 0, 0.62, -0.31, 0.31, 0][Math.min(5, this.n)]; } get x() { return Math.sin(this.swing) * 1.7; }
  play(dt: number, i: Input) {
    if (this.fall >= 0) { this.fall += dt / 0.55; if (this.fall >= 1) { const off = Math.abs(this.dropX - this.targetX), q = clamp(1.15 - off * 1.1, 0.2, 1); this.score += q / 6; this.placed.push(clamp(this.dropX - this.targetX, -0.12, 0.12)); this.events.push(q > 0.8 ? 'perfect' : 'plonk'); this.n++; this.fall = -1; this.idle = 0; if (this.n >= 6) this.finish(); } return; }
    this.swing += dt * (1.7 + this.n * 0.12); this.idle += dt; if (i.press || this.idle > 6) { this.fall = 0; this.dropX = this.x; this.events.push('drop'); }
  }
}
/** Throw snowballs at the blocks in the tunnel. */
export class Snow extends Mini {
  readonly id = 'snow'; readonly limit = 32; aim = 0; rest = 0; cleared = 0; surprise = false; blocks = Array.from({ length: 12 }, (_, i) => ({ x: (i % 4 - 1.5) * 1.35, y: 0.6 + Math.floor(i / 4) * 1.1, gone: false })); balls: { x0: number; x: number; t: number }[] = [];
  play(dt: number, i: Input) {
    this.aim = walk(this.aim, i, dt, 2.9, -2.4, 2.4); this.rest = Math.max(0, this.rest - dt); if ((i.press || i.held) && !this.rest) { this.rest = 0.55; this.balls.push({ x0: this.aim, x: this.aim, t: 0 }); this.events.push('throw'); }
    for (const b of this.balls) { b.t += dt / 0.55; if (b.t >= 1) { const hit = this.blocks.filter(k => !k.gone && Math.abs(k.x - b.x) < 0.8).sort((p, q) => q.y - p.y)[0]; if (hit) { hit.gone = true; this.cleared++; this.events.push('hit'); if (this.cleared === 7) { this.surprise = true; this.events.push('back'); } } else this.events.push('miss'); } }
    this.balls = this.balls.filter(b => b.t < 1); this.score = this.cleared / 12; if (this.cleared === 12) this.finish();
  }
}
/** The cake turns; press when an empty spot is under the spoon. */
export class Cake extends Mini {
  readonly id = 'cake'; readonly limit = 32; turn = 0; spots = Array.from({ length: 8 }, () => false); mess: number[] = []; drops = 0; drop = -1; idle = 0;
  /** the empty spot nearest to the spoon: [index, angle to it] */ get near(): [number, number] { let best: [number, number] = [-1, 9]; this.spots.forEach((full, k) => { if (full) return; const a = (((k * Math.PI / 4 + this.turn) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI; if (Math.abs(a) < Math.abs(best[1])) best = [k, a]; }); return best; }
  play(dt: number, i: Input) {
    this.turn += dt * 0.62; if (this.drop >= 0) { this.drop += dt / 0.4; if (this.drop >= 1) { this.drop = -1; const [k, a] = this.near; if (k >= 0 && Math.abs(a) < 0.24) { this.spots[k] = true; this.events.push('sweet'); } else { this.mess.push(-this.turn); this.events.push('splat'); } this.drops++; this.score = this.spots.filter(Boolean).length / 8; if (this.score >= 1 || this.drops >= 12) this.finish(); } return; }
    this.idle += dt; if (i.press) { this.drop = 0; this.idle = 0; this.events.push('drop'); }
  }
}
/** Wagons pass in the moonlight; press when one with a note is in the light. */
export class Lullaby extends Mini {
  readonly id = 'lullaby'; readonly limit = 34; s = -7; hits = 0; wagons = Array.from({ length: 16 }, (_, i) => ({ s: i * 3.4, note: [0, 2, 3, 5, 7, 8, 10, 11, 13, 15].includes(i), hit: false, gone: false }));
  /** place of a wagon: 0 is in the light */ at(w: { s: number }) { return this.s - w.s; }
  play(dt: number, i: Input) {
    this.s += dt * 2.05; for (const w of this.wagons) if (!w.gone && this.at(w) > 1.15) { w.gone = true; if (w.note && !w.hit) this.events.push('missed'); }
    if (i.press) { const w = this.wagons.find(k => Math.abs(this.at(k)) < 1.15 && !k.hit); if (w?.note) { w.hit = true; this.hits++; this.events.push('note' + (this.hits - 1)); } else this.events.push('peep'); }
    this.score = this.hits / 10; if (this.s > this.wagons[15].s + 6) this.finish();
  }
}
/** Bring cocoa to Dad without a sound: walk round squeaky toys, stand still while the dog looks. */
export class Tiptoe extends Mini {
  readonly id = 'tiptoe'; readonly limit = 40; x = 0; s = 0; readonly length = 34; noise = 0; still = false; /** the dog: 0 asleep, 1 stirs, 2 looks */ dog = 0; private clock = 4; seen = false;
  toys = Array.from({ length: 11 }, (_, i) => ({ s: 4 + i * 2.6, x: [-1.4, 0, 1.4][Math.floor(this.rnd() * 3)], kind: i % 4 === 3 ? 'mat' as const : 'toy' as const, used: false }));
  play(dt: number, i: Input) {
    this.still = i.held; this.clock -= dt; if (this.clock <= 0) { this.dog = (this.dog + 1) % 3; this.clock = [3.4 + this.rnd() * 1.6, 1.1, 1.5][this.dog]; this.seen = false; this.events.push(['sleep', 'stir', 'look'][this.dog]); }
    if (!this.still) { this.x = walk(this.x, i, dt, 2.6, -2, 2); this.s += dt * 1.55; }
    if (this.dog === 2 && !this.still && !this.seen && this.clock < 1.2) { this.seen = true; this.noise++; this.events.push('woof'); }
    for (const o of this.toys) if (!o.used && Math.abs(o.s - this.s) < 0.4 && Math.abs(o.x - this.x) < 0.7) { o.used = true; this.noise++; this.events.push(o.kind === 'mat' ? 'mat' : 'squeak'); }
    this.score = clamp(1 - this.noise * 0.12, 0.2, 1) * clamp(this.s / this.length, 0, 1); if (this.s >= this.length) this.finish();
  }
}
const ALL = { fill: Fill, order: Order, trolley: Trolley, goose: Goose, stack: Stack, snow: Snow, cake: Cake, lullaby: Lullaby, tiptoe: Tiptoe };
export type MiniOf = { [K in MiniId]: InstanceType<(typeof ALL)[K]> };
export const makeMini = <K extends MiniId>(id: K, rnd?: () => number) => new ALL[id](rnd) as MiniOf[K];
