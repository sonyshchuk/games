import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/levels';
import { createWorld } from '../src/sim/game';
import { dist } from '../src/sim/maze';

for (const L of LEVELS) describe(`level ${L.id} ${L.name}`, () => {
  const w = createWorld(L), m = w.maze, start = w.player.pos;
  const kid = m.distances(start, true), mom = m.distances(w.mom.pos, false);
  const cells: { c: number; r: number }[] = [];
  for (let r = 1; r < m.rows; r += 2) for (let c = 1; c < m.cols; c += 2) if (!m.solid(c, r)) cells.push({ c, r });

  it('has a well-formed map', () => {
    expect(m.find('S')).toHaveLength(1); expect(m.find('M')).toHaveLength(1);
    const total = L.school ? 10 : 3; expect(m.find('o')).toHaveLength(total - (L.mission === 'sock' ? 1 : 0) - (L.school?.borrowed ?? 0));
    expect(w.items.filter(i => i.kind === 'mission')).toHaveLength(total);
    expect(m.find('d')).toHaveLength(2); expect(m.find('i').length).toBeGreaterThan(0); expect(m.find('s').length).toBeGreaterThan(0);
    expect(m.find('c').length).toBeGreaterThanOrEqual(3); expect(m.find('k').length).toBeGreaterThanOrEqual(3);
    for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) {
      const ch = m.char(c, r), wall = (r % 2) + (c % 2) === 1;
      expect(wall ? '#=%k '.includes(ch) : r % 2 ? !'#=%k '.includes(ch) : ch === '+', `tile ${c},${r} "${ch}"`).toBe(true);
    }
  });
  it('every open cell, mission item and snack is reachable by Solomiia', () => {
    for (const t of cells) expect(kid[m.key(t.c, t.r)], `cell ${t.c},${t.r}`).toBeLessThan(Infinity);
    for (const i of w.items) { const t = m.tile(i.pos); expect(kid[m.key(t.c, t.r)], `${i.kind} ${i.id}`).toBeLessThan(Infinity); expect(m.free(i.pos, 0.35, true) || i.onPig || i.onKid !== undefined).toBe(true); }
  });
  it('Mom can reach every open area except kid-only shortcuts and classrooms', () => {
    for (const t of cells) if (m.inClass(m.pos(t.c, t.r))) expect(mom[m.key(t.c, t.r)], `classroom ${t.c},${t.r}`).toBe(Infinity); else expect(mom[m.key(t.c, t.r)], `cell ${t.c},${t.r}`).toBeLessThan(Infinity);
    for (const k of m.find('k')) expect(m.open(k.c, k.r, false)).toBe(false);
  });
  it('shortcuts really are shorter for Solomiia', () => {
    for (const k of m.find('k')) {
      const [a, b] = m.neighbours(k.c, k.r, true); expect(b, `gap ${k.c},${k.r} must connect two cells`).toBeTruthy();
      expect(m.distances(m.pos(a.c, a.r), false)[m.key(b.c, b.r)], `gap ${k.c},${k.r}`).toBeGreaterThan(8);
    }
  });
  it('dead ends are short and hold a reward', () => {
    for (const t of cells) if (m.neighbours(t.c, t.r, true).length === 1) {
      const next = m.neighbours(t.c, t.r, true)[0], cell = { c: next.c * 2 - t.c, r: next.r * 2 - t.r };
      expect(m.neighbours(cell.c, cell.r, true).length, `dead end ${t.c},${t.r} too long`).toBeGreaterThan(2);
      expect('ocisd', `dead end ${t.c},${t.r} has no reward`).toContain(m.inClass(m.pos(t.c, t.r)) ? 'o' : m.char(t.c, t.r));
    }
  });
  it('Mom starts 20 m behind and the start is never a trap', () => {
    expect(mom[m.key(m.tile(start).c, m.tile(start).r)]).toBeGreaterThan(17);
    expect(dist(w.mom.pos, start)).toBeGreaterThan(17);
    const t = m.tile(start); expect(m.neighbours(t.c, t.r, true).length).toBeGreaterThanOrEqual(2);
    expect(m.free(w.mom.pos, 0.38, false)).toBe(true);
  });
});
