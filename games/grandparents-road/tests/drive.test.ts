import { describe, expect, it } from 'vitest';
import { CONFIG as C } from '../src/config';
import { DRIVES, type Drive, type MiniId } from '../src/drives';
import { calmTime, DriveSim, SLOW_HALF } from '../src/sim/drive';
import { makeMini } from '../src/sim/mini';
import type { Input, Thing } from '../src/sim/types';
import { DriveBot, MiniBot, SKILLS, seeded } from '../scripts/bot';
const dt = 1 / 60, I = (dir = 0, press = false, held = false): Input => ({ dir, press, held });
const make = (things: Thing[] = [], o: Partial<Drive> = {}) => new DriveSim({ ...DRIVES[0], stops: [], things, buttons: [], length: 900, time: 500, ...o });
const run = (w: DriveSim, s: number, i: Input | (() => Input) = I(), each?: () => void) => { const ev: string[] = []; for (let t = 0; t < s; t += dt) { w.step(dt, typeof i === 'function' ? i() : i); for (const e of w.events) ev.push(e.type); each?.(); } return ev; };

describe('steering', () => {
  it('moves sideways only while a button is pressed, and stops at once', () => {
    const w = make(); run(w, 3); expect(w.x).toBe(0); run(w, 0.4, I(1)); const x = w.x; expect(x).toBeGreaterThan(0.5); run(w, 3); expect(w.x).toBe(x); run(w, 0.4, I(-1)); expect(w.x).toBeLessThan(x);
  });
  it('never leaves the road', () => { const w = make(); run(w, 9, I(1)); expect(w.x).toBe(C.road.limit); expect(w.x + C.car.half).toBeLessThanOrEqual(C.road.half + 0.01); });
});
describe('on the road', () => {
  it('a pothole slows the car and worries Mom', () => { const w = make([{ kind: 'pothole', s: 60, x: 0, w: 0.6 }]); const ev = run(w, 6.4); expect(ev).toContain('hit'); expect(w.meter).toBeGreaterThan(5); });
  it('never touches an animal, whatever the player does', () => {
    for (const kind of ['ducks', 'hedgehogs', 'cow', 'snowman', 'wool'] as const) for (const dir of [-1, 0, 1]) { const w = make([{ kind, s: 120 }]); let near = 99; const ev = run(w, 40, I(dir), () => { const b = w.blocks[0]; if (b.state !== 'gone') near = Math.min(near, b.s - w.s); }); expect(near).toBeGreaterThan(C.animals.gap - 0.5); expect(ev).toContain('cleared'); expect(w.s).toBeGreaterThan(130); }
  });
  it('never touches a slow vehicle, and can always get past it', () => {
    for (const x of [-1.35, 1.35]) { const w = make([{ kind: 'tractor', s: 90, x, until: 600 }]); let n = 0; run(w, 40, () => I(w.s < 60 ? Math.sign(x) : n++ % 90 < 45 ? 1 : -1), () => { const o = w.slows[0]; if (o.off < 0.55 && Math.abs(o.s - w.s) < 4) expect(Math.abs(o.x - w.x)).toBeGreaterThanOrEqual(SLOW_HALF + C.car.half - 0.01); });
      const q = make([{ kind: 'tractor', s: 90, x, until: 600 }]); run(q, 25, () => I(-Math.sign(x))); expect(q.s).toBeGreaterThan(q.slows[0].s); }
  });
  it('waits behind a tractor if nobody steers', () => { const w = make([{ kind: 'tractor', s: 60, x: 0.4, until: 700 }]); run(w, 25); expect(w.v).toBeLessThan(6.5); expect(w.behind).not.toBeNull(); });
});
describe('Mom and the Solomiia button', () => {
  it('stops the car at 100, nothing worse, and drives on', () => { const w = make(); run(w, 2); w.x = 1.85; w.meter = 99.9; const ev = run(w, 1, I(1)); expect(w.panics).toBe(1); expect(ev).toContain('panic'); run(w, 12); expect(w.panic).toBe(0); expect(w.status).toBe('driving'); expect(w.v).toBeGreaterThan(8); });
  it('always picks the right job', () => {
    const w = make([{ kind: 'cow', s: 200 }]); expect(w.job).toBe('look'); w.meter = 50; expect(w.job).toBe('song'); w.meter = 75; expect(w.job).toBe('pig'); w.pigs = { capybara: false, johnson: false }; expect(w.job).toBe('song');
    w.s = 180; w.meter = 75; expect(w.job).toBe('gadget'); w.meter = 90; expect(w.job).toBe('song'); w.pigs.johnson = true; expect(w.job).toBe('pig');
  });
  it('rests between two uses, and each pig helps once per stretch', () => { const w = make(); w.meter = 80; w.step(dt, I(0, true)); expect(w.pigs.capybara).toBe(false); expect(w.ready).toBe(false); w.step(dt, I(0, true)); expect(w.pigs.johnson).toBe(true); run(w, C.help.rest + 0.1); expect(w.ready).toBe(true); });
  it('a gadget clears the road quickly', () => { const w = make([{ kind: 'cow', s: 100 }]), q = make([{ kind: 'cow', s: 100 }]); let t1 = 0, t2 = 0; while (w.s < 110) { w.step(dt, I(0, w.job === 'gadget')); t1 += dt; } while (q.s < 110) { q.step(dt, I()); t2 += dt; } expect(t2 - t1).toBeGreaterThan(4); });
  it('keeps Liza on the lap if the feather comes in time', () => { const a = make([{ kind: 'mouse', s: 50 }], { special: 'sleep' }), b = make([{ kind: 'mouse', s: 50 }], { special: 'sleep' }); expect(run(a, 12, () => I(0, a.job === 'feather'))).not.toContain('pounce'); expect(run(b, 12)).toContain('pounce'); });
});
describe("Mom's jobs", () => {
  const hole = (s: number, x: number): Thing => ({ kind: 'pothole', s, x, w: 0.62 });
  it('says nothing about holes, but driving around one earns bubble gum', () => {
    const w = make([hole(80, 0)]); w.s = 45; w.x = 0; const ev = run(w, 6, () => I(w.s > 58 && w.x < 1.7 ? 1 : 0)); expect(ev).toContain('dodge'); expect(ev).not.toContain('hit'); expect(w.gum).toBeGreaterThan(0);
    const q = make([hole(80, 0)]); q.x = 1.8; expect(run(q, 9)).not.toContain('dodge');
  });
  it('catches it with the bag if the button comes in time, even while the button rests', () => {
    const w = make([hole(60, 0)]); w.rest = 99; const ev = run(w, 9, () => I(0, w.job === 'bag')); expect(ev).toContain('sick'); expect(ev).toContain('job'); expect(ev).not.toContain('puke');
    const q = make([hole(60, 0)]); expect(run(q, 12)).toContain('puke');
  });
  it('a jump makes the pigs sick too', () => { const w = make([{ kind: 'ramp', s: 60, x: 0 }]); const ev = run(w, 12); expect(ev.indexOf('sick')).toBeGreaterThan(ev.indexOf('hop')); expect(ev).toContain('puke'); });
  it('gives nobody a bag while she sleeps', () => { const w = make([hole(60, 0)], { special: 'sleep' }); let bag = false; const ev = run(w, 10, I(), () => { bag ||= w.job === 'bag'; }); expect(bag).toBe(false); expect(ev).toContain('puke'); expect(ev).not.toContain('snack'); });
  it('hands out sandwiches once per stretch', () => { const w = make(); let v = 0; expect(run(w, 30, I(), () => { v = Math.max(v, w.v); }).filter(e => e === 'snack').length).toBe(1); expect(v).toBeGreaterThan(C.car.cruise); expect(w.v).toBeCloseTo(C.car.cruise); });
  it("Mom's bubble clears the road, takes the car over holes and collects every button", () => {
    const w = make([hole(120, 0), { kind: 'cow', s: 150 }], { buttons: [[130, -1.8]] }); run(w, 7); w.x = 1.5; w.gum = 100; expect(w.job).toBe('bubble'); w.x = 0; w.step(dt, I(0, true)); expect(w.bubbleT).toBeGreaterThan(0); const ev = run(w, 8); expect(ev).toEqual(expect.arrayContaining(['zap', 'lift', 'button', 'pop'])); expect(ev).not.toContain('hit'); expect(ev).not.toContain('wait'); expect(w.meter).toBe(0); expect(w.gum).toBeLessThan(100);
  });
});
describe('time', () => {
  it('stands still at a stop', () => { const w = new DriveSim(DRIVES[0]); while (w.status === 'driving') w.step(dt, I()); expect(w.status).toBe('stop'); const t = w.time; run(w, 5); expect(w.time).toBe(t); w.leaveStop(1); expect(w.time).toBeCloseTo(t + C.time.bonus); expect(w.bonus).toBe(C.mini.buttons); });
  it('late: again from the last stop, with enough time, keeping the buttons', () => {
    for (const d of DRIVES) for (let stop = 0; stop <= d.stops.length; stop++) for (let n = 1; n <= 3; n++) { const w = new DriveSim(d); for (let i = 0; i < stop; i++) { w.s = d.stops[i].s; w.status = 'stop'; w.leaveStop(0); } const from = w.s; w.got = 7; for (let i = 0; i < n; i++) { w.time = 0.001; w.s += 20; w.step(dt, I()); expect(w.status).toBe('late'); w.retry(); }
      expect(w.s).toBe(from); expect(w.got).toBe(7); expect(w.time).toBeGreaterThanOrEqual(calmTime(d, from) * C.time.retry); }
  });
  it('a calm driver arrives after one retry from any stop', () => { for (const d of DRIVES) { const w = new DriveSim(d); w.time = 0.001; w.step(dt, I()); w.retry(); const bot = new DriveBot(w, SKILLS[1], seeded(5)); for (let n = 0; n < 60 * 600 && w.status !== 'arrived' && w.status !== 'late'; n++) w.status === 'stop' ? w.leaveStop(0) : w.step(dt, bot.input(dt)); expect(w.status).toBe('arrived'); } });
});
describe('cargo', () => {
  it('jars slide off when steered wildly, stay when steered gently', () => { const w = make([], { special: 'tower' }), q = make([], { special: 'tower' }); let n = 0; const ev = run(w, 20, () => I(n++ % 60 < 30 ? 1 : -1)); expect(ev).toContain('jar'); n = 0; run(q, 20, () => I(n++ % 300 < 18 ? (n % 600 < 300 ? 1 : -1) : 0)); expect(q.jars).toBe(5); });
  it('the cake survives everything', () => { const w = make([], { special: 'cake' }); let n = 0; run(w, 60, () => I(n++ % 50 < 25 ? 1 : -1)); expect(w.cake).toBe(0); expect(w.status).toBe('driving'); });
});
describe('drive 5: balloons', () => {
  const D = DRIVES[4], lift = (s: number, x: number): Thing[] => [{ kind: 'bump', s, x, w: 0.5 }, { kind: 'balloon', s: s + 5, x }];
  it('has ten balloons, and driving straight on is not enough for the star', () => { expect(D.things.filter(t => t.kind === 'balloon').length).toBe(10); const w = new DriveSim(D); for (let n = 0; n < 60 * 500 && w.status !== 'arrived' && w.status !== 'late'; n++) w.status === 'stop' ? w.leaveStop(0) : w.step(dt, I()); expect(w.balloons).toBeGreaterThan(0); expect(w.balloons).toBeLessThan(C.balloon.goal); });
  it('a hop over the bump catches it, driving past does not', () => { const a = make(lift(60, 1.4), { special: 'balloons' }), b = make(lift(60, 1.4), { special: 'balloons' }); a.x = 1.4; const ev = run(a, 9); expect(ev).toContain('balloon'); expect(ev).not.toContain('hit'); expect(a.balloons).toBe(1); b.x = -0.6; expect(run(b, 9)).toContain('missed-balloon'); expect(b.balloons).toBe(0); });
  it('more balloons, longer float, and still sick pigs', () => { const air = (n: number) => { const w = make(lift(60, 0), { special: 'balloons' }); w.balloons = n; let m = 0; expect(run(w, 12, I(), () => { m = Math.max(m, w.airFor); })).toContain('sick'); return w.high * 100 + m; }; expect(air(8)).toBeGreaterThan(air(1)); });
  it('always floats over the animals behind a ramp and never comes down on them', () => {
    for (const n of [0, 3, 9]) for (const x of [-1.4, 0, 1.4]) for (const kind of ['ducks', 'cow', 'hedgehogs'] as const) { const w = make([{ kind: 'ramp', s: 100, x: 0 }, { kind, s: 114 }], { special: 'balloons' }); w.balloons = n; w.x = x; let bad = false; const ev = run(w, 25, I(), () => { const b = w.blocks[0]; if (b.state !== 'gone' && b.state !== 'clearing' && Math.abs(b.s - w.s) < 2 && !w.air) bad = true; }); expect(bad).toBe(false); expect(ev).toContain('over'); expect(w.s).toBeGreaterThan(150); }
  });
  it('waits for the animals when it goes past the ramp', () => { const w = make([{ kind: 'ramp', s: 100, x: 0 }, { kind: 'cow', s: 114 }], { special: 'balloons' }); w.x = 1.85; let near = 99; run(w, 25, I(1), () => { if (w.blocks[0].state !== 'gone') near = Math.min(near, w.blocks[0].s - w.s); }); expect(near).toBeGreaterThan(C.animals.gap - 0.5); });
  it('keeps the balloons after a retry, and never counts one twice', () => { const w = make(lift(60, 0), { special: 'balloons' }); run(w, 9); w.time = 0.001; w.step(dt, I()); w.retry(); expect(w.balloons).toBe(1); run(w, 9); expect(w.balloons).toBe(1); });
  it('a good round at the pump gives one more, never more than ten', () => { const w = new DriveSim(D); w.s = 1010; w.stopIndex = 1; w.status = 'stop'; w.balloons = 10; w.leaveStop(1); expect(w.balloons).toBe(10); });
});
describe('drive 6: whom to trust', () => {
  const trick = (s: number, dir: 1 | -1): Thing[] => [{ kind: 'trick', s, dir }, { kind: 'pothole', s, x: -dir * 1.5, w: 0.62 }, { kind: 'pothole', s: s + 2, x: -dir * 0.3, w: 0.62 }];
  it('Coco is always wrong, and the other way is always free', () => {
    for (const t of DRIVES[5].things) if (t.kind === 'trick') for (const x0 of [-1.2, 0, 1.2]) for (const who of ['road', 'coco']) { const w = make(DRIVES[5].things.filter(o => o === t || (o.kind === 'pothole' && o.s >= t.s && o.s <= t.s + 2)), { special: 'trust', length: 2000 }); w.s = t.s - 36; w.x = x0; w.v = C.car.cruise; const ev = run(w, 5, () => I(w.s > t.s + 3 ? 0 : who === 'road' ? t.dir : -t.dir), () => { if (w.coco) expect(w.coco.dir).toBe(-t.dir); }); expect(ev.includes('tricked'), `${who} at ${t.s} from ${x0}`).toBe(who === 'coco'); }
  });
  it('counts one trick once', () => { const w = make(trick(60, 1), { special: 'trust' }); w.x = -1.5; expect(run(w, 10).filter(e => e === 'tricked').length).toBe(1); expect(w.tricked).toBe(1); });
  it('a cracker keeps Coco quiet for a while, twice per stretch', () => { const w = make([...trick(80, 1), ...trick(180, -1), ...trick(360, 1), ...trick(520, 1)], { special: 'trust' }); let n = 0; run(w, 60, () => { const go = w.job === 'cracker' && w.ready; if (go) n++; return I(0, go); }, () => { if (w.quiet > 0) expect(w.coco).toBeNull(); }); expect(n).toBe(2); expect(w.crackers).toBe(0); });
  it('the fourth trick costs the star', () => { const w = make([], { special: 'trust' }); w.tricked = 3; expect(w.stars()[2]).toBe(true); w.tricked = 4; expect(w.stars()[2]).toBe(false); });
});
describe('the six drives', () => {
  for (const d of DRIVES) {
    it(`drive ${d.id}: there is always a way round, 1.3 car widths wide`, () => {
      const need = C.car.half * 2 * 1.3; type O = { a: number; b: number; s: number; long: number }; const all: O[] = [];
      for (const t of d.things) { if (t.kind === 'pothole' || t.kind === 'bump') all.push({ a: t.x - t.w, b: t.x + t.w, s: t.s, long: 3 }); else if ('until' in t) for (let s = t.s; s < t.until; s += 2) all.push({ a: t.x - SLOW_HALF, b: t.x + SLOW_HALF, s, long: 1 }); }
      for (let s = 0; s < d.length; s++) { const here = all.filter(o => Math.abs(o.s - s) <= o.long).sort((p, q) => p.a - q.a); let from = -C.road.half, gap = 0; for (const o of here) { gap = Math.max(gap, o.a - from); from = Math.max(from, o.b); } gap = Math.max(gap, C.road.half - from); expect(gap, `at ${s} m`).toBeGreaterThanOrEqual(need); }
    });
    it(`drive ${d.id}: has about 60 buttons, two or three stops, and clear air around every stop`, () => { expect(d.buttons.length).toBeGreaterThan(54); expect(d.buttons.length).toBeLessThan(70); for (const [, x] of d.buttons) expect(Math.abs(x)).toBeLessThan(1.8); for (const st of d.stops) for (const t of d.things) expect(Math.abs(t.s - st.s), `${t.kind} ${t.s}`).toBeGreaterThan(24); });
    it(`drive ${d.id}: every star can be earned`, () => {
      const best = [false, false, false]; for (let g = 1; g <= 12; g++) { const r = seeded(g * 31), w = new DriveSim(d), b = new DriveBot(w, SKILLS[2], r); for (let n = 0; n < 60 * 500 && w.status !== 'arrived' && w.status !== 'late'; n++) if (w.status === 'stop') { const m = makeMini(w.nextStop.mini, r), mb = new MiniBot(SKILLS[2], r); while (!m.done) m.step(dt, mb.input(m, dt)); w.leaveStop(m.score); } else w.step(dt, b.input(dt)); w.stars().forEach((s, i) => { best[i] ||= s; }); } expect(best).toEqual([true, true, true]);
    });
  }
});
describe('mini-games', () => {
  for (const id of ['fill', 'order', 'trolley', 'goose', 'stack', 'snow', 'cake', 'lullaby', 'tiptoe', 'wash', 'balloon', 'photo', 'tune'] as MiniId[]) it(`${id}: ends by itself, rewards playing well`, () => {
    const idle = makeMini(id, seeded(3)); let t = 0; while (!idle.done && t < 60) { idle.step(dt, I()); t += dt; } expect(idle.done).toBe(true); expect(t).toBeLessThan(41); expect(idle.score).toBeGreaterThanOrEqual(0);
    let sum = 0; for (let g = 1; g <= 8; g++) { const r = seeded(g * 7), m = makeMini(id, r), b = new MiniBot(SKILLS[2], r); while (!m.done) m.step(dt, b.input(m, dt)); expect(m.score).toBeLessThanOrEqual(1); sum += m.score / 8; } expect(sum).toBeGreaterThan(0.75);
  });
});
