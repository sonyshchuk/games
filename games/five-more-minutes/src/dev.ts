/** Helpers for testing from the browser console (development only): window.dev */
import type { App } from './app';
import { LEVELS } from './levels';
import type { PigId } from './config';
import { Bot, SKILLS } from '../scripts/bot';
export function makeDev(g: App) {
  let keys = { x: 0, y: 0 }, poop: PigId | null = null; const read = g.input.read.bind(g.input);
  const dev = {
    /** Stops real time; use run() to step. */
    freeze() { g.pause = () => {}; g.renderer.setAnimationLoop(null); g.input.read = () => { const r = { ...keys, poop }; poop = null; return r as ReturnType<typeof read>; }; return dev; },
    thaw() { g.input.read = read; g.renderer.setAnimationLoop(() => g.frame()); },
    keys(x: number, y: number) { keys = { x, y }; return dev; }, poop(p: PigId) { poop = p; return dev; },
    run(s: number) { for (let i = 0; i < s * 60; i++) { g.t += 1 / 60; g.tick(1 / 60); } g.draw(); return dev; },
    level(n: number) { g.start(n); return dev; }, scene(n: number, kind: 'caught' | 'win' | 'finale' | 'menu' | 'wardrobe', at: number) { g.start(n); g.world!.status = kind === 'caught' ? 'caught' : 'won'; g.mode = 'ending'; g.ui.hudOn(false); g.ui.close(); (g as unknown as { show(k: string): void }).show(kind); return dev.run(at); },
    /** Plays the level that is on screen through the whole app (steering, sounds, faces, HUD, ending) until its result screen. 'idle' stands still. */
    play(who: 'idle' | 'beginner' | 'average' | 'good') {
      const w = g.world!, bot = who === 'idle' ? null : new Bot(w, SKILLS.find(k => k.name === who)!); let i = 0, move = { x: 0, z: 0 }; const old = g.input.read, steer = g.steer.update; const states = new Set<string>();
      g.input.read = () => { const b = bot?.input(), l = b ? Math.hypot(b.move.x, b.move.z) : 0; move = b && l > 0.05 ? { x: b.move.x / l, z: b.move.z / l } : { x: 0, z: 0 }; return { x: 0, y: 0, poop: b?.poop ?? null }; };
      g.steer.update = () => { if (move.x || move.z) g.steer.ref = Math.round(Math.atan2(move.x, move.z) / (Math.PI / 2)) * (Math.PI / 2); return move; }; // the bot thinks in world directions
      while (g.mode !== 'done' && i++ < 60 * 1500) { g.t += 1 / 60; g.tick(1 / 60); states.add(w.mom.state); if (i % 20 === 0) g.draw(); }
      g.input.read = old; g.steer.update = steer; g.draw(); return { level: w.level.id, status: w.status, time: +w.elapsed.toFixed(1), found: w.found, mode: g.mode, button: [...document.querySelectorAll('.screen button.big')].map(b => b.textContent!.trim()), states: [...states] };
    },
    /** Presses a menu button by its action. */
    click(sel: string) { const b = document.querySelector<HTMLElement>(sel); if (!b) throw new Error('no ' + sel); b.click(); return dev; },
    /** Mom `d` metres behind Solomiia. */
    mom(d: number) { const w = g.world!, p = w.player; w.mom.pos = { x: p.pos.x - p.dir.x * d, z: p.pos.z - p.dir.z * d }; w.mom.delay = 0; w.mom.path = []; return dev; },
    /** Looks from every cell in four directions, with Mom's mirror on, and returns the heaviest picture. */
    worst(n: number) {
      dev.level(n); dev.run(0.1); const w = g.world!, out = { calls: 0, tris: 0, at: '' };
      for (let r = 1; r < w.maze.rows; r += 2) for (let c = 1; c < w.maze.cols; c += 2) if (!w.maze.solid(c, r)) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const p = w.maze.pos(c, r); w.player.pos = p; w.player.dir = { x, z }; w.mom.pos = { x: p.x - x * 3, z: p.z - z * 3 }; g.chase.snap(p, Math.atan2(x, z)); g.cast.a.mom.root.position.set(w.mom.pos.x, 0, w.mom.pos.z); g.cast.a.mom.root.rotation.y = Math.atan2(x, z); g.momCam.update(w.mom.pos, Math.atan2(x, z), false, 0, true); g.view!.recull(); g.view!.update(p, g.chase.cam, g.chase.viewYaw); (g as unknown as { mirror: boolean }).mirror = true; g.draw();
        const i = g.renderer.info.render; if (i.calls > out.calls) out.calls = i.calls; if (i.triangles > out.tris) { out.tris = i.triangles; out.at = `${c},${r} ${x},${z}`; }
      }
      return out;
    },
    info() { return { calls: g.renderer.info.render.calls, tris: g.renderer.info.render.triangles, geo: g.renderer.info.memory.geometries, tex: g.renderer.info.memory.textures, fps: Math.round(g.stats.fps), mode: g.mode, level: g.world?.level.id, time: g.world?.time, status: g.world?.status }; }, levels: LEVELS,
  };
  return dev;
}
