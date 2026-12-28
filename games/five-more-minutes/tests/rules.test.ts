import { describe, expect, it } from 'vitest';
import { CONFIG, PIGS, type PigId } from '../src/config';
import { LEVELS } from '../src/levels';
import { createWorld, step } from '../src/sim/game';
import { cleaningTime, dropPoop, roundness } from '../src/sim/pigs';
import { dist } from '../src/sim/maze';
import type { World } from '../src/sim/types';
import { afterWin, freshSave, hasProgress, loadSave, resetSave } from '../src/save';

const DT = 1 / 60, still = { move: { x: 0, z: 0 } };
const make = (n: number) => createWorld(LEVELS[n - 1]);
const drain = (w: World) => w.events.splice(0).map(e => e.type);
/** Stand still until `stop` or a time limit. */
function run(w: World, secs: number, stop = () => false) { const seen: string[] = []; for (let t = 0; t < secs && !stop() && w.status === 'playing'; t += DT) { step(w, DT, still); seen.push(...drain(w)); } return seen; }
const toNear = (w: World) => { run(w, 15, () => w.near.active); expect(w.near.active).toBe(true); };

describe('poop', () => {
  for (const L of LEVELS) for (const id of PIGS) it(`L${L.id} ${id}: stops the chase from any distance until cleaning is done`, () => {
    const w = make(L.id), at = { ...w.mom.pos };
    dropPoop(w, id); expect(w.poops).toHaveLength(1);
    step(w, DT, still); expect(w.mom.state).toBe('toPoop'); expect(w.mom.pos).toEqual(at);
    let cleaning = 0, done = false;
    for (let t = 0; t < 40 && !done; t += DT) {
      step(w, DT, still); expect(w.status).toBe('playing'); expect(w.near.active).toBe(false);
      if (w.mom.state === 'cleaning') cleaning += DT;
      done = drain(w).includes('cleanEnd');
    }
    expect(done).toBe(true); expect(cleaning).toBeCloseTo(CONFIG.poop.base[id], 1); expect(w.mom.state).toBe('chase'); expect(w.poops).toHaveLength(0);
  });
  it('each pig poops once per level and recharges on a new level', () => {
    const w = make(2);
    for (const id of PIGS) { expect(dropPoop(w, id)).not.toBeNull(); expect(dropPoop(w, id)).toBeNull(); expect(w.pigs[id].loaded).toBe(false); }
    expect(w.poops).toHaveLength(2);
    const again = make(2); for (const id of PIGS) { expect(again.pigs[id].loaded).toBe(true); expect(roundness(again, id)).toBe(0); }
  });
  it('a snack fills empty pigs up again, back to normal size, and they can poop again', () => {
    for (const L of LEVELS) {
      const w = make(L.id), snack = w.items.filter(i => i.kind === 'snack'); w.mom.delay = 1e9; dropPoop(w, 'capybara'); dropPoop(w, 'johnson');
      const at = { ...w.player.pos }; w.player.pos = { ...snack[0].pos }; step(w, DT, still); const seen = w.events.splice(0); w.player.pos = at;
      expect(seen.some(e => e.type === 'refill' && e.pigs.length === 2)).toBe(true);
      for (const id of PIGS) { expect(w.pigs[id].loaded).toBe(true); expect(roundness(w, id)).toBe(0); expect(dropPoop(w, id)).not.toBeNull(); expect(dropPoop(w, id)).toBeNull(); }
    }
  });
  it('snacks add half a second each, up to three', () => {
    const f = (p: PigId, n: number) => cleaningTime(p, n);
    expect(f('capybara', 0)).toBe(8); expect(f('johnson', 0)).toBe(6); expect(f('capybara', 2)).toBe(9); expect(f('johnson', 99)).toBe(9);
  });
  it('a second poop is cleaned after the first', () => {
    const w = make(2); dropPoop(w, 'capybara'); run(w, 20, () => w.mom.state === 'cleaning'); dropPoop(w, 'johnson');
    const order: string[] = [];
    for (let t = 0; t < 40 && order.length < 2; t += DT) { step(w, DT, still); for (const e of w.events.splice(0)) if (e.type === 'cleanEnd') order.push(e.pig); expect(w.status).toBe('playing'); }
    expect(order).toEqual(['capybara', 'johnson']);
  });
});
describe('nearly caught', () => {
  it('lasts three real seconds at quarter speed', () => {
    const w = make(2); toNear(w); const t0 = w.time; let real = 0;
    while (w.near.active) { step(w, DT, still); real += DT; }
    expect(real).toBeCloseTo(3, 1); expect(t0 - w.time).toBeCloseTo(0.75, 1);
  });
  for (const L of LEVELS.slice(1)) it(`L${L.id}: missing it means caught even with loaded pigs`, () => {
    const w = make(L.id); toNear(w); run(w, 3); expect(w.status).toBe('caught'); expect(w.pigs.capybara.loaded).toBe(true);
  });
  it('level 1: a pig poops automatically instead', () => {
    const w = make(1); toNear(w); run(w, 3, () => !w.near.active); expect(w.status).toBe('playing');
    expect(PIGS.filter(p => !w.pigs[p].loaded)).toHaveLength(1); step(w, DT, still); expect(w.mom.state).toBe('toPoop');
  });
  it('pressing a pig escapes', () => {
    const w = make(3); toNear(w); step(w, DT, { ...still, poop: 'johnson' }); expect(w.near.active).toBe(false);
    run(w, 1); expect(w.status).toBe('playing'); expect(['toPoop', 'cleaning']).toContain(w.mom.state);
  });
  it('happens again after cleaning is finished', () => {
    const w = make(2); toNear(w); step(w, DT, { ...still, poop: 'capybara' }); drain(w);
    expect(run(w, 25, () => w.near.active)).toContain('nearStart');
  });
  it('never happens when both pigs are empty: the next catch ends the level', () => {
    for (const L of LEVELS) { const w = make(L.id); for (const p of PIGS) dropPoop(w, p); const seen = run(w, 60); expect(seen).not.toContain('nearStart'); expect(w.status).toBe('caught'); }
  });
});
describe('winning', () => {
  it('timer reaching zero wins and unlocks the next level without the mission', () => {
    const w = make(1); w.time = 0.01; step(w, DT, still); expect(w.status).toBe('won'); expect(w.missionDone).toBe(false);
    const s = afterWin(freshSave(), 1, w.missionDone); expect(s.unlocked).toBe(2); expect(s.stars).toEqual([]); expect(s.outfits).toEqual([]);
  });
  it('the mission earns a star and an outfit', () => {
    const s = afterWin(freshSave(), 1, true); expect(s.stars).toEqual([1]); expect(s.outfits).toEqual(['pirate']);
  });
  it('wins even during a near-catch', () => { const w = make(3); toNear(w); w.time = 0.001; step(w, DT, still); expect(w.status).toBe('won'); });
});

