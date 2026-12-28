import { CONFIG, type PigId } from '../config';
import { dist, norm, type Vec } from './maze';
import type { Item, ItemKind, World } from './types';

const KIND: Record<string, ItemKind> = { o: 'mission', c: 'snack', i: 'ice', s: 'wheels', p: 'puddle', g: 'gum', d: 'distraction' };
/** Off-centre so there is always clean floor to run past. */
const OFFSET: Partial<Record<ItemKind, Vec>> = { puddle: { x: 1, z: 0.9 }, gum: { x: -1, z: -0.9 }, distraction: { x: -1.35, z: -1.35 } };

export function spawnItems(w: World) {
  const count: Partial<Record<ItemKind, number>> = {};
  for (const [ch, kind] of Object.entries(KIND)) for (const t of w.maze.find(ch)) {
    const n = count[kind] = (count[kind] ?? -1) + 1, o = OFFSET[kind] ?? { x: 0, z: 0 };
    const item: Item = { id: w.nextId++, kind, pos: { x: t.pos.x + o.x, z: t.pos.z + o.z }, taken: false, variant: n };
    if (kind === 'mission') {
      item.mission = w.level.mission;
      if (item.mission === 'yarn') { item.rolls = CONFIG.mission.yarnRolls; item.trail = [{ ...item.pos }]; }
    }
    w.items.push(item);
  }
  if (w.school) for (let i = 0; i < (w.level.school?.borrowed ?? 0); i++) { // friends have borrowed the rest
    const n = w.items.filter(x => x.kind === 'mission').length; w.items.push({ id: w.nextId++, kind: 'mission', mission: w.level.mission, pos: { ...w.school.kids[i].pos }, taken: false, variant: n, onKid: i });
  }
  if (w.level.mission === 'sock') // the third sock is on Johnson's head
    w.items.push({ id: w.nextId++, kind: 'mission', mission: 'sock', pos: { ...w.pigs.johnson.pos }, taken: false, variant: 2, onPig: true });
}
function flee(w: World, it: Item, dt: number) {
  const p = w.player.pos, d = dist(p, it.pos); it.moving = false;
  if (d > CONFIG.mission.duckSee) return;
  // Pick the free direction that gets furthest from Solomiia.
  let best: Vec | null = null, score = -Infinity;
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, v = { x: Math.cos(a), z: Math.sin(a) }, q = { x: it.pos.x + v.x * 0.8, z: it.pos.z + v.z * 0.8 };
    if (!w.maze.clear(it.pos, q, 0.45, false)) continue;
    const s = dist(q, p) + (it.dir ? 0.25 * (v.x * it.dir.x + v.z * it.dir.z) : 0);
    if (s > score) { score = s; best = v; }
  }
  if (!best) return;
  it.dir = best; it.moving = true;
  it.pos = w.maze.collide({ x: it.pos.x + best.x * CONFIG.mission.duckSpeed * dt, z: it.pos.z + best.z * CONFIG.mission.duckSpeed * dt }, 0.45, false);
}
function roll(w: World, it: Item, dt: number) {
  const M = CONFIG.mission;
  if (!it.route?.length) {
    it.moving = false;
    if (!it.rolls || dist(it.pos, w.player.pos) > M.yarnSee) return;
    it.rolls--; it.route = [];
    const D = w.maze.distances(w.player.pos, false); let t = w.maze.nearestTile(it.pos, false), len = 0, prev = -1;
    while (len < M.yarnRoll) {
      const n = w.maze.neighbours(t.c, t.r, false).filter(q => w.maze.key(q.c, q.r) !== prev)
        .sort((a, b) => D[w.maze.key(b.c, b.r)] - D[w.maze.key(a.c, a.r)])[0];
      if (!n) break;
      prev = w.maze.key(t.c, t.r); const a = w.maze.pos(t.c, t.r), b = w.maze.pos(n.c, n.r); len += dist(a, b); it.route.push(b); t = n;
    }
    // Never stop in a doorway: finish in a full cell.
    if (it.route.length > 1 && !w.maze.isCell(t.c, t.r)) it.route.pop();
    w.events.push({ type: 'yarn', item: it });
    return;
  }
  it.moving = true;
  let left = M.yarnSpeed * dt;
  while (left > 0 && it.route.length) {
    const g = it.route[0], d = dist(it.pos, g);
    if (d <= left) { it.pos = { ...g }; it.trail!.push({ ...g }); it.route.shift(); left -= d; }
    else { it.dir = norm({ x: g.x - it.pos.x, z: g.z - it.pos.z }); it.pos = { x: it.pos.x + it.dir.x * left, z: it.pos.z + it.dir.z * left }; left = 0; }
  }
}
export function updateItems(w: World, dt: number) {
  const p = w.player, c = CONFIG.player;
  for (const it of w.items) {
    if (it.taken && it.back) { it.back = Math.max(0, it.back - dt); if (!it.back) it.taken = false; }
    if (it.taken) continue;
    if (it.onKid !== undefined) it.pos = { ...w.school!.kids[it.onKid].pos };
    if (it.onPig) it.pos = { ...w.pigs.johnson.pos };
    if (it.mission === 'duck') flee(w, it, dt);
    if (it.mission === 'yarn') roll(w, it, dt);
    const d = dist(p.pos, it.pos);
    if (it.kind === 'puddle' || it.kind === 'gum') {
      if (d < CONFIG.hazardRadius && p.slow <= 0 && p.slowCool <= 0) { p.slow = c.slowTime; w.events.push({ type: 'slow', item: it }); }
    } else if (it.kind === 'distraction') {
      if (!it.ringing && d < CONFIG.distraction.radius) { it.ringing = true; w.events.push({ type: 'ring', item: it }); }
      if (it.ringing && dist(w.mom.pos, it.pos) < CONFIG.distraction.momRadius && w.mom.state === 'chase' && w.mom.delay <= 0 && !w.near.active) {
        it.taken = true; it.ringing = false; w.mom.state = 'distracted'; w.mom.timer = w.mom.total = CONFIG.distraction.time; w.mom.distraction = it; w.mom.speed = 0;
        w.events.push({ type: 'distract', item: it });
      }
    } else if (it.onPig ? p.still >= CONFIG.mission.sockStill : d < (it.onKid !== undefined ? CONFIG.school.five : c.pickRadius)) take(w, it);
  }
}
function take(w: World, it: Item) {
  it.taken = true; const p = w.player;
  w.events.push({ type: 'pick', item: it });
  if (it.kind === 'snack') { // fills an empty pig up again; a full one gets rounder, for a longer clean-up
    w.snacks++; const refilled: PigId[] = [];
    for (const g of Object.values(w.pigs)) { if (g.loaded) g.snacks++; else { g.loaded = true; g.snacks = 0; refilled.push(g.id); } g.eating = 1.4; }
    if (refilled.length) w.events.push({ type: 'refill', pigs: refilled });
  }
  else if (it.kind === 'ice' || it.kind === 'wheels') { p.boost = CONFIG.player.boostTime; p.slow = 0; p.boostKind = it.kind; it.back = CONFIG.player.boostReturn; }
  else if (it.kind === 'mission') {
    w.found++;
    if (it.mission === 'toy' && it.variant === 0) { // squeaky duck: Mom hears it
      w.mom.sprint = CONFIG.mom.sprintTime; w.mom.replanIn = 0; if (w.mom.state === 'distracted') w.mom.timer = 0;
      w.events.push({ type: 'alert' });
    }
    if (!w.items.some(i => i.kind === 'mission' && !i.taken)) { w.missionDone = true; w.events.push({ type: 'missionDone' }); }
  }
}
