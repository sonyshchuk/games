import { CONFIG } from '../config';
import { dist, norm, type Vec } from './maze';
import { searchSpot } from './school';
import type { World } from './types';

export const momBusy = (w: World) => w.mom.state !== 'chase' && w.mom.state !== 'lunge';

/** Walk towards `goal` on the maze grid; returns the distance left when it is in plain sight. */
function walk(w: World, goal: Vec, speed: number, dt: number) {
  const m = w.mom, c = CONFIG.mom;
  m.cornerCool = Math.max(0, m.cornerCool - dt);
  if (m.pause > 0) { m.pause -= dt; m.speed = m.run = 0; return; }
  m.replanIn -= dt;
  if (m.replanIn <= 0 || !m.path.length) { m.path = [...w.maze.path(m.pos, goal, false), goal]; m.replanIn = c.replan; }
  let i = m.path.length - 1;
  while (i > 0 && !w.maze.clear(m.pos, m.path[i], c.radius, false)) i--;
  const target = m.path[i], d = dist(m.pos, target);
  if (d < 0.05) { m.path = m.path.slice(i + 1); m.speed = 0; return; }
  const want = norm({ x: target.x - m.pos.x, z: target.z - m.pos.z });
  const turn = Math.acos(Math.max(-1, Math.min(1, want.x * m.dir.x + want.z * m.dir.z)));
  m.dir = want;
  if (turn > c.cornerAngle && m.cornerCool <= 0) { m.pause = c.cornerPause; m.cornerCool = c.cornerCooldown; return; }
  m.run = Math.min(speed, m.run + c.accel[w.level.id - 1] * dt);
  const step = Math.min(d, m.run * dt), old = m.pos;
  m.pos = w.maze.collide({ x: old.x + want.x * step, z: old.z + want.z * step }, c.radius, false);
  m.speed = dist(old, m.pos) / dt;
}
export function updateMom(w: World, dt: number) {
  const m = w.mom, c = CONFIG.mom;
  m.sprint = Math.max(0, m.sprint - dt); m.gasp = Math.max(0, m.gasp - dt);
  // A poop always wins over whatever she was doing (except cleaning the previous one).
  if (w.queue.length && m.state !== 'toPoop' && m.state !== 'cleaning') {
    m.job = w.queue.shift()!; m.state = 'toPoop'; m.path = []; m.replanIn = 0; m.pause = 0; m.distraction = null;
    m.gasp = 0.7; w.events.push({ type: 'gasp', pig: m.job.pig });
  }
  const speed = c.speed[w.level.id - 1] * (m.sprint > 0 ? c.sprint : 1) * (w.school?.hall.momIn ? CONFIG.school.tiptoe : 1);
  if (m.state === 'cleaning' || m.state === 'distracted' || m.state === 'watch' || m.gasp > 0 || m.breath > 0) m.run = 0;
  // Solomiia slipped into a classroom: Mom loses her and looks elsewhere until she comes out again.
  if (w.safe && m.state === 'chase' && m.delay <= 0) { m.state = 'search'; m.path = []; m.search = searchSpot(w); w.events.push({ type: 'hide' }); }
  else if (!w.safe && m.state === 'search') { m.state = 'chase'; m.path = []; m.replanIn = 0; w.events.push({ type: 'spotted' }); }
  if (m.state === 'search') {
    if (m.breath > 0) { m.breath -= dt; m.speed = 0; return; }
    if (dist(m.pos, m.search!) < 0.8) m.search = searchSpot(w); walk(w, m.search!, speed * 0.8, dt);
  } else if (m.state === 'toPoop') {
    const spot = m.job!.trail[0], reach = m.job!.pig === 'capybara' ? 0.66 : 0.3;
    if (m.gasp <= 0 && dist(m.pos, spot) <= reach) {
      m.state = 'cleaning'; m.timer = m.total = m.job!.time; m.speed = 0;
      w.events.push({ type: 'cleanStart', pig: m.job!.pig });
    } else if (m.gasp > 0) m.speed = 0;
    else walk(w, spot, speed, dt);
  } else if (m.state === 'cleaning') {
    const j = m.job!; m.timer -= dt; j.cleaned = Math.min(1, 1 - m.timer / m.total); m.speed = 0;
    if (j.trail.length > 1) {
      const f = j.cleaned * (j.trail.length - 1), i = Math.min(j.trail.length - 2, Math.floor(f)), a = j.trail[i], b = j.trail[i + 1];
      const to = { x: a.x + (b.x - a.x) * (f - i), z: a.z + (b.z - a.z) * (f - i) };
      m.pos = to; m.dir = norm({ x: b.x - a.x, z: b.z - a.z }); m.speed = 1;
    } else if (dist(m.pos, j.pos) > 0.1) m.dir = norm({ x: j.pos.x - m.pos.x, z: j.pos.z - m.pos.z });
    if (m.timer <= 0) {
      j.cleaned = 1; w.poops = w.poops.filter(p => p !== j); w.events.push({ type: 'cleanEnd', pig: j.pig });
      m.job = null; m.state = 'chase'; m.replanIn = 0; m.breath = w.queue.length ? 0 : c.breather[w.level.id - 1]; w.near.armed = true;
    }
  } else if (m.state === 'distracted') {
    m.timer -= dt; m.speed = 0;
    if (m.timer <= 0) { m.state = 'chase'; m.distraction = null; m.replanIn = 0; }
  } else if (m.state === 'chase') {
    if (m.delay > 0) { m.delay -= dt; m.speed = 0; return; }
    if (m.breath > 0) { m.breath -= dt; m.speed = 0; return; }
    walk(w, w.player.pos, speed, dt);
  }
}
export function clearToPlayer(w: World) {
  return w.maze.clear(w.mom.pos, w.player.pos, 0.2, false) || w.player.inGap > CONFIG.mom.tunnelReachTime;
}
