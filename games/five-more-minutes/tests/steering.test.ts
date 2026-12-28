import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { Steering, angleDiff } from '../src/input';
import { LEVELS } from '../src/levels';
import { createWorld, step } from '../src/sim/game';
import { feeler } from '../src/sim/player';

const DT = 1 / 60, Q = Math.PI / 2;
function game(level = 1) {
  const w = createWorld(LEVELS[level - 1]), s = new Steering(); w.mom.delay = 1e9; s.reset(Math.atan2(w.player.dir.x, w.player.dir.z)); let turn = 0, ran = 0;
  const hold = (x: number, y: number, secs: number) => { for (let t = 0; t < secs; t += DT) { const r = s.ref, p = w.player.pos; step(w, DT, { move: s.update(x, y, DT, feeler(w)) }); w.events.length = 0; turn += angleDiff(s.ref, r); ran += Math.hypot(w.player.pos.x - p.x, w.player.pos.z - p.z); } };
  return { w, s, hold, get turn() { return turn; }, get ran() { return ran; } };
}
describe('steering', () => {
  for (const [name, x] of [['left', -1], ['right', 1]] as const) it(`up + ${name} keeps turning: a full circle, never stuck`, () => {
    const g = game(); g.hold(0, 1, 1); const before = g.ran, t = 720 / CONFIG.steer.curve; g.hold(x, 1, t);
    expect(g.turn * -x).toBeGreaterThan(Math.PI * 3.5); expect(g.ran - before).toBeGreaterThan(t * CONFIG.player.speed * 0.6);
  });
  it('turns only while a side is pressed: letting go stops the turn at once', () => {
    for (let l = 1; l <= 5; l++) for (const x of [-1, 1]) for (let t = 0.1; t < 3; t += 0.3) {
      const g = game(l); g.hold(0, 1, 0.8); g.hold(x, 1, t); const r = g.s.ref; g.hold(0, 1, 2); expect(g.s.ref).toBe(r); g.hold(0, 0, 0.5); expect(g.s.ref).toBe(r);
    }
  });
  it('after a side press, letting go never turns her further', () => {
    for (const x of [-1, 1]) for (let t = 0.05; t < 2.5; t += 0.15) { const g = game(); g.hold(0, 1, 0.8); g.hold(x, 0, t); const r = g.s.ref; g.hold(0, 0, 0.5); g.hold(0, 1, 1); expect(g.s.ref).toBe(r); }
  });
  it('holding a side is one quarter turn, not a circle', () => {
    const s = new Steering(); s.reset(0); for (let i = 0; i < 240; i++) s.update(-1, 0, DT); expect(s.ref).toBeCloseTo(Q);
  });
  it('a side press next to a wall runs on along it and takes the next opening', () => {
    const g = game(); g.hold(0, 1, 0.6); const a = g.ran; g.hold(1, 0, 6); expect(g.ran - a).toBeGreaterThan(8); expect(g.turn).toBeCloseTo(-Q);
    const o = game(); o.hold(0, 1, 0.6); const b = o.ran; o.hold(-1, 0, 4); expect(o.ran - b).toBeGreaterThan(8); // only the outer hedge on that side: keep running
  });
  it('down turns round', () => { const s = new Steering(); s.reset(0); for (let i = 0; i < 60; i++) s.update(0, -1, DT); expect(Math.abs(angleDiff(s.ref, Math.PI))).toBeLessThan(0.01); });
  it('letting go of up a moment before the side does not make an extra turn', () => {
    const s = new Steering(); s.reset(0); for (let i = 0; i < 20; i++) s.update(-1, 1, DT); const r = s.ref; for (let i = 0; i < 3; i++) s.update(-1, 0, DT); expect(Math.abs(angleDiff(s.ref, r))).toBeLessThan(0.2);
  });
});
