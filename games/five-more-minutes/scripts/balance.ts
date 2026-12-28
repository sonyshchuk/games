/** Bots play every level many times, to tune the balance. Usage: [N=60] [SKILL=average] [LEVEL=3] [ACCEL=1,2,3,4,5] node scripts/run-ts.mjs games/five-more-minutes/scripts/balance.ts */
import { LEVELS } from '../src/levels';
import { createWorld, step } from '../src/sim/game';
import { Bot, SKILLS, type Skill } from './bot';
import { CONFIG } from '../src/config';

function play(level: number, s: Skill) {
  const w = createWorld(LEVELS[level]), b = new Bot(w, s);
  while (w.status === 'playing' && w.elapsed < 1500) { step(w, 1 / 30, b.input()); w.events.length = 0; }
  return { won: w.status === 'won', t: w.elapsed, mission: w.missionDone, near: b.near, snacks: w.snacks };
}
if (process.env.ACCEL) (CONFIG.mom.accel as unknown as number[]).splice(0, 5, ...process.env.ACCEL.split(',').map(Number));
if (process.env.REPLAN) (CONFIG.mom as { replan: number }).replan = +process.env.REPLAN;
const N = Number(process.env.N ?? 60), only = process.env.SKILL, lv = process.env.LEVEL;
for (const s of SKILLS) for (let l = 0; l < LEVELS.length; l++) {
  if ((only && only !== s.name) || (lv && +lv !== l + 1)) continue;
  const r = Array.from({ length: N }, () => play(l, s)), avg = (f: (x: (typeof r)[0]) => number) => (r.reduce((a, x) => a + f(x), 0) / N);
  console.log(s.name.padEnd(9), `L${l + 1}`, `win ${(avg(x => +x.won) * 100).toFixed(0).padStart(3)}%`, `time ${avg(x => x.t).toFixed(0)}/${LEVELS[l].time}`, `mission ${(avg(x => +x.mission) * 100).toFixed(0)}%`, `near ${avg(x => x.near).toFixed(1)}`, `snacks ${avg(x => x.snacks).toFixed(1)}`);
}
