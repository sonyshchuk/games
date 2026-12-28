import { CONFIG } from '../config';
import type { LevelDef } from '../levels';
import { dist, norm, type Maze, type Vec } from './maze';
import type { Kid, School, World } from './types';

const rnd = (s: School) => { s.seed = (s.seed * 16807) % 2147483647; return s.seed / 2147483647; };
/** Middles of all corridor cells, where grown-ups can walk too. */
const corridor = (m: Maze) => { const out: Vec[] = []; for (let r = 1; r < m.rows; r += 2) for (let c = 1; c < m.cols; c += 2) if (!m.solid(c, r) && !m.inClass(m.pos(c, r))) out.push(m.pos(c, r)); return out; };
const doors = (m: Maze) => m.find('k').filter(k => m.neighbours(k.c, k.r, true).some(n => m.inClass(m.pos(n.c, n.r)))).map(k => k.pos);

export function createSchool(level: LevelDef, m: Maze, start: Vec, seed: number): School | null {
  if (!level.school) return null;
  const C = CONFIG.school, s: School = { kids: [], phase: 'lesson', left: C.lessonTime, bumpCool: 0, seed: seed * 7919 + 1, talker: null }, spots = corridor(m).filter(p => dist(p, start) > 14);
  for (let i = 0; i < C.kids.break; i++) {
    const p = spots[Math.floor(rnd(s) * spots.length)];
    s.kids.push({ id: i, variant: i % 4, pos: { ...p }, dir: { x: 0, z: 1 }, speed: 0, state: i < C.kids.lesson ? 'stroll' : 'away', path: [], replanIn: 0, timer: 0, cool: 0, wave: 0 });
  }
  return s;
}
/** Walks along `k.path`; true when it has arrived. */
function walk(k: Kid, speed: number, dt: number) {
  k.speed = 0; let left = speed * dt; if (!k.path.length) return true; k.speed = speed;
  while (left > 0 && k.path.length) {
    const g = k.path[0], d = dist(k.pos, g); if (d > 0.01) k.dir = norm({ x: g.x - k.pos.x, z: g.z - k.pos.z });
    if (d <= left) { k.pos = { ...g }; k.path.shift(); left -= d; } else { k.pos = { x: k.pos.x + k.dir.x * left, z: k.pos.z + k.dir.z * left }; left = 0; }
  }
  return !k.path.length;
}
/** Each kid keeps to an own lane, so a crowd does not walk through one line. */
const lane = (m: Maze, k: Kid, path: Vec[]) => { const o = (k.id % 3 - 1) * 0.85; return path.map(p => m.collide({ x: p.x + o, z: p.z + o * (k.id % 2 ? 1 : -1) }, 0.45, false)); };

