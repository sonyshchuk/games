/** Helpers for testing from the browser console (development only): window.dev */
import type { App } from './app';
import { DriveBot, MiniBot, SKILLS, seeded } from '../scripts/bot';
import type { Input } from './sim/types';
export function makeDev(g: App) {
  let keys: Input = { dir: 0, press: false, held: false }; const read = g.input.read.bind(g.input), P = g as unknown as Record<string, any>;
  const dev = {
    app: g, /** Stops real time; use run() to step. */ freeze() { g.frozen = true; g.renderer.setAnimationLoop(() => g.draw()); g.input.read = () => { const k = { ...keys }; keys.press = false; return k; }; const u = g.ui; u.wipe = (then: () => void) => then(); return dev; },
    thaw() { g.input.read = read; g.renderer.setAnimationLoop(() => g.frame()); },
    keys(dir: number, press = false, held = false) { keys = { dir, press, held }; return dev; },
    run(s: number, each?: () => void) { for (let i = 0; i < s * 60; i++) { g.t += 1 / 60; g.tick(1 / 60); each?.(); } g.draw(); return dev; },
    drive(n: number, s = 0) { g.begin(n); P.go(); if (s) dev.jump(s); return dev; },
    /** To a place on the road, past the stops before it. */
    jump(s: number) { const w = g.w!; w.stopIndex = w.d.stops.filter(x => x.s < s).length; w.s = s; w.blocks = w.blocks.filter(b => b.s > s); w.slows = w.slows.filter(b => b.s > s); P.snapCam(); return dev.run(0.05); },
    mini(n: number, i: number) { dev.drive(n); const w = g.w!; w.stopIndex = i; w.s = w.d.stops[i].s; w.status = 'stop'; g.openMini(); return dev.run(1); },
    scene(n: number, kind: 'arrive' | 'visit' | 'finale', at: number, stars = 3, tidy = 3) { dev.drive(n); return import('./view/scenes').then(m => { P.stage.close(); g.ui.hudOn(false); const t = P.tell; g.play(kind === 'arrive' ? m.arrival(n, g.stage, t, tidy) : kind === 'visit' ? m.visit(n, g.stage, t, { stars, tidy })! : m.finale(g.stage, t), () => {}); dev.run(at); return at; }); },
    /** Plays a whole drive through the real app: steering, stops, scenes. */
    play(n: number, who = 'average', seed = 5) {
      const skill = SKILLS.find(k => k.name === who)!, r = seeded(seed), log: string[] = []; let bot: DriveBot | null = null, mb: MiniBot | null = null, sim: unknown = null, mini: unknown = null, i = 0, last = '', worst = { calls: 0, tris: 0, at: '' }; const old = g.input.read; g.begin(n);
      while (g.mode !== 'results' && i++ < 60 * 900) { if (g.mode !== last) { last = g.mode; log.push(`${(i / 60).toFixed(0)}s ${g.mode}`); } if (g.mode === 'late' && g.w?.status === 'late') g.act('retry'); if (g.w && sim !== g.w) { sim = g.w; bot = new DriveBot(g.w, skill, r); } if (g.mini && mini !== g.mini) { mini = g.mini; mb = new MiniBot(skill, r); } g.input.read = () => g.mode === 'mini' && g.mini ? mb!.input(g.mini, 1 / 60) : g.mode === 'drive' ? bot!.input(1 / 60) : { dir: 0, press: false, held: false }; g.t += 1 / 60; g.tick(1 / 60); if (i % 15 === 0) { g.draw(); if (g.stats.calls > worst.calls) worst = { ...worst, calls: g.stats.calls, at: `${g.mode} ${Math.round(g.w?.s ?? 0)}` }; worst.tris = Math.max(worst.tris, g.stats.tris); } }
      g.input.read = old; return { log, stars: g.w?.stars(), tries: g.w?.tries, got: g.w?.collected, worst, mode: g.mode, seconds: Math.round(i / 60) };
    },
    info() { return { ...g.stats, mode: g.mode, geo: g.renderer.info.memory.geometries, tex: g.renderer.info.memory.textures, s: g.w?.s, status: g.w?.status, missing: [...g.assets.missing] }; },
  };
  return dev;
}
