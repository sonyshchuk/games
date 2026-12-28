import { CONFIG, PIGS } from '../config';
import type { LevelDef } from '../levels';
import { spawnItems, updateItems } from './items';
import { dist, Maze, norm, type Vec } from './maze';
import { clearToPlayer, momBusy, updateMom } from './mom';
import { dropPoop, updatePigs } from './pigs';
import { updatePlayer } from './player';
import { createSchool, updateHall, updateSchool } from './school';
import type { Input, PigSim, World } from './types';

function pig(id: PigSim['id'], pos: Vec, dir: Vec): PigSim {
  return { id, pos: { ...pos }, dir: { ...dir }, speed: 0, loaded: true, snacks: 0, pooping: 0, eating: 0 };
}
/** What stays packed when Mom catches her in the long school level. */
export interface Carry { items: number[]; time: number }
export const carryOf = (w: World): Carry | null => (w.school ? { items: w.items.filter(i => i.kind === 'mission' && i.taken).map(i => i.variant), time: w.time } : null);
let games = 1;
export function createWorld(level: LevelDef, carry: Carry | null = null, seed = games++): World {
  const maze = new Maze(level.map), start = maze.find('S')[0].pos, from = maze.find('M')[0].pos;
  // Put Mom exactly `startBehind` metres back along the path, and let Solomiia face away from her.
  const route = maze.path(start, from, false); let left = CONFIG.mom.startBehind, a = start, momPos = from;
  for (const b of route.slice(1)) {
    const d = dist(a, b);
    if (d >= left) { momPos = { x: a.x + (b.x - a.x) * left / d, z: a.z + (b.z - a.z) * left / d }; break; }
    left -= d; a = b;
  }
  const dir = norm({ x: start.x - route[1].x, z: start.z - route[1].z });
  const history: Vec[] = []; for (let i = 20; i >= 0; i--) history.push({ x: start.x - dir.x * i * 0.15, z: start.z - dir.z * i * 0.15 });
  const at = (b: number) => ({ x: start.x - dir.x * b, z: start.z - dir.z * b });
  const w: World = {
    level, maze, status: 'playing', time: carry ? Math.max(60, carry.time) : level.time, elapsed: 0,
    player: { pos: { ...start }, vel: { x: 0, z: 0 }, dir, boost: 0, slow: 0, slowCool: 0, still: 0, inGap: 0, boostKind: null, history },
    mom: { pos: momPos, dir: { ...dir }, state: 'chase', speed: 0, path: [], replanIn: 0, pause: 0, cornerCool: 0, search: null, timer: 0, total: 1, sprint: 0,
      job: null, distraction: null, delay: CONFIG.mom.startDelay, gasp: 0, breath: 0, run: 0 },
    pigs: { capybara: pig('capybara', at(CONFIG.pigs.capybaraGap), dir), johnson: pig('johnson', at(CONFIG.pigs.johnsonGap), dir) },
    items: [], poops: [], queue: [], found: 0, missionDone: false, snacks: 0, safe: false, finish: 0, school: createSchool(level, maze, start, seed),
    near: { active: false, left: 0, armed: true }, events: [], nextId: 1,
  };
  spawnItems(w);
  if (carry) for (const i of w.items) if (i.kind === 'mission' && carry.items.includes(i.variant)) { i.taken = true; w.found++; }
  return w;
}
/** Game speed right now: 1, or slow motion during a near-catch. */
export const timeScale = (w: World) => (w.near.active ? CONFIG.near.scale : 1);
export const loadedPigs = (w: World) => PIGS.filter(p => w.pigs[p].loaded);

function lose(w: World) {
  w.mom.state = 'lunge'; w.mom.speed = 0; w.near.active = false; w.status = 'caught'; w.events.push({ type: 'caught' });
}
/** Advance by `real` seconds of wall-clock time. Slow motion scales game time only. */
export function step(w: World, real: number, input: Input) {
  if (w.status !== 'playing') return;
  if (input.poop) {
    const p = dropPoop(w, input.poop);
    if (p && w.near.active) { w.near.active = false; w.near.armed = false; w.events.push({ type: 'nearEnd', escaped: true }); }
  }
  const dt = real * timeScale(w);
  w.elapsed += dt; w.safe = !!w.school && w.maze.inClass(w.player.pos);
  if (w.finish > 0) { // everything is packed: one happy moment, then it is over
    w.finish -= dt; w.mom.speed = 0; updatePlayer(w, dt, input.move); updatePigs(w, dt); updateSchool(w, dt); if (w.finish <= 0) { w.status = 'won'; w.events.push({ type: 'won' }); } return;
  }
  if (!w.safe) w.time -= dt;
  if (w.time <= 0) { w.time = 0; w.near.active = false; w.status = 'won'; w.events.push({ type: 'won' }); return; }
  if (w.near.active) {
    w.near.left -= real;
    if (w.near.left <= 0) {
      w.near.active = false; w.near.armed = false;
      if (w.level.id === 1) { dropPoop(w, loadedPigs(w)[0], true); w.events.push({ type: 'nearEnd', escaped: true }); }
      else { w.events.push({ type: 'nearEnd', escaped: false }); lose(w); return; }
    }
  }
  const acting = !!w.school?.hall.show; updatePlayer(w, dt, acting ? { x: 0, z: 0 } : input.move); updatePigs(w, dt); updateItems(w, dt); updateSchool(w, dt); if (w.school) updateHall(w, dt, Math.hypot(input.move.x, input.move.z) > 0.3);
  if (w.school && w.missionDone) { w.finish = CONFIG.school.finish; w.near.active = false; return; }
  if (!w.near.active) updateMom(w, dt); else w.mom.speed = 1.2;
  const d = dist(w.mom.pos, w.player.pos);
  if (d > CONFIG.near.rearm) w.near.armed = true;
  if (momBusy(w) || w.queue.length || w.near.active || w.mom.delay > 0) return;
  if (d <= CONFIG.near.distance && w.near.armed && loadedPigs(w).length && clearToPlayer(w)) {
    w.near.active = true; w.near.left = CONFIG.near.window; w.events.push({ type: 'nearStart' });
  } else if ((d <= CONFIG.mom.catchDistance || (w.player.inGap > CONFIG.mom.tunnelReachTime && d <= CONFIG.near.distance)) && clearToPlayer(w)) lose(w);
}