describe('phone and neighbour', () => {
  const setUp = (momAway: number) => {
    const w = make(2), it = w.items.find(i => i.kind === 'distraction')!; w.mom.delay = 0;
    w.player.pos = w.maze.momSpot(it.pos); w.mom.pos = ['M', 'S'].map(c => ({ ...w.maze.find(c)[0].pos })).sort((a, b) => dist(b, it.pos) - dist(a, it.pos))[0]; expect(dist(w.mom.pos, it.pos)).toBeGreaterThan(momAway);
    return { w, it };
  };
  it('does not stop Mom while she is far away, but keeps ringing', () => {
    const { w, it } = setUp(9); step(w, DT, still); expect(it.ringing).toBe(true); expect(it.taken).toBe(false); expect(w.mom.state).toBe('chase');
  });
  it('holds Mom for five seconds once she gets there', () => {
    const { w, it } = setUp(9); step(w, DT, still); w.player.pos = w.maze.find('S')[0].pos; // Solomiia has run on
    w.mom.pos = w.maze.momSpot(it.pos); step(w, DT, still); expect(w.mom.state).toBe('distracted'); expect(it.taken).toBe(true);
    let t = 0; while (w.mom.state === 'distracted' && t < 9) { step(w, DT, still); t += DT; } expect(t).toBeCloseTo(CONFIG.distraction.time, 1);
  });
  it('does nothing when Mom passes before Solomiia has set it off', () => {
    const { w, it } = setUp(9); w.player.pos = w.maze.find('S')[0].pos; w.mom.pos = w.maze.momSpot(it.pos); step(w, DT, still); expect(w.mom.state).toBe('chase');
  });
});

describe('starting from scratch', () => {
  it('forgets levels, stars and outfits for good, and keeps only the sound setting', () => {
    const box = new Map<string, string>(); (globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) };
    const s = { ...afterWin(afterWin(freshSave(), 1, true), 6, true), muted: true }; expect(hasProgress(s)).toBe(true);
    const after = resetSave(s); expect(after).toEqual({ ...freshSave(), muted: true }); expect(loadSave()).toEqual(after); expect(hasProgress(after)).toBe(false);
    delete (globalThis as { localStorage?: unknown }).localStorage;
  });
});
