import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { LEVELS } from '../src/levels';
import { carryOf, createWorld, step } from '../src/sim/game';
import { dist } from '../src/sim/maze';
import { dropPoop } from '../src/sim/pigs';
import { afterWin, freshSave } from '../src/save';
import type { GameEvent, World } from '../src/sim/types';

const DT = 1 / 60, still = { move: { x: 0, z: 0 } }, L = LEVELS[5], C = CONFIG.school;
const make = () => createWorld(L, null, 3);
const run = (w: World, secs: number, stop = () => false) => { const seen: GameEvent[] = []; for (let t = 0; t < secs && !stop() && w.status === 'playing'; t += DT) { step(w, DT, still); seen.push(...w.events.splice(0)); } return seen; };
const inside = (w: World) => { const k = [...w.maze.rooms[0]][0]; return w.maze.pos(k % w.maze.cols, Math.floor(k / w.maze.cols)); };

describe('school level', () => {
  it('is the last level, ten minutes long, with ten things to find', () => {
    const w = make(); expect(LEVELS.at(-1)).toBe(L); expect(w.time).toBe(600); expect(w.items.filter(i => i.kind === 'mission')).toHaveLength(10); expect(w.items.filter(i => i.onKid !== undefined)).toHaveLength(2);
  });
  it('has four classrooms with at least one door each, and no way in for Mom', () => {
    const w = make(); expect(w.maze.rooms).toHaveLength(4); const D = w.maze.distances(w.mom.pos, false);
    for (const r of w.maze.rooms) for (const k of r) expect(D[k]).toBe(Infinity);
  });
  it('in a classroom the clock stands still, Mom never catches her and goes looking elsewhere', () => {
    const w = make(); w.mom.delay = 0; w.player.pos = inside(w); run(w, 1); const t = w.time; const seen = run(w, 60);
    expect(w.status).toBe('playing'); expect(w.time).toBe(t); expect(w.mom.state === 'search' || w.mom.state === 'distracted').toBe(true); expect(w.near.active).toBe(false);
    expect(seen.some(e => e.type === 'nearStart')).toBe(false); expect(dist(w.mom.pos, w.player.pos)).toBeGreaterThan(6);
    w.player.pos = w.maze.find('S')[0].pos; const after = run(w, 6, () => w.mom.state === 'chase'); expect(after.some(e => e.type === 'spotted')).toBe(true); expect(w.time).toBeLessThan(t);
  });
  it('a high five sends a friend to Mom, who then has to look at a drawing', () => {
    const w = make(); w.mom.delay = 0; const k = w.school!.kids.find(x => x.state === 'stroll' && x.id >= 2)!; k.pos = { x: w.player.pos.x + 0.5, z: w.player.pos.z };
    const seen = run(w, 15, () => w.mom.state === 'distracted'); expect(seen.some(e => e.type === 'five')).toBe(true); expect(seen.some(e => e.type === 'show')).toBe(true);
    let t = 0; while (w.mom.state === 'distracted' && t < 10) { step(w, DT, still); t += DT; } expect(t).toBeCloseTo(C.talk, 0); step(w, DT, still); expect(k.cool).toBeGreaterThan(20);
  });
  it('kids in the way hold Mom up, but Solomiia runs past them', () => {
    const w = make(); w.mom.delay = 0; run(w, 2); const k = w.school!.kids[3]; k.pos = { x: w.mom.pos.x + w.mom.dir.x * 0.6, z: w.mom.pos.z + w.mom.dir.z * 0.6 }; k.path = []; k.timer = 9; k.state = 'stroll';
    const seen = run(w, 1); expect(seen.some(e => e.type === 'bump')).toBe(true); expect(w.mom.speed).toBe(0);
  });
  it('the bell fills the corridors at break and empties them again', () => {
    const w = make(); w.player.pos = inside(w); const out = () => w.school!.kids.filter(k => k.state !== 'away').length; expect(out()).toBe(C.kids.lesson);
    run(w, C.lessonTime + 1); expect(w.school!.phase).toBe('break'); expect(out()).toBe(C.kids.break); run(w, C.breakTime + 40); expect(w.school!.phase).toBe('lesson'); expect(out()).toBeLessThanOrEqual(C.kids.lesson + 1);
  });
  it('kids never walk through walls', () => {
    const w = make(); w.mom.delay = 1e9; for (let t = 0; t < 200; t += DT) { step(w, DT, still); w.events.length = 0; for (const k of w.school!.kids) if (k.state !== 'away') expect(w.maze.free(k.pos, 0.2, true), `kid ${k.id} ${k.state} at ${k.pos.x.toFixed(1)},${k.pos.z.toFixed(1)}`).toBe(true); if (w.status !== 'playing') break; }
  });
  it('packing all ten things wins right away, with the star', () => {
    const w = make(); w.mom.delay = 1e9; for (const i of w.items.filter(x => x.kind === 'mission')) { if (i.onKid !== undefined) w.player.pos = { ...w.school!.kids[i.onKid].pos }; else w.player.pos = { ...i.pos }; step(w, DT, still); }
    expect(w.missionDone).toBe(true); run(w, C.finish + 0.5); expect(w.status).toBe('won'); expect(w.time).toBeGreaterThan(500); expect(afterWin(freshSave(), 6, w.missionDone).outfits).toContain('grad');
  });
  it('when Mom catches her, everything packed stays packed', () => {
    const w = make(), i = w.items.find(x => x.kind === 'mission')!; w.mom.delay = 1e9; w.player.pos = { ...i.pos }; step(w, DT, still); w.time = 432; const again = createWorld(L, carryOf(w), 4);
    expect(again.found).toBe(1); expect(again.time).toBe(432); expect(again.items.filter(x => x.kind === 'mission' && !x.taken)).toHaveLength(9);
  });
  it('on stage Solomiia performs: Mom watches, nobody is caught, and the pigs are full again', () => {
    const w = make(), h = w.school!.hall; w.mom.delay = 0; dropPoop(w, 'capybara'); run(w, 30, () => !w.poops.length); expect(w.pigs.capybara.loaded).toBe(false);
    w.player.pos = { ...h.spot }; w.mom.pos = { x: h.spot.x, z: h.spot.z + 3 }; w.mom.state = 'chase'; const seen = run(w, 0.5); expect(seen.some(e => e.type === 'show-on')).toBe(true); expect(w.mom.state).toBe('watch');
    const more = run(w, C.show + 0.2); expect(more.some(e => e.type === 'show-off')).toBe(true); expect(more.some(e => e.type === 'nearStart' || e.type === 'caught')).toBe(false); expect(w.pigs.capybara.loaded).toBe(true);
    expect(h.cool).toBeGreaterThan(40); // the stage rests, so it is no place to stay
  });
  it('running off the stage ends the performance early', () => {
    const w = make(), h = w.school!.hall; w.mom.delay = 1e9; w.player.pos = { ...h.spot }; run(w, 2); expect(h.show).toBeGreaterThan(0); step(w, DT, { move: { x: 0, z: 1 } }); expect(h.show).toBe(0);
  });
  it('Dad stops Mom when she comes past him, and not again right away', () => {
    const w = make(), h = w.school!.hall; w.player.pos = { x: h.rect.x0 + 1, z: h.rect.z1 - 1 }; w.mom.delay = 0; w.mom.pos = { x: h.dad.x + 1.5, z: h.dad.z }; const seen = run(w, 0.2); expect(seen.some(e => e.type === 'dad')).toBe(true); expect(w.mom.state).toBe('distracted');
    run(w, C.dadHold + 0.2, () => w.mom.state === 'chase'); expect(w.mom.state).toBe('chase'); expect(h.dadCool).toBeGreaterThan(15);
  });
  it('Mom tiptoes in the hall', () => {
    const w = make(), h = w.school!.hall; w.school!.kids.forEach(k => { k.state = 'away'; }); h.dadCool = 99; w.mom.delay = 0; w.mom.pos = { x: h.rect.x0 + 1, z: h.rect.z1 - 2 }; w.player.pos = { x: h.rect.x1 - 1, z: h.rect.z1 - 2 }; let top = 0; for (let t = 0; t < 3; t += DT) { step(w, DT, still); w.events.length = 0; top = Math.max(top, w.mom.speed); } expect(top).toBeLessThan(CONFIG.mom.speed[5] * C.tiptoe + 0.05); expect(top).toBeGreaterThan(1);
  });
});