export function updateSchool(w: World, dt: number) {
  const s = w.school; if (!s) return; const C = CONFIG.school, m = w.maze, p = w.player;
  s.bumpCool = Math.max(0, s.bumpCool - dt); s.left -= dt;
  if (s.left <= 0) { // the bell
    s.phase = s.phase === 'lesson' ? 'break' : 'lesson'; s.left = s.phase === 'break' ? C.breakTime : C.lessonTime; w.events.push({ type: 'bell', phase: s.phase }); const out = doors(m).sort((a, b) => dist(a, p.pos) - dist(b, p.pos)).slice(0, 5);
    for (const k of s.kids) if (k.id >= C.kids.lesson) {
      if (s.phase === 'break' && k.state === 'away') { k.pos = { ...out[k.id % out.length] }; k.state = 'stroll'; k.path = []; }
      else if (s.phase === 'lesson' && k.state === 'stroll') { k.state = 'home'; const door = doors(m).sort((a, b) => dist(a, k.pos) - dist(b, k.pos))[0]; k.path = m.path(k.pos, door, true); }
    }
  }
  const spots = corridor(m), here = s.phase === 'break' ? spots.filter(q => dist(q, p.pos) < 17) : [], helpers = s.kids.filter(k => k.state === 'helper' || k.state === 'talk').length;
  for (const k of s.kids) if (k.state !== 'away') k.pos = m.collide(k.pos, 0.28, true);
  for (const k of s.kids) {
    k.cool = Math.max(0, k.cool - dt); k.wave = Math.max(0, k.wave - dt); if (k.state === 'away') continue;
    if (k.state === 'talk') { k.speed = 0; k.dir = norm({ x: w.mom.pos.x - k.pos.x, z: w.mom.pos.z - k.pos.z }); if (w.mom.state !== 'distracted' || s.talker !== k.id) { k.state = 'stroll'; k.cool = C.fiveCool; k.path = []; } continue; }
    if (k.state === 'helper') {
      k.timer -= dt; k.replanIn -= dt; const d = dist(k.pos, w.mom.pos);
      if (d < 1.1 && (w.mom.state === 'chase' || w.mom.state === 'search') && w.mom.delay <= 0 && !w.near.active && !w.queue.length) {
        k.state = 'talk'; s.talker = k.id; w.mom.state = 'distracted'; w.mom.distraction = null; w.mom.timer = w.mom.total = C.talk; w.mom.speed = 0; w.mom.dir = norm({ x: k.pos.x - w.mom.pos.x, z: k.pos.z - w.mom.pos.z }); w.events.push({ type: 'show', kid: k }); continue;
      }
      if (k.timer <= 0) { k.state = 'stroll'; k.cool = C.fiveCool; k.path = []; continue; }
      if (k.replanIn <= 0) { k.replanIn = 0.3; k.path = m.clear(k.pos, w.mom.pos, 0.3, true) ? [{ ...w.mom.pos }] : [...m.path(k.pos, w.mom.pos, true), { ...w.mom.pos }]; if (k.path.length > 2 && m.clear(k.pos, k.path[1], 0.3, true)) k.path.shift(); }
      if (d > 0.8) walk(k, C.helper, dt); else k.speed = 0; continue;
    }
    if (walk(k, s.phase === 'break' ? C.run : C.walk, dt)) {
      if (k.state === 'home') { k.state = 'away'; k.speed = 0; continue; }
      if ((k.timer -= dt) <= 0) { k.timer = rnd(s) * 1.5; const t = m.tile(k.pos), near = m.pos(t.c, t.r), pool = here.length && k.id % 3 ? here : spots, to = pool[Math.floor(rnd(s) * pool.length)]; k.path = lane(m, k, m.path(near, to, false)); }
    }
    // A high five sends the friend off to keep Mom busy.
    if (!k.cool && k.state === 'stroll' && helpers < C.helpers && !w.safe && dist(k.pos, p.pos) < C.five) { k.state = 'helper'; k.timer = C.giveUp; k.replanIn = 0.35; k.wave = 0.6; k.path = []; w.events.push({ type: 'five', kid: k }); continue; }
    if (!s.bumpCool && (w.mom.state === 'chase' || w.mom.state === 'search') && w.mom.speed > 0.5 && dist(k.pos, w.mom.pos) < C.bumpRadius) { s.bumpCool = C.bumpCool + C.bump; w.mom.pause = C.bump; w.mom.run = 0; w.events.push({ type: 'bump', kid: k }); }
  }
}
/** Where Mom looks next while Solomiia is hidden: a corridor cell well away from her. */
export function searchSpot(w: World): Vec {
  const D = w.maze.distances(w.mom.pos, false), far = corridor(w.maze).filter(p => { const t = w.maze.tile(p), d = D[w.maze.key(t.c, t.r)]; return d < Infinity && d > 10 && dist(p, w.player.pos) > CONFIG.school.searchFar; });
  const list = far.length ? far : corridor(w.maze); return list[Math.floor(rnd(w.school!) * list.length)];
}
