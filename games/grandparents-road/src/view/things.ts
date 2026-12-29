import * as THREE from 'three';
import type { Block, DriveSim, Slow } from '../sim/drive';
import type { BlockKind, Thing } from '../sim/types';
import { Actor } from './actor';
import type { Assets } from './assets';
import { damp, lerp, smooth } from './gfx';
import type { World } from './world';

const COLORS = [0xe8505a, 0xffc93c, 0x3fb8af, 0x7a6fd0, 0xff8f5a, 0xf49ac1];
const FAR = 135;
/** The colours of Mom's balloons, on the road and on the roof. */
export const BALLOONS = [0xe8505a, 0xffc93c, 0x4fb3e8, 0x8fca66, 0xf49ac1, 0xb57be8, 0xff9d45];
interface Crew { block: Block; root: THREE.Group; actors: Actor[]; props: THREE.Object3D[] }
interface Truck { slow: Slow; root: THREE.Group; wheels: THREE.Object3D[] }
/** Everything on the road: holes, buttons, vehicles, animals, and the lookout's markers. */
export class Things {
  group = new THREE.Group(); private still: { s: number; o: THREE.Object3D }[] = []; private buttons: THREE.InstancedMesh; private got: number[] = []; private trucks: Truck[] = []; private crews: Crew[] = []; private marks: THREE.InstancedMesh; private o = new THREE.Object3D(); private col = new THREE.Color(); private t = 0; private air: { t: Thing; i: number; got: number }[] = []; private balloons: THREE.InstancedMesh | null = null; private strings: THREE.InstancedMesh | null = null; private mice: { s: number; o: THREE.Object3D }[] = [];
  constructor(private w: DriveSim, private world: World, private assets: Assets) {
    for (const t of w.d.things) {
      if (t.kind === 'pothole' || t.kind === 'bump') { const o = assets.mesh(t.kind === 'pothole' ? 'f_pothole' : 'f_bump'); world.put(o, t.s, t.x, t.s); o.rotation.y = world.road.at(t.s).yaw + (t.kind === 'pothole' ? (t.s % 3 - 1) * 0.5 : 0); o.scale.set(t.w / (t.kind === 'pothole' ? 0.62 : 0.9), 1, t.kind === 'pothole' ? 1 : 1); o.castShadow = t.kind === 'bump'; this.still.push({ s: t.s, o }); }
      if (t.kind === 'ramp') { const o = assets.mesh('f_ramp'); world.put(o, t.s - 0.9, t.x); this.still.push({ s: t.s, o }); }
      if (t.kind === 'mouse') { const o = assets.mesh('mouse'); this.mice.push({ s: t.s, o }); this.group.add(o); }
    }
    for (const x of this.still) this.group.add(x.o);
    w.d.things.forEach(t => { if (t.kind === 'balloon') this.air.push({ t, i: this.air.length, got: 0 }); }); if (this.air.length) { const make = (n: string) => { const m = new THREE.InstancedMesh(assets.geo(n), assets.smooth, this.air.length); m.frustumCulled = false; this.group.add(m); return m; }; this.balloons = make('balloon'); this.strings = make('balloon_string'); this.balloons.castShadow = true; this.balloons.setColorAt(0, this.col); }
    this.buttons = new THREE.InstancedMesh(assets.geo('button'), assets.smooth, w.buttons.length); this.buttons.frustumCulled = false; this.buttons.castShadow = true; w.buttons.forEach((_, i) => { this.buttons.setColorAt(i, new THREE.Color(COLORS[Math.floor(i / 3) % 6])); this.got.push(0); }); this.group.add(this.buttons);
    this.marks = new THREE.InstancedMesh(assets.geo('marker'), new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x333333 }), 14); this.marks.frustumCulled = false; this.marks.setColorAt(0, new THREE.Color()); this.group.add(this.marks);
  }
  private truck(slow: Slow): Truck {
    const root = new THREE.Group(), wheels: THREE.Object3D[] = [], big = (x: number, y: number, z: number, r: number) => { const m = this.assets.mesh('wheel_farm'); m.position.set(x, y, z); m.scale.set(1, r, r); root.add(m); wheels.push(m); }; root.add(this.assets.mesh(slow.kind));
    if (slow.kind === 'haycart') for (const s of [-1, 1]) { big(s * 0.8, 0.55, -0.9, 0.55); big(s * 0.8, 0.55, 0.9, 0.55); } else for (const s of [-1, 1]) { big(s * 0.76, 0.78, -0.75, 0.78); big(s * 0.66, 0.45, 1.05, 0.45); }
    this.group.add(root); return { slow, root, wheels };
  }
  private crew(block: Block): Crew {
    const root = new THREE.Group(), actors: Actor[] = [], props: THREE.Object3D[] = [], a = (id: 'duck' | 'duckling' | 'hedgehog' | 'cow', scale = 1) => { const x = new Actor(id, this.assets); x.root.scale.setScalar(scale); actors.push(x); root.add(x.root); }, p = (n: string) => { const m = this.assets.mesh(n); props.push(m); root.add(m); };
    if (block.kind === 'ducks') { a('duck', 1.35); for (let i = 0; i < 4; i++) a('duckling', 1.25); } if (block.kind === 'hedgehogs') { a('hedgehog', 1.5); a('hedgehog', 1.35); a('hedgehog', 0.95); a('hedgehog', 0.85); a('hedgehog', 0.95); p('g_carpet'); props[0].visible = false; } if (block.kind === 'cow') a('cow', 1); if (block.kind === 'snowman') p('snowman'); if (block.kind === 'wool') p('f_wool');
    this.group.add(root); return { block, root, actors, props };
  }
  private free(o: THREE.Object3D) { o.removeFromParent(); }
  /** The world position in front of the car where the gadget should reach. */
  where(kind: BlockKind) { const c = this.crews.find(q => q.block.kind === kind && q.block.state !== 'gone'); return c ? c.root.getWorldPosition(new THREE.Vector3()) : null; }
  update(dt: number) {
    this.t += dt; const w = this.w, s = w.s, near = (q: number) => q > s - 16 && q < s + FAR, W = this.world, o = this.o;
    for (const x of this.still) x.o.visible = near(x.s); for (const m of this.mice) { const k = (w.s - m.s + 34) / 34; m.o.visible = k > 0 && k < 1.5; if (m.o.visible) { const x = -4 + k * 7; W.put(m.o, m.s + 6, x, -Math.PI / 2, 0.02 + Math.abs(Math.sin(this.t * 14)) * 0.06); } }
    let shown = 0; w.buttons.forEach((b, i) => { if (b.got) this.got[i] = Math.min(1, this.got[i] + dt * 3.5); else this.got[i] = 0; if (this.got[i] >= 1 || b.s < s - 14 || b.s > s + 105) return; const g = this.got[i], p = W.road.at(b.s + (b.got ? (w.s - b.s) * g : 0), b.x); o.position.set(p.x, 0.62 + Math.sin(this.t * 3 + i) * 0.08 + g * 1.6, p.z); o.rotation.set(0, this.t * 2.2 + i * 0.4, 0); o.scale.setScalar(1 - g * 0.8); o.updateMatrix(); this.buttons.setMatrixAt(shown, o.matrix); this.buttons.setColorAt(shown++, this.col.set(COLORS[Math.floor(i / 3) % 6])); }); this.buttons.count = shown; this.buttons.instanceMatrix.needsUpdate = true; if (this.buttons.instanceColor) this.buttons.instanceColor.needsUpdate = true;
    this.fly(dt);
    // vehicles
    for (const q of w.slows) { const has = this.trucks.find(t => t.slow === q), want = near(q.s) && q.off < 1; if (want && !has) this.trucks.push(this.truck(q)); if (has && !want) { this.free(has.root); this.trucks.splice(this.trucks.indexOf(has), 1); } }
    this.trucks = this.trucks.filter(t => { if (w.slows.includes(t.slow)) return true; this.free(t.root); return false; });
    for (const t of this.trucks) { const q = t.slow, side = Math.sign(q.x), k = smooth(q.off); W.put(t.root, q.s, q.x + side * k * 7.5, -side * Math.sin(k * Math.PI) * 0.75); t.root.position.y = Math.max(0, t.root.position.y) + (q.on ? Math.abs(Math.sin(this.t * 9)) * 0.025 : 0); const v = q.on ? q.speed : 0; for (const x of t.wheels) x.rotation.x += v * dt / x.scale.y; }
    // animals and blocks
    for (const b of w.blocks) { const has = this.crews.find(c => c.block === b), want = near(b.s) && (b.state !== 'gone' || s - b.s < 14); if (want && !has) this.crews.push(this.crew(b)); if (has && !want) { this.free(has.root); this.crews.splice(this.crews.indexOf(has), 1); } }
    this.crews = this.crews.filter(c => { if (w.blocks.includes(c.block)) return true; this.free(c.root); return false; });
    for (const c of this.crews) { for (const a of c.actors) a.shadow(Math.abs(c.block.s - s) < 45); this.act(c, dt); }
    // lookout
    let n = 0; if (w.lookout > 0) { const pulse = 1 + Math.sin(this.t * 6) * 0.1, put = (q: number, x: number, y: number, col: number) => { if (q < s + 4 || q > s + 95 || n >= 14) return; const p = W.road.at(q, x), size = (0.9 + (q - s) * 0.012) * pulse; o.position.set(p.x, y + Math.sin(this.t * 4 + q) * 0.12, p.z); o.rotation.set(0, W.road.at(q).yaw + Math.PI, 0); o.scale.setScalar(size); o.updateMatrix(); this.marks.setMatrixAt(n, o.matrix); this.marks.setColorAt(n++, new THREE.Color(col)); };
      for (const t of w.d.things) if (t.kind === 'pothole' || t.kind === 'bump') put(t.s, t.x, 1.1, 0xff5a4a); for (const b of w.blocks) if (b.state !== 'gone') put(b.s, 0, 2.6, 0xffb52e); for (const q of w.slows) if (q.off === 0) put(q.s, q.x, 3.2, 0xffb52e); let last = -99; for (const b of w.buttons) if (!b.got && b.s - last > 14) { last = b.s; put(b.s, b.x, 1.7, 0x46c46a); } }
    this.marks.count = n; this.marks.visible = n > 0; this.marks.instanceMatrix.needsUpdate = true; if (this.marks.instanceColor) this.marks.instanceColor.needsUpdate = true;
  }
  /** Drive 5: balloons over the bumps. A caught one hurries to the roof. */
  private fly(dt: number) {
    if (!this.balloons || !this.strings) return; const w = this.w, o = this.o; let n = 0;
    for (const b of this.air) {
      const t = b.t as Extract<Thing, { kind: 'balloon' }>; if (w.caught.has(t)) b.got = Math.min(1, b.got + dt * 3); if (b.got >= 1 || t.s < w.s - 14 || t.s > w.s + FAR) continue;
      const g = b.got, p = this.world.road.at(lerp(t.s, w.s, g), lerp(t.x, w.x, g)); o.position.set(p.x, 2.55 + Math.sin(this.t * 2 + b.i) * 0.10 + Math.sin(g * Math.PI) * 0.6, p.z); o.rotation.set(Math.sin(this.t * 1.7 + b.i) * 0.10, b.i, Math.sin(this.t * 1.3 + b.i) * 0.12); o.scale.setScalar(1.35 - g * 0.8); o.updateMatrix(); this.balloons.setMatrixAt(n, o.matrix); this.balloons.setColorAt(n, this.col.set(BALLOONS[b.i % 7])); this.strings.setMatrixAt(n++, o.matrix);
    }
    for (const m of [this.balloons, this.strings]) { m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true; } this.balloons.instanceColor!.needsUpdate = true;
  }
  /** Each kind of block has its own small act: waiting on the road, then leaving. */
  private act(c: Crew, dt: number) {
    const b = c.block, W = this.world, far = b.state === 'far', k = b.state === 'clearing' ? smooth(b.t / 1.5) : b.state === 'gone' ? 1 : 0, on = b.state === 'crossing' ? smooth(b.t / 3.2) : far ? 0 : 1, gone = b.state === 'gone' ? (this.w.t - (this.w.t - b.t)) : 0; W.put(c.root, b.s, 0); void gone;
    const walk = (a: Actor, x: number, z: number, turn: number, go: boolean, y = 0) => { a.root.position.set(-x, y, z); a.root.rotation.y += (turn - a.root.rotation.y) * damp(dt, 8); a.play(go ? 'Walk' : 'Idle', { speed: go ? 1.5 : 1 }); a.update(dt); };
    if (b.kind === 'ducks') c.actors.forEach((a, i) => { const from = -5.4 - i * 0.62, rest = 1.1 - i * 0.62, away = 6.6 - i * 0.55, x = lerp(lerp(from, rest, on), away, k), z = i ? Math.sin(i * 2.1 + this.t * (on < 1 ? 4 : 1.4)) * 0.16 : 0; walk(a, x, z, -Math.PI / 2 + (on === 1 && !k ? Math.sin(this.t * 1.3 + i) * 0.5 : 0), (on > 0 && on < 1) || (k > 0 && k < 1)); });
    if (b.kind === 'hedgehogs') { const p = c.props[0]; p.visible = b.state === 'clearing' || b.state === 'gone'; p.scale.set(Math.max(0.02, smooth(b.state === 'gone' ? 1 : b.t / 0.4)), 1, 1); p.position.set(2, 0.02, 0); c.actors.forEach((a, i) => { const x = lerp(lerp(-5 - i * 0.7, 1 - i * 0.62, on), 6 - i * 0.5, k); walk(a, x, Math.sin(i * 1.7) * 0.3, -Math.PI / 2, on > 0 && on < 1); if (k > 0 && k < 1) { a.root.rotation.z = -k * Math.PI * 4; a.root.position.y = 0.16 + Math.abs(Math.sin(k * 9)) * 0.12; } else a.root.rotation.z = 0; }); }
    if (b.kind === 'cow') { const a = c.actors[0]; walk(a, lerp(0.1, 5.8, k), 0, k > 0 ? -Math.PI / 2 : -Math.PI / 2 - 0.25, k > 0 && k < 1); }
    if (b.kind === 'snowman') { const p = c.props[0], bow = Math.sin(Math.min(1, k * 2) * Math.PI) * 0.6; p.position.set(-lerp(0, 5.6, smooth(k, 0.4, 1)), 0, 0); p.rotation.set(0.12 + bow, Math.PI, Math.sin(this.t * 2) * 0.04); }
    if (b.kind === 'wool') { const p = c.props[0], x = lerp(0, 6.4, k * k) + (on < 1 ? -(1 - on) * 6 : 0); p.position.set(-x, 1.15 + (on < 1 ? Math.abs(Math.sin(on * 7)) * 0.4 * (1 - on) : 0), 0); p.rotation.set(0.3, 0, x / 1.15); }
  }
  dispose() { this.group.removeFromParent(); this.buttons.dispose(); (this.marks.material as THREE.Material).dispose(); this.marks.dispose(); this.balloons?.dispose(); this.strings?.dispose(); }
}
