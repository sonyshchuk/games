/** How the bots do on every drive: node scripts/run-ts.mjs games/grandparents-road/scripts/balance.ts */
import { DRIVES } from '../src/drives'; import { DriveSim } from '../src/sim/drive'; import { makeMini } from '../src/sim/mini'; import { DriveBot, MiniBot, SKILLS, seeded } from './bot';
const N = 30, dt = 1 / 30;
for (const d of DRIVES) for (const k of SKILLS) {
  let first = 0, second = 0, st = [0, 0, 0], left = 0, panics = 0, real = 0, mini = 0, minis = 0; const per: string[] = [], tot: Record<string, number> = {};
  for (let g = 1; g <= N; g++) {
    const r = seeded(g * 977), w = new DriveSim(d), bot = new DriveBot(w, k, r); let n = 0;
    while (w.status !== 'arrived' && n++ < 60000) { real += dt;
      if (w.status === 'driving') w.step(dt, bot.input(dt)); else if (w.status === 'late') { if (w.tries >= 4) break; w.retry(); }
      else { const m = makeMini(w.nextStop.mini, r), b = new MiniBot(k, r); while (!m.done) { m.step(dt, b.input(m, dt)); real += dt; } mini += m.score; minis++; tot[m.id] = (tot[m.id] ?? 0) + m.score; w.leaveStop(m.score); } }
    if (w.status === 'arrived') { if (!w.tries) { first++; left += w.time; } if (w.tries <= 1) second++; w.stars().forEach((s, i) => { if (s) st[i]++; }); } panics += w.panics;
  }
  for (const [n, v] of Object.entries(tot)) per.push(`${n} ${(v / N).toFixed(2)}`);
  console.log(`drive ${d.id} ${k.name.padEnd(8)} first try ${Math.round(first / N * 100)}%  within two ${Math.round(second / N * 100)}%  spare ${(left / Math.max(1, first)).toFixed(0)}s  stars ${st.map(x => Math.round(x / N * 100) + '%').join(' ')}  stop-the-car ${(panics / N).toFixed(1)}  length ${(real / N / 60).toFixed(1)} min  ${per.join(', ')}`);
}
