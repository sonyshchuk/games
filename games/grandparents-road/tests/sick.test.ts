import { describe, expect, it } from 'vitest';
import { Queasy, SICK } from '../src/sim/sick';
const run = (q: Queasy, s: number, see: () => void = () => {}) => { for (let t = 0; t < s; t += 1 / 60) { q.step(1 / 60); see(); } };
describe('car-sick guinea pigs', () => {
  it('are fine until the car hits a bump', () => { const q = new Queasy(); run(q, 5); expect([q.green, q.out, q.puking]).toEqual([0, 0, false]); });
  it('turn green, are sick only outside the window, and feel fine again', () => {
    const q = new Queasy(); q.bump(); let puked = 0; run(q, Queasy.length + 0.1, () => { if (q.puking) { puked++; expect(q.out).toBeGreaterThan(0.95); expect(q.green).toBe(1); } });
    expect(puked / 60).toBeCloseTo(SICK.puke, 1); expect(q.t).toBeNull(); expect(q.green).toBe(0); expect(q.out).toBe(0); expect(q.bump()).toBe(true);
  });
  it('do not start over when the next bump comes at once', () => { const q = new Queasy(); q.bump(); run(q, 1); const t = q.t; expect(q.bump()).toBe(false); expect(q.t).toBe(t); });
  it('wait, green, until it is clear where it goes', () => { const q = new Queasy(); q.bump(true); run(q, 5); expect(q.green).toBe(1); expect(q.out).toBe(0); q.release(true); run(q, 1); expect(q.puking).toBe(true); expect(q.bag).toBe(true); run(q, 3); expect(q.t).toBeNull(); });
});
