import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { createWorld, step } from '../src/sim/game';
import { dist } from '../src/sim/maze';
import type { World } from '../src/sim/types';

/** Runs to the nearest mission item along the maze, the way a player following the arrow would. */
function follow(w: World, seconds: number) {
  let path: { x: number; z: number }[] = [], again = 0;
  for (let t = 0; t < seconds && !w.missionDone && w.status === 'playing'; t += 1 / 60) {
    const left = w.items.filter(i => i.kind === 'mission' && !i.taken), here = w.player.pos;
    const it = left.filter(i => !i.onPig).sort((a, b) => dist(a.pos, here) - dist(b.pos, here))[0];
    let move = { x: 0, z: 0 };
    if (it) { // the sock on Johnson is taken by standing still, so do that last
      if ((again -= 1 / 60) <= 0 || !path.length) { path = [...w.maze.path(here, it.pos, true), it.pos]; again = 0.25; }
      let i = path.length - 1; while (i > 0 && !w.maze.clear(here, path[i], 0.35, true)) i--;
      move = { x: path[i].x - here.x, z: path[i].z - here.z };
    }
    step(w, 1 / 60, { move, poop: null }); w.events.length = 0;
  }
}
describe('missions', () => {
  for (const l of LEVELS) it(`level ${l.id}: everything can be collected inside the time limit`, () => {
    const w = createWorld(l); w.mom.delay = 1e9;
    follow(w, l.time);
    console.log(`L${l.id} mission done after ${w.elapsed.toFixed(0)} s of ${l.time}`);
    expect(w.found).toBe(l.school ? 10 : 3); expect(w.missionDone).toBe(true);
  });
});
