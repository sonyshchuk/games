import { CONFIG } from '../config';
import { dist, norm, type Vec } from './maze';
import type { World } from './types';

export function playerSpeed(w: World) {
  const p = w.player, c = CONFIG.player;
  return c.speed * (p.boost > 0 ? c.boost : 1) * (p.slow > 0 ? c.slow : 1);
}
/** Looks for an opening in direction `d` a little to either side; returns which side it is on, or 0. */
export function besideOpening(w: World, d: Vec): number {
  const p = w.player.pos, r = CONFIG.player.radius, ax = Math.abs(d.x) > Math.abs(d.z);
  for (let o = 0.2; o <= 1.7; o += 0.25) for (const s of [1, -1]) {
    const q = ax ? { x: p.x, z: p.z + s * o } : { x: p.x + s * o, z: p.z };
    const f = ax ? { x: q.x + Math.sign(d.x) * 0.9, z: q.z } : { x: q.x, z: q.z + Math.sign(d.z) * 0.9 };
    if (w.maze.clear(p, q, r, true) && w.maze.clear(q, f, r, true)) return s;
  }
  return 0;
}
/** The walls around Solomiia, for the steering. */
export const feeler = (w: World) => ({
  open: (yaw: number, m: number) => w.maze.clear(w.player.pos, { x: w.player.pos.x + Math.sin(yaw) * m, z: w.player.pos.z + Math.cos(yaw) * m }, CONFIG.player.radius - 0.02, true),
  beside: (yaw: number) => besideOpening(w, { x: Math.sin(yaw), z: Math.cos(yaw) }) !== 0,
});
export function updatePlayer(w: World, dt: number, move: Vec) {
  const p = w.player, c = CONFIG.player;
  p.boost = Math.max(0, p.boost - dt); if (!p.boost) p.boostKind = null;
  if (p.slow > 0) { p.slow = Math.max(0, p.slow - dt); if (!p.slow) p.slowCool = c.slowCooldown; }
  else p.slowCool = Math.max(0, p.slowCool - dt);
  const len = Math.min(1, Math.hypot(move.x, move.z)), max = playerSpeed(w);
  const d = len > 0.05 ? norm(move) : { x: 0, z: 0 }, want = { x: d.x * len * max, z: d.z * len * max };
  const dv = { x: want.x - p.vel.x, z: want.z - p.vel.z }, l = Math.hypot(dv.x, dv.z), k = l > 0 ? Math.min(1, c.accel * dt / l) : 0;
  p.vel.x += dv.x * k; p.vel.z += dv.z * k;
  const old = p.pos, target = { x: old.x + p.vel.x * dt, z: old.z + p.vel.z * dt };
  let next = w.maze.collide(target, c.radius, true);
  // Corner help: if a wall stops her but an opening is close by, slide her towards it.
  const step = Math.hypot(p.vel.x, p.vel.z) * dt, ax = Math.abs(d.x) > 0.85, az = Math.abs(d.z) > 0.85;
  if (len > 0.3 && (ax || az) && dist(old, next) < step * 0.35) {
    const side = besideOpening(w, d);
    if (side) next = w.maze.collide(ax ? { x: old.x, z: old.z + side * step } : { x: old.x + side * step, z: old.z }, c.radius, true);
  }
  p.pos = next;
  const moved = dist(old, next) / Math.max(dt, 1e-6);
  p.still = moved < c.still ? p.still + dt : 0;
  if (len > 0.05) p.dir = d;
  const t = w.maze.tile(p.pos);
  p.inGap = w.maze.isKid(t.c, t.r) ? p.inGap + dt : 0;
  if (dist(p.history[p.history.length - 1], p.pos) > 0.15) { p.history.push({ ...p.pos }); if (p.history.length > 120) p.history.shift(); }
}
/** Point `back` metres behind Solomiia along the way she actually ran. */
export function behind(w: World, back: number): Vec {
  const h = w.player.history; let a = w.player.pos, left = back;
  for (let i = h.length - 1; i >= 0; i--) {
    const d = dist(a, h[i]);
    if (d >= left && d > 0) return { x: a.x + (h[i].x - a.x) * left / d, z: a.z + (h[i].z - a.z) * left / d };
    left -= d; a = h[i];
  }
  return { ...h[0] };
}
