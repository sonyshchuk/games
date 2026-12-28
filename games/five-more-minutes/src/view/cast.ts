import type { Audio } from '../audio';
import { CONFIG, PIGS } from '../config';
import { stageLift } from '../sim/school';
import { angleDiff } from '../input';
import type { OutfitId } from '../levels';
import { dist, type Vec } from '../sim/maze';
import { roundness } from '../sim/pigs';
import type { World } from '../sim/types';
import { Actor, type ActorId } from './actor';
import type { Assets } from './assets';
import type { Particles } from './effects';

/** The four characters, and which face, clip and prop each moment asks for. */
export class Cast {
  a: Record<Exclude<ActorId, 'dad'>, Actor>; /** only seen in the school */ dad: Actor; all: Actor[]; private mood = { giggle: 0, triumph: 0, slip: 0, proud: { capybara: 0, johnson: 0 } }; private step = 0; private stroke = 0; private squeakIn = 0; private dust = 0; private scrubIn = 0; private still = 0; /** how long each pig keeps looking at the player */ private peek = { capybara: 0, johnson: 0 };
  constructor(assets: Assets) { this.a = { solomiia: new Actor('solomiia', assets), mom: new Actor('mom', assets), capybara: new Actor('capybara', assets), johnson: new Actor('johnson', assets) }; this.all = Object.values(this.a); this.dad = new Actor('dad', assets); this.dad.root.visible = false; }
  dress(worn: OutfitId[]) { this.all.forEach(a => a.dress(worn)); }
  reset() { this.all.forEach(a => { a.strip(); a.ears = 'up'; a.setRound(0); a.play('Idle', { fade: 0 }); }); this.a.solomiia.setFace('happy'); this.a.mom.setFace('determined'); this.mood = { giggle: 0, triumph: 0, slip: 0, proud: { capybara: 0, johnson: 0 } }; }
  giggle(s = 1.3) { this.mood.giggle = s; } triumph(s = 2) { this.mood.triumph = s; } slip() { this.mood.slip = 0.75; }
  /** Straight behind her there are two ways round: always take the one the look-back clip takes. */
  private turn(a: number) { return Math.abs(a) > 2.6 ? Math.abs(a) : a; }
  private place(a: Actor, p: Vec, yaw: number, dt: number, y = 0) { a.root.position.set(p.x, y, p.z); a.root.rotation.y += angleDiff(yaw, a.root.rotation.y) * (1 - Math.exp(-dt * 13)); a.update(dt); }
  snap(w: World) { this.a.solomiia.root.rotation.y = Math.atan2(w.player.dir.x, w.player.dir.z); this.a.mom.root.rotation.y = Math.atan2(w.mom.dir.x, w.mom.dir.z); for (const p of PIGS) this.a[p].root.rotation.y = Math.atan2(w.pigs[p].dir.x, w.pigs[p].dir.z); }
  /** dt = game time (slow during a near-catch), real = wall time */
  update(w: World, dt: number, real: number, camYaw: number, fx: Particles, audio: Audio) {
    const m = this.mood, P = w.player, S = this.a.solomiia, M = this.a.mom, near = w.near.active, dir = (v: Vec) => Math.atan2(v.x, v.z), speed = Math.hypot(P.vel.x, P.vel.z);
    const gap = dist(P.pos, w.mom.pos), chasing = w.mom.state === 'chase' && w.mom.delay <= 0, close = chasing && gap < 5.5;
    m.giggle -= real; m.triumph -= real; m.slip -= dt; for (const p of PIGS) m.proud[p] -= dt;
    const acting = !!w.school?.hall.show; // on stage, for everybody to see
    // Solomiia
    const wheels = P.boost > 0 && P.boostKind === 'wheels';
    S.setFace(acting ? (w.school!.hall.show % 2 > 1 ? 'triumph' : 'giggle') : near ? 'panic' : m.triumph > 0 ? 'triumph' : m.slip > 0 ? 'worried' : m.giggle > 0 ? 'giggle' : close ? (gap < 3 ? 'panic' : 'worried') : P.boost > 0 ? 'giggle' : 'happy');
    S.ears = P.inGap > 0 ? 'flat' : near || close || speed > 1.2 ? 'back' : 'up';
    S.hold('ride', wheels ? (w.level.outdoor ? 'scooter' : 'skateboard') : null, 'root', [0, 0, 0.02], [0, w.level.outdoor ? 0 : Math.PI / 2, 0], 1.15);
    S.hold('ice', P.boost > 0 && P.boostKind === 'ice' ? 'ice' : null, 'hand_R', [0, -0.12, 0.05], [0, 0, 0], 0.7);
    const rate = Math.max(0.6, speed / 4.4);
    if (acting) S.play('Celebrate', { speed: 0.9 }); else if (near) S.play('Run', { speed: 1.3, fade: 0.1 }); else if (m.slip > 0) S.play('Slip', { once: true, fade: 0.08 }); else if (m.triumph > 0.6 && speed < 0.6) S.play('Celebrate'); else if (wheels) S.play('Idle', { speed: 2 }); else if (speed > 0.6) S.play('Run', { speed: rate }); else S.play('Idle');
    // Her face is for the player: she glances back at big moments and when she stands still.
    this.still = speed < 0.5 ? this.still + real : 0; const idle = this.still > 0.8 && !near, body = dir(P.dir); // she looks over her shoulder, but never turns round by herself
    S.glance = acting ? null : near || close || idle || m.giggle > 0 || m.triumph > 0 || m.slip > 0 ? [this.turn(angleDiff(camYaw + Math.PI, S.root.rotation.y)), near ? -0.3 : idle ? -0.42 : -0.3] : null;
    const twist = S.glance && !idle && speed > 0.6 && Math.abs(angleDiff(camYaw + Math.PI, dir(P.dir))) > 2.2 ? 0.7 : 0; // shoulders help the neck
    this.place(S, P.pos, body + twist, near ? real : dt, (wheels ? 0.13 : 0) + stageLift(w, P.pos));
    if (speed > CONFIG.player.speed * 1.15 && (this.dust -= dt) < 0) { this.dust = 0.05; fx.burst(P.pos, 0.08, 1, [0xffffff], { speed: 0.5, size: 0.1, fall: 1.2 }); }
    // Mom
    const st = w.mom.state, job = w.mom.job, cleaning = st === 'cleaning', done = cleaning ? 1 - w.mom.timer / w.mom.total : 0, scrub = cleaning && job?.pig === 'capybara', sweep = cleaning && !scrub;
    if (M.gloves) M.gloves.visible = scrub;
    M.setFace(near ? 'momface' : w.mom.breath > 0 ? 'tired' : st === 'toPoop' && w.mom.gasp > 0 ? 'shocked' : st === 'toPoop' ? 'disgusted' : cleaning ? (done > 0.6 ? 'tired' : 'disgusted') : st === 'distracted' || st === 'watch' ? 'laugh' : gap < 6 ? 'momface' : 'determined');
    M.grip('brush', scrub ? 'brush' : null, 'R', 1.25); M.grip('broom', sweep ? 'broom' : null, 'R'); M.grip('pan', sweep ? 'dustpan' : null, 'L');
    this.stroke += dt * (scrub ? 11 : 6.5); const a = Math.sin(this.stroke), c = Math.cos(this.stroke);
    M.reach = scrub ? { R: { tool: 'brush', at: [-0.05 + a * 0.09, Math.max(0, c) * 0.015, 0.45 + c * 0.05], yaw: a * 0.25, scale: 1.25 }, L: { tool: null, at: [0.22, 0, 0.36] } }
      : sweep ? { R: { tool: 'broom', at: [-0.2 + a * 0.13, Math.max(0, -c) * 0.03, 0.62], yaw: 0.35 + a * 0.12 }, L: { tool: 'dustpan', at: [0.2, 0, 0.62], yaw: -0.35 } } : {};
    const calling = st === 'distracted' && w.mom.distraction?.variant === 0; M.grip('phone', calling ? 'phoneHand' : null, 'R', 1.2); if (calling) M.reach = { R: { tool: 'phoneHand', at: [-0.2, 1.47, 0.03], yaw: Math.PI / 2, scale: 1.2, elbow: [-0.6, -0.8, 0.3] } };
    if (near) M.play('Lunge', { speed: 0.8, fade: 0.12, once: true }); else if (st === 'toPoop' && w.mom.gasp > 0) M.play('Gasp', { once: true, fade: 0.08 }); else if (scrub) M.play('Scrub', { speed: 1.2 }); else if (sweep) M.play('Sweep'); else if (st === 'watch') M.play('Laugh', { speed: 0.8 }); else if (st === 'distracted') M.play(calling ? 'Phone' : 'Laugh', { speed: calling ? 1 : 0.6 }); else if (w.mom.delay > 0 || w.mom.breath > 0 || w.mom.pause > 0.35 || w.finish > 0) M.play('Idle'); else M.play('Run', { speed: w.mom.speed > 0.5 ? Math.max(0.55, w.mom.speed / 4.6) : 0.55 });
    this.place(M, w.mom.pos, near ? dir({ x: P.pos.x - w.mom.pos.x, z: P.pos.z - w.mom.pos.z }) : st === 'watch' ? dir({ x: w.school!.hall.spot.x - w.mom.pos.x, z: w.school!.hall.spot.z - w.mom.pos.z }) : dir(w.mom.dir), dt, stageLift(w, w.mom.pos));
    if (cleaning && (this.scrubIn -= dt) < 0) { this.scrubIn = 0.3; fx.burst(scrub ? job!.pos : w.mom.pos, 0.12, 3, [0xffffff, 0xcdefff], { speed: 0.9, size: 0.08, fall: 2.5 }); audio.scrub(gap); }
    if (w.mom.speed > 2 && (this.step -= dt * w.mom.speed / 4.6) < 0) { this.step = 0.265; const s = Math.sin(camYaw), c = Math.cos(camYaw), dx = w.mom.pos.x - P.pos.x, dz = w.mom.pos.z - P.pos.z; audio.clomp(gap, (-dx * c + dz * s) / Math.max(3, gap)); }
    // Guinea pigs
    const scared = chasing && gap < CONFIG.pigs.scared; if (scared && (this.squeakIn -= real) < 0) { this.squeakIn = 0.9 + Math.random() * 1.2; const who = Math.random() < 0.5 ? 'capybara' : 'johnson'; this.peek[who] = 0.8; audio.squeak(who === 'capybara' ? 1 : 1.25); }
    for (const id of PIGS) {
      const g = w.pigs[id], A = this.a[id]; if (g.pooping > 0) m.proud[id] = 1.6;
      A.setRound(roundness(w, id));
      A.setFace(g.pooping > 0.45 ? 'strain' : g.pooping > 0 || m.proud[id] > 0 ? 'proud' : near ? 'scared' : g.eating > 0 ? 'chew' : scared ? 'scared' : m.triumph > 0 || !g.loaded ? 'proud' : 'neutral');
      if (g.pooping > 0) A.play('Poop', { once: true, fade: 0.06 }); else if (near) A.play('Scared', { speed: 2.5 }); else if (g.speed > 0.7) A.play('Run', { speed: Math.min(2, Math.max(0.7, g.speed / 4.5)) }); else if (g.eating > 0) A.play('Eat'); else if (m.proud[id] > 0) A.play('Proud'); else if (scared) A.play('Scared'); else A.play('Idle');
      // Pigs run ahead of their faces, so at big moments they turn round to the player.
      this.peek[id] = g.pooping > 0 || m.proud[id] > 0 || g.eating > 0.3 ? 0.2 : this.peek[id] - real; const front = near || idle || this.peek[id] > 0;
      this.place(A, g.pos, front ? camYaw + Math.PI + (near ? 0 : id === 'capybara' ? 0.5 : -0.5) : dir(g.dir), near ? real : dt, stageLift(w, g.pos));
      const sock = id === 'johnson' && w.items.find(i => i.onPig && !i.taken); if (id === 'johnson') A.hold('sock', sock ? 'sock' + sock.variant : null, 'head', [0, 0.09, 0.05], [0, 0, 0], 0.5);
    }
  }
}
