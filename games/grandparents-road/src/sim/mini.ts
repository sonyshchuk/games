import type { MiniId } from '../drives';
import type { Input } from './types';
/** Thirteen little games at the stops. Solomiia plays; same controls as driving. They always end by themselves and cannot be lost. Rules only, no graphics. */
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
/** The car wash: brushes come one after another; a press closes the window for a moment. */
export class Wash extends Mini {
  readonly id = 'wash'; readonly limit = 38; s = 0; /** > 0 while the window is up */ shut = 0; rest = 0; dry = 0; readonly hold = 1.05;
  /** what comes: a brush, or a sponge that is quicker than it looks */ things = Array.from({ length: 8 }, (_, i) => ({ s: 3.4 + i * 3.1 + (i % 2 ? this.rnd() * 0.7 : 0), kind: i % 3 === 2 ? 'hose' as const : 'brush' as const, state: 0 as 0 | 1 | 2 }));
  /** Seconds until it reaches the window. */ to(t: { s: number }) { return t.s - this.s; }
  play(dt: number, i: Input) {
    this.s += dt; this.shut = Math.max(0, this.shut - dt); this.rest = Math.max(0, this.rest - dt); if (i.press && !this.shut && !this.rest) { this.shut = this.hold; this.rest = this.hold + 0.45; this.events.push('shut'); }
    for (const t of this.things) if (!t.state && this.to(t) <= 0) { if (this.shut > 0) { t.state = 1; this.dry++; this.events.push('dry'); } else { t.state = 2; this.events.push('foam'); } }
    this.score = this.dry / this.things.length; if (this.s > this.things[7].s + 1.6) this.finish();
  }
}
/** Blow up balloons: hold, and let go when the balloon fills the ring. Too long, and it whizzes away. */
export class Pump extends Mini {
  readonly id = 'balloon'; readonly limit = 40; round = 0; size = 0; pumping = false; pause = 0; idle = 0; last = ''; readonly rounds = 4; goals = [0.62, 0.86, 0.5, 0.95].map(g => g + (this.rnd() - 0.5) * 0.08); readonly tol = 0.1; results: number[] = [];
  play(dt: number, i: Input) {
    if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { this.pause = 0; this.round++; this.size = 0; this.idle = 0; this.last = ''; if (this.round >= this.rounds) this.finish(); } return; }
    const g = this.goals[this.round]; if (i.held) { this.pumping = true; this.size += dt * (0.34 + 0.05 * this.round); if (this.size > g + this.tol * 1.6) this.end(0.25, 'whizz'); }
    else if (this.pumping) { const off = Math.abs(this.size - g); off <= this.tol ? this.end(1, 'tied') : this.size < 0.1 ? (this.pumping = false) : this.end(clamp(0.9 - off * 1.2, 0.3, 0.75), 'small'); }
    else { this.idle += dt; if (this.idle > 7) this.end(0, 'small'); }
  }
  private end(q: number, ev: string) { this.results.push(q); this.score += q / this.rounds; this.pumping = false; this.pause = ev === 'whizz' ? 2.4 : 1.4; this.last = ev; this.events.push(ev); }
}
export type Oops = 'ok' | 'blink' | 'sneeze' | 'away' | 'coco';
/** The family photo: somebody always blinks, sneezes, looks away or has a parrot on the head. Press when everybody is ready. */
export class Photo extends Mini {
  readonly id = 'photo'; readonly limit = 38; /** mom, dad, Solomiia */ who: Oops[] = ['blink', 'away', 'ok']; shots: { ok: boolean; who: Oops[] }[] = []; private clock = 2; /** everybody looks */ ready = false; private n = 0; pause = 0; readonly max = 5; good = 0;
  play(dt: number, i: Input) {
    if (this.pause > 0) { this.pause -= dt; if (this.pause <= 0) { this.pause = 0; if (this.good >= 3 || this.shots.length >= this.max) this.finish(); } return; }
    this.clock -= dt; if (this.clock <= 0) this.turn();
    if (i.press) { const ok = this.ready; this.shots.push({ ok, who: [...this.who] }); if (ok) this.good++; this.score = this.good / 3 - (this.shots.length - this.good) * 0.08; this.events.push(ok ? 'cheese' : 'oops'); this.pause = 1.7; this.ready = false; this.clock = 0.01; }
  }
  /** Two silly moments, then a good one; now and then only one of them is not ready. */
  private turn() {
    this.n++; this.ready = this.n % 3 === 2; if (this.ready) { this.who = ['ok', 'ok', 'ok']; this.clock = 1.9; this.events.push('ready'); return; }
    const k: Oops[] = ['blink', 'sneeze', 'away', 'coco'], a = Math.floor(this.rnd() * 3), b = this.rnd() < 0.5 ? (a + 1 + Math.floor(this.rnd() * 2)) % 3 : -1; this.who = this.who.map((_, i) => i === a ? k[Math.floor(this.rnd() * 4)] : i === b ? k[Math.floor(this.rnd() * 3)] : 'ok'); this.clock = 1.1 + this.rnd() * 0.7; this.events.push('silly');
  }
}
/** Teach Coco a song: watch the drum (left), the horn (button) and the bell (right), then play the same. */
export class Tune extends Mini {
  readonly id = 'tune'; readonly limit = 40; round = 0; readonly rounds = 3; /** -1 left, 0 the button, 1 right */ song: number[] = []; at = 0; /** show, play, sing */ phase: 'show' | 'play' | 'sing' = 'show'; clock = 0.8; oops = 0; idle = 0; hint = false; private last = 0; private right = 0;
  constructor(rnd?: () => number) { super(rnd); this.make(); }
  private make() { this.song = []; for (let i = 0; i < 2 + this.round; i++) { let n = Math.floor(this.rnd() * 3) - 1; if (i > 1 && n === this.song[i - 1] && n === this.song[i - 2]) n = n === 1 ? -1 : n + 1; this.song.push(n); } }
  play(dt: number, i: Input) {
    const dir = Math.sign(i.dir), hit = i.press ? 0 : dir && dir !== this.last ? dir : null; this.last = dir; this.clock -= dt;
    if (this.phase === 'show') { if (this.clock <= 0) { if (this.at >= this.song.length) { this.phase = 'play'; this.at = 0; this.idle = 0; this.events.push('your-turn'); } else { this.events.push('show' + this.song[this.at]); this.at++; this.clock = 0.72; } } return; }
    if (this.phase === 'sing') { if (this.clock <= 0) { if (this.at >= this.song.length) { this.round++; if (this.round >= this.rounds) { this.finish(); return; } this.make(); this.at = 0; this.phase = 'show'; this.clock = 0.9; } else { this.events.push('sing' + this.song[this.at]); this.at++; this.clock = 0.34; } } return; }
    this.idle += dt; if (this.idle > 3.5) this.hint = true; if (hit === null) return; this.idle = 0; this.events.push('hit' + hit);
    if (hit === this.song[this.at]) { this.hint = false; this.right++; this.at++; this.score = this.right / 9 - this.oops * 0.05; if (this.at >= this.song.length) { this.phase = 'sing'; this.at = 0; this.clock = 0.6; this.events.push('bravo'); } } else { this.oops++; this.hint = true; this.score -= 0.05; this.events.push('oops'); }
  }
}
const ALL = { fill: Fill, order: Order, trolley: Trolley, goose: Goose, stack: Stack, snow: Snow, cake: Cake, lullaby: Lullaby, tiptoe: Tiptoe, wash: Wash, balloon: Pump, photo: Photo, tune: Tune };
export type MiniOf = { [K in MiniId]: InstanceType<(typeof ALL)[K]> };
export const makeMini = <K extends MiniId>(id: K, rnd?: () => number) => new ALL[id](rnd) as MiniOf[K];
