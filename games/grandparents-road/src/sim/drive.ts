import { CONFIG } from '../config';
import type { Drive } from '../drives';
import { Road } from './road';
import type { BlockKind, Button, Ev, Input, Job, SlowKind, Status, Thing } from './types';

export interface Slow { kind: SlowKind; s: number; x: number; until: number; speed: number; on: boolean; passed: boolean; /** 0..1 while it turns off the road */ off: number; seen: boolean }
export interface Block { kind: BlockKind; s: number; state: 'far' | 'crossing' | 'clearing' | 'gone'; /** seconds the family has waited */ waited: number; t: number; said: boolean }
const isSlow = (t: Thing): t is Extract<Thing, { until: number }> => 'until' in t;
const BLOCKS: string[] = ['ducks', 'hedgehogs', 'cow', 'snowman', 'wool'];
export const SLOW_HALF = 0.95;
/** What a calm driver needs from here to the end, with a little waiting at the animals. */
export const calmTime = (d: Drive, s: number) => (d.length - s) / CONFIG.car.cruise + d.things.filter(t => t.s > s && BLOCKS.includes(t.kind)).length * 3 + d.things.filter(t => t.s > s && isSlow(t)).length * 2;

/** One drive: the rules only, no graphics. Read its fields, call step() and look at `events`. */
export class DriveSim {
  road: Road; s = 0; x = 0; v = 0; vx = 0; status: Status = 'driving'; time: number; clock = true; t = 0; events: Ev[] = [];
  /** Mom's meter: her worry, or on the last drive how nearly she wakes up. */ meter = 0; /** > 0 while the car stands because of Mom */ panic = 0; panics = 0;
  buttons: Button[]; got = 0; bonus = 0; slows: Slow[]; blocks: Block[]; stopIndex = 0;
  jars = 5; /** 3 = tidy */ cake = 3; /** 0..1 how upset the roof tower or the cake is */ wobble = 0; /** which way it leans */ lean = 0; cakeEver = 3;
  rest = 0; pigs = { capybara: true, johnson: true }; lookout = 0; lookedOut = 0; feather = 0; /** Liza wants to jump: seconds left to stop her */ excited = 0;
  air = 0; slowed = 0; rumbling = false; /** the vehicle in front that holds the car up */ behind: Slow | null = null; waitingFor: Block | null = null; tries = 0; lastDir = 0; private held = 0; private done = new Set<Thing>(); private save!: { s: number; time: number };
  // ---- Mom's jobs
  /** > 0 while the pigs are green and wait for the bag */ queasy = 0; private illFor = 0; /** holes that were in the way */ private spotted = new Set<Thing>();
  /** The pink ring, 0-100 */ gum = 0; /** > 0 while the car is inside Mom's bubble */ bubbleT = 0; /** > 0 while Dad has a sandwich */ boost = 0; private stretch = 0; private fed = false;
  // ---- drive 5: balloons on the roof, and drive 6: Coco
  balloons = 0; /** the ones that were caught: they stay caught after a retry */ caught = new Set<Thing>(); /** how long the present hop lasts in all, and how high it goes */ airFor = 0.9; high = 1.05;
  /** Coco's advice: always the wrong way */ coco: { t: Thing; dir: number } | null = null; private lured = new Set<Thing>(); /** > 0 while Coco eats */ quiet = 0; crackers: number; tricked = 0;
  constructor(readonly d: Drive, readonly C = CONFIG) {
    this.crackers = C.coco.crackers;
    this.road = new Road(d.length, d.seed); this.time = d.time; this.buttons = d.buttons.map(([s, x]) => ({ s, x, got: false }));
    this.slows = d.things.filter(isSlow).map(t => ({ kind: t.kind, s: t.s, x: t.x, until: t.until, speed: 5, on: false, passed: false, off: 0, seen: false }));
    this.blocks = d.things.filter(t => BLOCKS.includes(t.kind)).map(t => ({ kind: t.kind as BlockKind, s: t.s, state: 'far', waited: 0, t: 0, said: false })); this.mark();
  }
  private mark() { this.save = { s: this.s, time: this.time }; }
  /** Buttons from the road and from the mini-games together. */
  get collected() { return this.got + this.bonus; }
  get total() { return this.buttons.length + this.d.stops.length * this.C.mini.buttons; }
  get nextStop() { return this.d.stops[this.stopIndex]; }
  /** Where the car has to stand, because of animals or a road block. */
  private get ahead() { return this.blocks.find(b => b.state !== 'gone' && b.s > this.s); }
  /** What the big button would do right now. Mom at the end of her nerves comes first, then what is on the road, then Mom, then the binoculars. */
  get job(): Job {
    const H = this.C.help, sleep = this.d.special === 'sleep', b = this.ahead; if (this.queasy > 0 && !sleep) return 'bag'; if (this.gum >= 100 || this.bubbleT > 0) return 'bubble'; const near = !!b && b.state !== 'clearing' && b.s - this.s < H.reach, calm: Job = !sleep && this.meter >= H.pigFrom && (this.pigs.capybara || this.pigs.johnson) ? 'pig' : 'song';
    if (this.meter >= H.first) return calm; if (this.coco && this.crackers > 0) return 'cracker'; if (this.excited > 0) return 'feather'; if (near) return 'gadget'; if (this.meter >= H.calmFrom) return calm; return 'look';
  }
  get ready() { return this.panic <= 0 && this.bubbleT <= 0 && this.status === 'driving' && (this.rest <= 0 || this.job === 'bag' || this.job === 'bubble'); }
  private cheer(n: number) { if (this.d.special !== 'sleep' && this.bubbleT <= 0) this.gum = Math.min(100, this.gum + n); }
  /** Bumps and hard landings: the pigs turn green. With Mom asleep nobody has a bag. */
  private sicken() { if (this.illFor > 0) return; this.queasy = this.d.special === 'sleep' ? 0.45 : this.C.nurse.wait; this.illFor = this.queasy + 3; this.events.push({ type: 'sick' }); }
  /** Up we go: off a ramp, and on drive 5 off a bump. With balloons it takes longer to come down, and never on top of an animal. */
  private hop(ramp: boolean, big: boolean) {
    const B = this.C.balloon, fly = this.d.special === 'balloons'; this.air = fly ? (ramp ? B.ramp : B.bump) + B.each * this.balloons : 0.9; this.high = fly ? B.high + B.higher * this.balloons : 1.05;
    if (fly) for (const b of this.blocks) { const gap = b.s - this.s, v = Math.max(this.v, 6); if (b.state !== 'gone' && gap > 0 && gap < v * this.air + 8) this.air = Math.max(this.air, (gap + B.clear) / v); }
    this.airFor = this.air; this.events.push({ type: 'hop', big });
  }
  /** On drive 5 a ramp just before the animals takes the car over them. */
  private flyOver(b: Block) { return this.d.special === 'balloons' && (this.air > 0 || (Math.abs(this.x) < 1.5 && this.d.things.some(t => t.kind === 'ramp' && t.s >= this.s && t.s < b.s && b.s - t.s < 20))); }
  /** Drive 6: at some places Coco knows the way. Coco is wrong. */
  private advice() {
    this.coco = null; if (this.d.special !== 'trust' || this.bubbleT > 0 || this.panic > 0) return; const t = this.d.things.find(q => q.kind === 'trick' && !this.done.has(q) && q.s > this.s + 1 && q.s < this.s + this.C.coco.ahead); if (t?.kind !== 'trick') return;
    if (this.quiet <= 0) { this.coco = { t, dir: -t.dir }; if (!this.lured.has(t)) { this.lured.add(t); this.events.push({ type: 'coco', dir: -t.dir }); } }
  }
  /** Which holes are in the way right now. Passing one of these later earns bubble gum. */
  private watch() {
    this.advice(); if (this.bubbleT > 0 || this.panic > 0 || this.air) return; const good = this.d.special === 'balloons';
    for (const t of this.d.things) if ('w' in t && !(good && t.kind === 'bump') && t.s > this.s + 3 && t.s < this.s + this.C.dodge.ahead && Math.abs(t.x - this.x) < t.w + this.C.car.half - 0.18) this.spotted.add(t);
  }
  private upset(n: number) { if (this.panic <= 0 && this.bubbleT <= 0) this.meter = Math.min(100, this.meter + n); }
  private shake(n: number) { if (this.bubbleT <= 0 && (this.d.special === 'tower' || this.d.special === 'cake')) this.wobble += n; }
  private help() {
    const H = this.C.help, job = this.job; if (!this.ready) return;
    if (job === 'bag') { this.queasy = 0; this.meter = Math.max(0, this.meter - this.C.nurse.calm); this.cheer(this.C.gum.bag); this.events.push({ type: 'job', job }); return; }
    if (job === 'bubble') { this.gum = 0; this.bubbleT = this.C.gum.time; this.meter = 0; this.wobble = 0; this.excited = 0; this.events.push({ type: 'job', job }); return; }
    this.rest = H.rest;
    if (job === 'gadget') { const b = this.ahead!; b.state = 'clearing'; b.t = 0; this.events.push({ type: 'job', job, block: b.kind }); return; }
    if (job === 'pig') { if (this.pigs.capybara) this.pigs.capybara = false; else this.pigs.johnson = false; this.meter = Math.max(0, this.meter - H.pig); }
    if (job === 'song') this.meter = Math.max(0, this.meter - H.song);
    if (job === 'look') { this.lookout = H.look; this.lookedOut++; }
    if (job === 'cracker') { this.crackers--; this.quiet = this.C.coco.quiet; this.coco = null; this.cheer(this.C.gum.dodge); }
    if (job === 'feather') { this.excited = 0; this.feather = 2; }
    this.events.push({ type: 'job', job });
  }
  step(dt: number, inp: Input) {
    this.events.length = 0; if (this.status !== 'driving') return; const C = this.C, M = C.mom; this.t += dt;
    if (this.clock) this.time -= dt; if (this.time <= 0) { this.time = 0; this.status = 'late'; this.v = 0; this.vx = 0; this.events.push({ type: 'late' }); return; }
    this.rest = Math.max(0, this.rest - dt); this.lookout = Math.max(0, this.lookout - dt); this.feather = Math.max(0, this.feather - dt); this.slowed = Math.max(0, this.slowed - dt); if (inp.press) this.help();
    this.quiet = Math.max(0, this.quiet - dt); this.illFor = Math.max(0, this.illFor - dt); this.boost = Math.max(0, this.boost - dt); if (this.queasy > 0 && (this.queasy -= dt) <= 0) { this.queasy = 0; this.events.push({ type: 'puke' }); }
    if (this.bubbleT > 0 && (this.bubbleT -= dt) <= 0) { this.bubbleT = 0; this.rest = 1; this.events.push({ type: 'pop' }); }
    this.stretch += dt; if (!this.fed && this.stretch > C.snack.after && this.d.special !== 'sleep' && this.illFor <= 0 && !this.bubbleT && this.panic <= 0) { this.fed = true; this.boost = C.snack.time; this.meter = Math.max(0, this.meter - C.snack.calm); this.events.push({ type: 'snack' }); }
    // sideways: only while a button is down
    const dir = this.panic > 0 ? 0 : Math.sign(inp.dir), want = dir * C.car.side * Math.min(1, this.v / 3), dv = C.car.sideAccel * dt; this.vx = dir ? this.vx + Math.max(-dv, Math.min(dv, want - this.vx)) : 0;
    const x0 = this.x; let nx = this.x + this.vx * dt; const L = C.road.limit; nx = Math.max(-L, Math.min(L, nx));
    for (const o of this.slows) if (o.on && !o.off && Math.abs(o.s - this.s) < 4.4 && Math.abs(nx - o.x) < SLOW_HALF + C.car.half && Math.abs(nx - o.x) < Math.abs(this.x - o.x)) nx = this.x; // beside a vehicle there is no way in
    this.x = nx; if (nx === x0) this.vx = 0;
    // forwards: never into anything
    let goal = C.car.cruise * (this.slowed > 0 ? C.bump.factor : this.boost > 0 ? C.snack.boost : 1); this.behind = null; this.waitingFor = null;
    if (this.panic > 0) { goal = 0; this.panic -= dt; if (this.panic <= 0) { this.panic = 0; this.meter = M.after; this.events.push({ type: 'calm-again' }); } }
    let room = Infinity;
    for (const o of this.slows) {
      if (!o.on && !o.off && o.s - this.s < 75) o.on = true; if (!o.on) continue;
      if (o.s >= o.until || o.off) { o.off += dt / 1.6; if (o.off >= 1) o.on = false; } o.s += o.speed * dt;
      const gap = o.s - this.s; if (!o.passed && gap < -4.4) { o.passed = true; if (Math.abs(this.x - o.x) < SLOW_HALF + C.car.half + 0.12) { this.upset(M.squeeze); this.events.push({ type: 'squeeze' }); } }
      if (gap > 0 && o.off < 0.55 && Math.abs(this.x - o.x) < SLOW_HALF + C.car.half) { const g = gap - 6.2; if (g < 14) { goal = Math.min(goal, Math.max(0, o.speed + (g - 1) * 1.1)); room = Math.min(room, g); if (g < 5) { this.behind = o; if (!o.seen) { o.seen = true; this.events.push({ type: 'follow', kind: o.kind }); } } } }
    }
    for (const b of this.blocks) {
      if (b.state === 'gone') continue; const gap = b.s - this.s; if (gap < 0 || this.flyOver(b)) { if (b.state === 'far' && gap < C.animals.start) b.state = 'crossing', b.t = 0; else b.t += dt; if (gap < 0 && b.state !== 'clearing') { b.state = 'clearing'; b.t = 0; this.events.push({ type: 'over', block: b.kind }); } if (gap < 0 && b.t >= C.help.clear) b.state = 'gone'; continue; } if (b.state === 'far' && gap < C.animals.start) { b.state = 'crossing'; b.t = 0; } if (b.state === 'far' && !(this.bubbleT > 0 && gap < C.gum.reach)) continue; if (this.bubbleT > 0 && b.state !== 'clearing') { b.state = 'clearing'; b.t = 0; this.events.push({ type: 'zap', block: b.kind }); } b.t += dt;
      const g = gap - C.animals.gap; room = Math.min(room, g); goal = Math.min(goal, Math.sqrt(Math.max(0, g) * 2 * 7));
      if (b.state === 'crossing' && g < 0.6) { this.waitingFor = b; b.waited += dt; if (!b.said) { b.said = true; this.events.push({ type: 'wait', block: b.kind }); } if (b.waited > (b.kind === 'ducks' || b.kind === 'hedgehogs' ? C.animals.wait : C.animals.block)) { b.state = 'clearing'; b.t = C.help.clear * 0.4; } }
      if (b.state === 'clearing' && b.t >= C.help.clear) { b.state = 'gone'; this.events.push({ type: 'cleared', block: b.kind }); }
    }
    this.v += Math.max(-C.car.brake * dt, Math.min(C.car.accel * dt, goal - this.v)); this.v = Math.max(0, this.v); const s0 = this.s; this.s += Math.min(this.v * dt, Math.max(0, room)); if (room <= 0) this.v = Math.min(this.v, this.behind ? 5 : 0);
    // what lies on the road
    const wasAir = this.air; this.air = Math.max(0, this.air - dt); if (wasAir && !this.air) { this.events.push({ type: 'land' }); if (this.bubbleT <= 0) this.sicken(); }
    for (const o of this.d.things) {
      if (this.done.has(o) || o.s > this.s || o.s < s0) continue; this.done.add(o);
      if ((o.kind === 'pothole' || o.kind === 'bump') && this.bubbleT <= 0 && this.spotted.has(o) && Math.abs(o.x - this.x) >= o.w + C.car.half - 0.18) { this.cheer(C.gum.dodge); this.events.push({ type: 'dodge' }); }
      if ((o.kind === 'pothole' || o.kind === 'bump') && this.bubbleT > 0 && Math.abs(o.x - this.x) < o.w + C.car.half - 0.18) { this.events.push({ type: 'lift' }); continue; }
      if (o.kind === 'bump' && this.d.special === 'balloons') { if (!this.air && Math.abs(o.x - this.x) < o.w + C.car.half - 0.18) this.hop(false, false); continue; }
      if ((o.kind === 'pothole' || o.kind === 'bump') && !this.air && Math.abs(o.x - this.x) < o.w + C.car.half - 0.18) { this.slowed = C.bump.time; this.upset(M[o.kind]); this.shake(C.wobble[o.kind]); this.events.push({ type: 'hit', kind: o.kind, x: o.x }); this.sicken(); const t = this.d.things.find(q => q.kind === 'trick' && o.s - q.s >= 0 && o.s - q.s <= 2); if (t && this.lured.delete(t)) this.events.push({ type: 'tricked', n: ++this.tricked }); }
      if (o.kind === 'ramp' && Math.abs(o.x - this.x) < 1.5) this.hop(true, !!o.big);
      if (o.kind === 'balloon' && !this.caught.has(o)) { if (this.bubbleT > 0 || (this.air > 0 && Math.abs(o.x - this.x) < C.balloon.reach)) { this.caught.add(o); this.balloons = Math.min(C.balloon.max, this.balloons + 1); this.events.push({ type: 'balloon', n: this.balloons, x: o.x }); } else this.events.push({ type: 'missed-balloon' }); }
      if (o.kind === 'mouse') { this.excited = C.help.feather; this.events.push({ type: 'mouse' }); }
    }
    if (this.excited > 0) { this.excited -= dt; if (this.excited <= 0) { this.excited = 0; this.upset(M.startle); this.events.push({ type: 'pounce' }); } }
    this.buttons.forEach((b, i) => { if (!b.got && b.s <= this.s + 1.2 && b.s > s0 - 1.5 && Math.abs(b.x - this.x) < (this.bubbleT > 0 ? 9 : 1.15)) { b.got = true; this.got++; this.cheer(C.gum.button); this.events.push({ type: 'button', i }); } });
    // the ribbon edge, Mom, jars and cake
    this.rumbling = Math.abs(this.x) > C.road.rumble && this.v > 2 && !this.air; if (this.rumbling) this.upset(M.rumble * dt); if (this.panic <= 0 && this.meter < 100) this.meter = Math.max(0, this.meter - M.sink * dt);
    this.watch(); const moving = Math.abs(this.vx) > 1.5; this.held = moving ? this.held + dt : 0; if (dir && dir !== this.lastDir) { if (this.lastDir) this.shake(C.wobble.turn); this.lastDir = dir; }
    if (this.held > 0.55) this.shake(C.wobble.steer * dt); this.wobble = Math.max(0, this.wobble - (moving ? 0 : C.wobble.calm * dt)); this.lean += ((dir ? -dir : 0) * this.wobble - this.lean) * Math.min(1, dt * 5);
    if (this.wobble >= 1) { this.wobble = C.wobble.after; if (this.d.special === 'tower' && this.jars > 0) { this.jars--; this.events.push({ type: 'jar', left: this.jars }); } if (this.d.special === 'cake' && this.cake > 0) { this.cake--; this.events.push({ type: 'cake', tidy: this.cake }); } }
    if (this.meter >= 100 && this.panic <= 0) { this.panic = M.stop; this.panics++; this.v *= 0.3; this.events.push({ type: 'panic' }); }
    const st = this.nextStop; if (st && this.s >= st.s) { this.s = st.s; this.status = 'stop'; this.v = 0; this.vx = 0; this.events.push({ type: 'stop', id: st.id }); }
    else if (this.s >= this.d.length) { this.s = this.d.length; this.status = 'arrived'; this.v = 0; this.vx = 0; this.events.push({ type: 'arrived' }); }
  }
  /** Drive on after a stop; `score` 0..1 is how well the mini-game went. Returns the buttons won. */
  leaveStop(score: number) {
    if (this.status !== 'stop') return 0; const k = Math.max(0, Math.min(1, score)), won = Math.round(k * this.C.mini.buttons), id = this.nextStop.id; this.bonus += won; this.time += k * this.C.time.bonus; this.stopIndex++; this.pigs = { capybara: true, johnson: true }; this.meter = Math.min(this.meter, 20); this.wobble = 0;
    this.fresh(); if (id === 'tower') this.jars = 5; if (id === 'bakery') this.cake = Math.min(3, this.cake + 1); if (id === 'fair' && k >= this.C.balloon.pump) this.balloons = Math.min(this.C.balloon.max, this.balloons + 1); this.status = 'driving'; this.mark(); return won;
  }
  /** A new stretch of road: nobody is sick, no bubble, and there will be sandwiches. */
  private fresh() { this.queasy = this.illFor = this.bubbleT = this.boost = this.stretch = 0; this.fed = false; this.coco = null; this.quiet = 0; this.crackers = this.C.coco.crackers; }
  /** Late? Once more from the last stop, with enough time. Collected buttons stay. */
  retry() {
    this.tries++; this.fresh(); const need = calmTime(this.d, this.save.s) * (this.C.time.retry + this.C.time.more * (this.tries - 1)); this.s = this.save.s; this.time = Math.max(this.save.time, need); this.x = this.vx = this.v = 0; this.meter = 0; this.panic = 0; this.wobble = 0; this.lean = 0; this.air = this.slowed = this.rest = this.excited = this.lookout = 0; this.pigs = { capybara: true, johnson: true }; this.status = 'driving'; this.events.length = 0;
    for (const t of [...this.done]) if (t.s > this.s) { this.done.delete(t); this.lured.delete(t); } const fresh = new DriveSim(this.d, this.C); this.slows = fresh.slows.filter(o => o.s > this.s); this.blocks = fresh.blocks.filter(b => b.s > this.s);
  }
  /** Driving on time, 70% of the buttons, and the special task of this drive. */
  stars(): [boolean, boolean, boolean] {
    const sp = this.d.special, special = sp === 'tower' ? this.jars === 5 : sp === 'cake' ? this.cake === 3 : sp === 'balloons' ? this.balloons >= this.C.balloon.goal : sp === 'trust' ? this.tricked <= this.C.coco.tricks : this.panics === 0;
    return [this.status === 'arrived', this.collected >= this.total * this.C.stars.buttons, special];
  }
}
