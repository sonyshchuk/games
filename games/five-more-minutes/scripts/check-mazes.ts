import { LEVELS } from '../src/levels.ts';
import { Maze } from '../src/sim/maze.ts';
for (const L of LEVELS) { const m = new Maze(L.map); console.log('L' + L.id);
  for (const k of m.find('k')) { const n = m.neighbours(k.c, k.r, true); if (n.length < 2) { console.log(' bad gap', k.c, k.r); continue; }
    const d = m.distances(m.pos(n[0].c, n[0].r), false)[m.key(n[1].c, n[1].r)]; console.log('  gap', k.c, k.r, 'detour', d.toFixed(0)); }
  for (let r = 1; r < m.rows; r += 2) for (let c = 1; c < m.cols; c += 2) if (!m.solid(c, r)) for (const kid of [true, false]) { const n = m.neighbours(c, r, kid);
    if (n.length < 2) { const x = n[0] && m.neighbours(n[0].c * 2 - c, n[0].r * 2 - r, kid).length; console.log(kid ? '  DEAD' : '  momdead', c, r, m.char(c, r), 'next deg', x); } } }
