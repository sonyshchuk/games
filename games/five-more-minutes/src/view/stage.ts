import * as THREE from 'three';
import type { Audio } from '../audio';
import type { LevelDef } from '../levels';
import type { Maze } from '../sim/maze';
import type { Actor, Reach } from './actor';
import type { Assets } from './assets';
import type { Cast } from './cast';
import type { Particles } from './effects';
import { costume, Filming } from './hall';
import { KidActor } from './kids';

export type Scene = 'menu' | 'wardrobe' | 'caught' | 'win' | 'finale';
export const SCENE_TIME: Record<Scene, number> = { menu: Infinity, wardrobe: Infinity, caught: 5, win: 2.6, finale: 7 };
const ease = (a: number, b: number, t: number) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const dtOf = (t: number, last: number) => Math.min(0.1, Math.max(0, t - last));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** A small theatre on the grass outside the maze: menu background, level endings and the finale. The camera looks towards +z, so screen right is -x. */
export class Stage {
  group = new THREE.Group(); t = 0; kind: Scene = 'menu'; private o: THREE.Vector3; private bits: { m: THREE.Mesh; x: number; z: number; from: number; to: number; at: number }[] = []; private extra = new Map<string, THREE.Object3D>(); private last = 0; private cam = new THREE.Vector3(); private look = new THREE.Vector3();
  constructor(private assets: Assets, private cast: Cast, private level: LevelDef, maze: Maze, private fx: Particles, private audio: Audio, private say: (s: string, secs: number, at: THREE.Vector3) => void) { this.o = new THREE.Vector3(maze.width / 2, 0, -8.5); }
  get focus() { return { x: this.o.x, z: this.o.z }; }
  private put(a: Actor, x: number, z: number, yaw = Math.PI, y = 0) { a.root.visible = true; a.root.position.set(this.o.x + x, y, this.o.z + z); a.root.rotation.set(0, yaw, 0); }
  private prop(key: string, model: string, x = 0, z = 0, y = 0, yaw = 0, s = 1) { let m = this.extra.get(key); if (!m) { m = this.assets.mesh(model); m.receiveShadow = true; this.extra.set(key, m); this.group.add(m); } m.position.set(this.o.x + x, y, this.o.z + z); m.rotation.set(0, yaw, 0); m.scale.setScalar(s); return m; }
  private act(at: number) { return this.last < at && this.t >= at; }
  private shot(cx: number, cy: number, cz: number, lx: number, ly: number, lz: number) { this.cam.set(this.o.x + cx, cy, this.o.z + cz); this.look.set(this.o.x + lx, ly, this.o.z + lz); }
  private film: Filming | null = null; private pals: KidActor[] = []; /** a schoolmate on the stage */
  private pal(i: number, x: number, z: number, yaw: number, y = 0) { const a = this.pals[i] ??= new KidActor(this.assets, i % 4); if (!a.root.parent) { this.group.add(a.root); a.shadow(true); } a.root.position.set(this.o.x + x, y, this.o.z + z); a.root.rotation.y = yaw; return a; }
  clear() { for (const a of this.pals) if (a) this.group.remove(a.root); this.pals = []; if (this.film) { this.group.remove(this.film.phone, this.cast.dad.root); this.cast.dad.root.visible = false; this.film = null; } for (const m of this.extra.values()) this.group.remove(m); this.extra.clear(); this.bits = []; for (const a of this.cast.all) a.strip(); }
  start(kind: Scene) { this.clear(); this.kind = kind; this.t = 0; this.last = -1; this.cast.all.forEach(a => { a.setRound(0.35); }); }
  get length() { return SCENE_TIME[this.kind]; }
  update(dt: number, cam: THREE.PerspectiveCamera) {
    this.t += dt; const slow = this.kind === 'caught' && this.level.id === 4 && this.t > 1 && this.t < 2.8 ? 0.35 : 1;
    if (this.kind === 'caught') [this.noodle, this.bath, this.avalanche, this.spaghetti, this.sweater, this.lesson][this.level.id - 1].call(this); else this[this.kind]();
    this.cast.all.forEach(a => a.update(dt * slow)); for (const a of this.pals) a?.update(dt); this.last = this.t;
    // Narrow or very wide screens keep the whole group in view.
    const wide = Math.max(1, 1.5 / cam.aspect); cam.position.copy(this.look).addScaledVector(new THREE.Vector3().subVectors(this.cam, this.look), wide); cam.lookAt(this.look);
    if (cam.aspect > 1.9 && (this.kind === 'menu' || this.kind === 'wardrobe')) cam.rotateX(-0.1); // phones: lift the picture above the buttons
  }
  private backdrop() { const f = this.level.id; this.prop('back', `${f}:feature`, f === 2 ? 5.4 : 4.6, 4.2, 0, Math.PI, 1); this.prop('back2', `${f}:post_b`, -5.2, 3.4); this.prop('back3', `${f}:post_c`, -3.7, 4.8); }
  private menu() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t; this.backdrop();
    this.put(s, 0, 0, Math.PI + Math.sin(t * 0.5) * 0.15); this.put(c, 0.85, -0.45, Math.PI - 0.3); this.put(j, -0.8, -0.5, Math.PI + 0.35); this.put(mom, -2.6, 2.4, Math.PI - 0.5);
    const k = t % 9; s.play(k > 6 ? 'Celebrate' : 'Idle'); s.setFace(k > 6 ? 'triumph' : k > 3 ? 'giggle' : 'happy'); s.ears = 'up'; c.play(k > 3 && k < 5 ? 'Proud' : 'Idle'); c.setFace(k > 3 && k < 5 ? 'proud' : 'neutral'); j.play(k > 6 ? 'Eat' : 'Idle'); j.setFace(k > 6 ? 'chew' : 'neutral'); mom.play('Idle'); mom.setFace('determined');
    this.shot(Math.sin(t * 0.2) * 0.35, 1.35, -4.4, 0, 1.12, 0);
  }
  private wardrobe() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t; this.backdrop(); mom.root.visible = false;
    this.put(s, 0, 0.35, Math.PI + 0.75 * Math.sin(t * 0.8)); this.put(c, 0.8, -0.5, Math.PI - 0.25 + 0.3 * Math.sin(t)); this.put(j, -0.8, -0.5, Math.PI + 0.25 + 0.3 * Math.sin(t + 1)); s.play('Idle'); s.setFace('giggle'); s.ears = 'up'; c.play('Idle'); j.play('Idle'); c.setFace('proud'); j.setFace('proud');
    this.shot(0, 1.15, -3.5, 0, 0.42, 0);
  }
  private win() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a; this.backdrop(); this.put(s, 0, 0); this.put(c, 0.95, -0.3, Math.PI - 0.3); this.put(j, -0.9, -0.35, Math.PI + 0.3); this.put(mom, -1.9, 1.3, Math.PI - 0.3);
    s.play('Celebrate'); s.setFace('triumph'); s.ears = 'up'; for (const p of [c, j]) { p.play('Proud'); p.setFace('proud'); } mom.play('Idle'); mom.setFace('tired');
    if (this.act(0)) this.fx.burst(this.focus, 1.4, 40, [0xffcf3f, 0xff6fb5, 0x4fb3e8, 0x7ccf5a], { speed: 2.6, size: 0.06, fall: 4, life: 1.6 }); this.shot(0, 1.4, -4.1 - this.t * 0.1, 0, 0.75, 0);
  }
  /** Level 1: limp as a noodle, waving goodbye to the slide. */
  private noodle() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, x = 2.1 - this.t * 0.75, bob = Math.abs(Math.sin(this.t * 6.7)) * 0.04; this.prop('slide', 'slide', 2.7, 2.2, 0, Math.PI - 0.5, 1.15); this.prop('back2', '1:post_b', -4.6, 3.6);
    this.put(mom, x, 0, -Math.PI / 2 - 0.75); mom.play('Carry'); mom.setFace(this.t > 2.4 ? 'laugh' : 'determined'); this.put(s, x - 0.5, -0.3, Math.PI + 0.2, 0.42 + bob); s.root.rotation.z = 0.16 + Math.sin(this.t * 6.7) * 0.05; s.play('Noodle'); s.setFace('caught'); s.ears = 'droopy';
    this.put(c, x + 1.25, -0.35, -Math.PI / 2 - 0.2); this.put(j, x + 1.95, -0.15, -Math.PI / 2 - 0.2); for (const p of [c, j]) { p.play('Run', { speed: 0.5 }); p.setFace('neutral'); }
    if (this.act(0.6)) this.say('Bye-bye, slide...', 2.4, new THREE.Vector3(this.o.x + 0.6, 1.75, this.o.z)); this.shot(x * 0.45, 1.5, -4.6, x * 0.45, 0.95, 0);
  }
  /** Level 2: everybody in the tub. */
  private bath() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, b = (k: number) => Math.sin(t * 5 + k) * 0.03; this.prop('tub', 'tub', 0, 0, 0, 0, 1.25); this.backdrop();
    this.put(s, 0, 0.1, Math.PI, 0.42 + b(0)); s.play(t > 2.5 ? 'Celebrate' : 'Idle'); s.setFace(t < 1.4 ? 'caught' : 'giggle'); s.ears = t < 1.4 ? 'droopy' : 'up'; s.hold('foam', 'foamHat', 'head', [0, 0.34, 0], [0, 0, 0], 1.7);
    [[c, 0.72, 1], [j, -0.72, 2]].forEach(([p, x, k]) => { const a = p as Actor; this.put(a, x as number, -0.28, Math.PI, 0.84 + b(k as number)); a.play('Idle'); a.setFace(t > 1.6 ? 'proud' : 'scared'); a.hold('beard', 'foamBeard', 'head', [0, -0.035, 0.175], [0, 0, 0], 0.8); });
    this.put(mom, -1.62, 0.3, Math.PI / 2 + 0.7); mom.play(t > 1.9 ? 'Laugh' : 'Sweep'); mom.reach = t > 1.9 ? {} : { R: { tool: 'brush', at: [-0.05 + Math.sin(t * 11) * 0.09, 0.68, 0.44 + Math.cos(t * 11) * 0.04], scale: 1.25 } }; mom.setFace(t > 1.9 ? 'laugh' : 'determined'); if (mom.gloves) mom.gloves.visible = true; mom.grip('brush', 'brush', 'R', 1.25);
    if (this.act(0)) this.audio.splash(); if (Math.floor(t * 4) !== Math.floor(this.last * 4)) this.fx.burst({ x: this.o.x + (Math.random() - 0.5) * 1.6, z: this.o.z - 0.4 }, 1.0, 3, [0xffffff, 0xcdefff, 0xffd9ee], { speed: 0.6, size: 0.09, fall: 0.8, life: 1.4 }); if (this.act(2.4)) this.audio.laugh(1.2); this.shot(0, 1.95, -3.9, -0.15, 0.95, 0);
  }
  /** Level 3: the toy avalanche. The pigs come out on top. */
  private avalanche() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, rise = ease(0.7, 1.9, t); this.backdrop(); this.prop('heap', 'toyheap', 0, 0, lerp(-1.7, 0, rise), 0.4, 1.45);
    if (!this.bits.length) for (let i = 0; i < 22; i++) { const a = i * 2.4, q = 0.35 + (i % 7) * 0.22, m = this.assets.mesh(['toy0', 'toy1', 'toy2', 'sock0', 'duck1', 'cookie0', 'yarn1'][i % 7]); this.group.add(m); this.extra.set('bit' + i, m); this.bits.push({ m, x: Math.cos(a) * q * 1.5, z: Math.sin(a) * q - 0.2, from: 4 + (i % 5) * 0.7, to: Math.max(0, 1.25 - q * 0.95), at: 0.2 + i * 0.075 }); }
    for (const b of this.bits) { const k = Math.max(0, t - b.at), fall = b.from - k * k * 7, hit = Math.sqrt((b.from - b.to) / 7), y = fall > b.to ? fall : b.to + Math.max(0, Math.sin(Math.min(Math.PI, (k - hit) * 7)) * 0.3); b.m.position.set(this.o.x + b.x, y, this.o.z + b.z); b.m.rotation.set(Math.min(k, hit) * 5, b.x * 3, Math.min(k, hit) * 3); b.m.scale.setScalar(1.15); }
    this.put(s, 0, -0.62, Math.PI, lerp(0, 0.05, rise)); s.play(t < 0.8 ? 'Caught' : 'Idle'); s.setFace(t < 0.7 ? 'worried' : t < 2.6 ? 'panic' : 'giggle'); s.ears = t < 2.6 ? 'back' : 'up';
    const pop = ease(2.3, 2.6, t) + Math.sin(Math.min(1, Math.max(0, t - 2.6) * 3) * Math.PI) * 0.2; [[c, 0.3], [j, -0.32]].forEach(([p, x]) => { const a = p as Actor; this.put(a, x as number, 0.1, Math.PI + (x as number) * -0.4, t < 2.3 ? 0.3 : lerp(0.4, 1.2, pop)); a.root.visible = t > 2.25; a.play('Proud'); a.setFace('proud'); });
    this.put(mom, -2.35, 0.5, Math.PI - 0.7 + 0.2); mom.play(t > 2.7 ? 'Laugh' : t > 0.5 ? 'Gasp' : 'Idle', { once: t < 2.7 && t > 0.5 }); mom.setFace(t > 2.7 ? 'laugh' : 'shocked');
    if (this.act(0.35)) this.audio.tumble(); if (this.act(2.35)) { this.audio.squeak(1.2); this.fx.burst(this.focus, 1.6, 20, [0xffcf3f, 0xff6fb5, 0x4fb3e8], { speed: 2 }); } this.shot(0, 1.9, -5, -0.3, 1.05, 0);
  }
  /** Level 4: one heroic bite of a giant forkful in slow motion, a long slurp and a sauce moustache; then the pigs steal the rest. */
  private spaghetti() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, reach = ease(0.3, 2.3, t), bitten = t > 2.4, grab = ease(2.9, 3.4, t), away = ease(3.5, 5, t); this.backdrop();
    this.put(s, 0.25, 0, Math.PI - 0.35); s.play('Idle'); s.setFace(t < 1 ? 'worried' : t < 2.4 ? 'panic' : t < 3.4 ? 'caught' : 'giggle'); s.ears = t < 2.4 ? 'back' : t < 3.4 ? 'droopy' : 'up'; this.put(mom, -1.36, -0.32, Math.PI / 2 + 0.12); mom.play(t < 3.2 ? 'Lunge' : 'Idle', { once: t < 3.2, speed: t < 3.2 ? 0.4 : 1 }); mom.setFace(bitten ? (t > 3.5 ? 'shocked' : 'laugh') : 'determined');
    const px = lerp(-0.55, -0.3, reach), py = lerp(1.35, 0.78, reach), m = this.prop('fork', 'spaghettiFork', lerp(px, lerp(0, 3.4, away), grab), lerp(-0.42, -0.7, grab), lerp(py, 0.42, grab)); m.rotation.set(0, 0, lerp(-0.95, -Math.PI / 2, reach) * (1 - grab) + grab * -Math.PI / 2); m.scale.setScalar(bitten ? 0.95 : 1.15);
    const hold = (y: number): Reach => ({ tool: null, at: [0, 0, 0], thing: m, grip: { point: [0, y, 0], bar: [-0.6, 0.8, 0], fingers: [0.8, 0.6, 0] } }); mom.reach = t < 2.9 ? { R: hold(-0.54), L: hold(-0.28) } : {}; // both hands, until the pigs snatch it
    const run = t > 2.7; for (const [p, x0, z] of [[c, 1.7, -0.75], [j, 2.4, -0.55]] as [Actor, number, number][]) { this.put(p, lerp(x0, lerp(0.35, 4.2, away) + (p === j ? 0.65 : 0), grab), z, run && t < 3.4 ? -Math.PI / 2 - 0.4 : t >= 3.4 ? Math.PI / 2 + 0.3 : Math.PI - 0.5); p.play(run ? 'Run' : 'Idle'); p.setFace(t > 3.4 ? 'chew' : 'neutral'); }
    if (this.act(2.35)) { this.audio.bite(); this.fx.burst({ x: this.o.x + 0.15, z: this.o.z - 0.4 }, 0.95, 14, [0xe8552b, 0xf7d774], { speed: 1.2, size: 0.05 }); }
    s.hold('sauce', bitten ? 'sauceFace' : null, 'head', [0, 0.073, 0.185]); s.hold('strand', bitten && t < 3.9 ? 'noodleStrand' : null, 'head', [0, 0.068, 0.185]); const strand = s.held('strand'); if (strand) { strand.scale.y = Math.max(0.02, 1 - ease(2.9, 3.85, t)); strand.rotation.z = Math.sin(t * 22) * 0.14; } if (this.act(3.4)) { this.audio.squeak(1.1); this.audio.crunch(); }
    const z = ease(0.4, 2.2, t) - ease(2.7, 3.4, t); this.shot(0.1 - z * 0.3, lerp(1.4, 1.1, z), lerp(-4, -2.5, z), z * -0.3, lerp(0.8, 0.9, z), 0);
  }
  /** Level 5: so bundled up that only waddling is left. */
  private sweater() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, x = 1.2 - Math.max(0, t - 0.7) * 0.5; this.backdrop(); this.put(s, x, -0.1, -Math.PI / 2 - 0.95); s.play('Waddle'); s.setFace(t < 2.4 ? 'caught' : 'giggle'); s.ears = 'droopy';
    s.hold('bundle', 'bundle', 'root', [0, 0, 0], [0, 0, 0], 1.12); s.hold('hat', 'bobble', 'head', [0, 0.27, 0], [-0.1, 0, 0], 0.92); const b = s.held('bundle'); if (b) b.rotation.z = Math.sin(t * Math.PI * 2 / 0.8) * 0.12;
    for (const [p, k] of [[c, 1.15], [j, 1.85]] as [Actor, number][]) { this.put(p, x + k, -0.2, -Math.PI / 2 - 0.4); p.play('Run', { speed: 0.4 }); p.setFace('proud'); if (!p.held('outfit-scarf')) p.hold('scarf', 'scarf', 'head', [0, -0.02, 0], [0.35, 0, 0], 0.74); }
    this.put(mom, -1.9, 0.7, Math.PI / 2 + 0.9); mom.play(t > 2.6 ? 'Laugh' : 'Idle'); mom.setFace('laugh'); if (this.act(0.1)) this.fx.burst({ x: this.o.x + 1.2, z: this.o.z }, 0.8, 24, [0xe8463c, 0xfff3d6, 0x3f8fe0], { speed: 1.8 }); if (this.act(2.4)) this.audio.laugh(1.1); if (Math.floor(t / 0.4) !== Math.floor(this.last / 0.4)) this.audio.click(); this.shot(0, 1.35, -4.3, -0.1, 0.75, 0);
  }
  /** Level 6: the tables are turned. Mom squeezes behind a tiny desk and Solomiia is the teacher. */
  private lesson() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, up = ease(2.0, 2.4, t); this.prop('back2', '6:post_b', -5.4, 3.6); this.prop('back3', '6:post_a', 5.2, 3.8); this.prop('board', 'blackboard', 0.75, 1.5, 0, Math.PI, 1.05); this.prop('desk', 'schoolDesk', -1.35, -0.35, 0, Math.PI - 0.75, 1.1);
    this.put(s, 1.75, 0.55, Math.PI + 0.35 + Math.sin(t * 1.5) * 0.1); s.play(t > 3.6 ? 'Celebrate' : 'Idle'); s.setFace(t < 0.8 ? 'happy' : t < 3.4 ? 'triumph' : 'giggle'); s.ears = 'up';
    // She sits: everything below the table top is hidden by the desk and the floor.
    this.put(mom, -1.72, -0.02, Math.PI / 2 + 0.95 + 0.0, -0.46 + Math.sin(t * 9) * 0.006); mom.play('Idle'); mom.setFace(t < 1.2 ? 'shocked' : t < 3.2 ? 'determined' : 'laugh'); mom.reach = { L: { tool: null, at: [0.2, 1.12, 0.36] }, R: { tool: null, at: [-0.2 - up * 0.08, lerp(1.12, 1.92, up) + Math.sin(t * 10) * 0.03 * up, lerp(0.36, 0.1, up)], elbow: [-0.7, 0.1, 0.4] } };
    this.put(c, 0.35, -0.55, Math.PI - 0.2); this.put(j, 1.0, -0.7, Math.PI + 0.15); for (const p of [c, j]) { p.play('Proud'); p.setFace(t > 2.4 ? 'proud' : 'neutral'); }
    this.pal(0, -3.0, 1.3, Math.PI / 2 + 0.9).play(t > 3 ? 'Jump' : 'Idle'); this.pal(1, 2.9, 1.2, Math.PI + 0.7).play(t > 3 ? 'Jump' : 'Idle');
    if (this.act(0.2)) this.audio.bell(); if (this.act(2.3)) this.say('Teacher? May I go home?', 2.6, new THREE.Vector3(this.o.x - 1.5, 1.7, this.o.z)); if (this.act(3.4)) this.audio.laugh(1.2);
    this.shot(0.1, 1.6, -4.7, 0, 0.95, 0);
  }
  /** After the last level: everybody on the floor, laughing. Even Mom. */
  private finale() {
    const { solomiia: s, mom, capybara: c, johnson: j } = this.cast.a, t = this.t, flop = ease(0.7, 1.3, t), bounce = Math.abs(Math.sin(t * 9)) * 0.03 * flop; 
    const lie = (a: Actor, x: number, z: number, yaw: number, r: number, h: number) => { a.root.visible = true; a.root.position.set(this.o.x + x, h * flop + bounce, this.o.z + z); a.root.rotation.set(-1.35 * flop, yaw, r, 'YXZ'); };
    lie(s, 0.45, 0.75, Math.PI, 0.12, 0.14); lie(mom, -0.55, 1.15, Math.PI, -0.1, 0.16); s.play(flop < 0.5 ? 'Celebrate' : 'Idle', { speed: 1.6 }); s.setFace(t % 1.6 > 0.9 ? 'giggle' : 'triumph'); s.ears = 'up'; mom.play('Laugh'); mom.setFace(t < 0.6 ? 'tired' : 'laugh');
    this.put(c, 1.4, 0.1, Math.PI - 0.3, bounce * 2); this.put(j, -1.6, 0.15, Math.PI + 0.35, bounce * 2); for (const p of [c, j]) { p.play('Proud'); p.setFace('proud'); }
    // The curtain call: the friends in their costumes on the stage, and Dad films it all.
    this.prop('scene', '6:stage', 0, 4.6, 0, Math.PI, 0.72);
    [-2.7, -0.95, 0.95, 2.7].forEach((x, i) => { const k = this.pal(i, x, 3.9, Math.PI + x * 0.08, 0.22); costume(k, i); k.play('Jump', 0.9 + i * 0.07); });
    if (!this.film) { this.group.add(this.cast.dad.root); this.film = new Filming(this.cast.dad, this.assets, this.group); } if (this.act(4.4)) this.film.applaud(); this.film.update(this.o.x - 2.2, this.o.z + 0.75, Math.PI / 2 - 0.35, dtOf(t, this.last), t, 'laugh'); if (this.act(5.2)) this.say('I got it all on video!', 2.6, new THREE.Vector3(this.o.x - 2.2, 2.0, this.o.z + 0.75));
    for (const at of [1.2, 2.2, 4.6, 5.6]) if (this.act(at)) this.audio.laugh(at % 2 > 1 ? 1.25 : 0.85); if (this.act(2.9)) this.say('OK... 5 more minutes.', 4, new THREE.Vector3(this.o.x - 0.9, 1.75, this.o.z + 1.2)); if (this.act(3.2)) this.fx.burst({ x: this.o.x, z: this.o.z + 2.2 }, 1.2, 50, [0xffcf3f, 0xff6fb5, 0x4fb3e8, 0x7ccf5a], { speed: 3, size: 0.06, fall: 4, life: 1.8 });
    this.shot(lerp(0, 0.1, flop), lerp(1.6, 2.35, flop), lerp(-4.6, -4.1, flop), -0.15, lerp(0.8, 0.72, flop), lerp(0, 1.2, flop));
  }
}
