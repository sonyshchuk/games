import { CONFIG, PIGS, type PigId } from '../config';
import { dist, norm, type Vec } from './maze';
import { behind } from './player';
import type { Poop, World } from './types';

export const cleaningTime = (pig: PigId, snacks: number) =>
  CONFIG.poop.base[pig] + Math.min(CONFIG.poop.maxBonus, snacks * CONFIG.poop.perSnack);
/** 0 (slim) .. 1 (very round) */
export const roundness = (w: World, id: PigId) =>
  w.pigs[id].loaded ? Math.min(1, w.pigs[id].snacks * CONFIG.poop.perSnack / CONFIG.poop.maxBonus) : 0;

export function updatePigs(w: World, dt: number) {
  for (const id of PIGS) {
    const g = w.pigs[id], gap = id === 'capybara' ? CONFIG.pigs.capybaraGap : CONFIG.pigs.johnsonGap;
    const t = behind(w, gap), d = dist(g.pos, t), old = g.pos;
    const step = Math.min(d, Math.max(6.5, d * 6) * dt);
    if (d > 0.02) g.pos = { x: old.x + (t.x - old.x) * step / d, z: old.z + (t.z - old.z) * step / d };
    g.speed = dt > 0 ? step / dt : 0;
    if (g.speed > 0.6) g.dir = norm({ x: t.x - old.x, z: t.z - old.z });
    g.pooping = Math.max(0, g.pooping - dt); g.eating = Math.max(0, g.eating - dt);
  }
}
/** Returns null when that pig is already empty: it needs a snack first. */
export function dropPoop(w: World, id: PigId, auto = false): Poop | null {
  const g = w.pigs[id];
  if (!g.loaded || w.status !== 'playing') return null;
  const time = cleaningTime(id, g.snacks);
  let trail: Vec[] = [];
  if (id === 'johnson') {
    for (let b = CONFIG.poop.trailStart; b <= CONFIG.poop.trailStart + CONFIG.poop.trailLength; b += CONFIG.poop.trailStep) {
      const q = behind(w, b);
      // Only the first unbroken stretch that Mom can walk along; she never sweeps through a kid-only gap.
      if (!w.maze.free(q, CONFIG.mom.radius, false)) { if (trail.length) break; continue; }
      if (trail.length && dist(q, trail[trail.length - 1]) < 0.05) break;
      trail.push(q);
    }
  }
  // Capybara's lands just beside him, so neither pig ends up standing in it.
  const beside = [1, -1].map(k => ({ x: g.pos.x + g.dir.z * 0.5 * k, z: g.pos.z - g.dir.x * 0.5 * k })).find(q => w.maze.clear(g.pos, q, 0.3, false));
  const pos = trail[0] ?? beside ?? { ...g.pos };
  if (!trail.length) trail = [w.maze.momSpot(pos)];
  const poop: Poop = { id: w.nextId++, pig: id, pos, trail, time, cleaned: 0 };
  g.loaded = false; g.pooping = 1;
  w.poops.push(poop); w.queue.push(poop);
  w.events.push({ type: 'poop', poop, auto });
  return poop;
}
