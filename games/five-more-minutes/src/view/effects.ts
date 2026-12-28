import * as THREE from 'three';
import { stageLift } from '../sim/school';
import type { Item, Poop, World } from '../sim/types';
import type { Vec } from '../sim/maze';
import type { Assets } from './assets';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), S = new THREE.Vector3();
interface Bit { p: THREE.Vector3; v: THREE.Vector3; life: number; max: number; size: number; fall: number }
/** Little puffs, crumbs and sparkles: one draw call for all of them. */
export class Particles {
  mesh: THREE.InstancedMesh; private bits: Bit[] = []; private next = 0;
  constructor(private max = 140) {
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ emissive: 0x333333 }), max); this.mesh.frustumCulled = false; this.mesh.count = max;
    for (let i = 0; i < max; i++) { this.bits.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, size: 0, fall: 0 }); this.mesh.setMatrixAt(i, M.makeScale(0, 0, 0)); this.mesh.setColorAt(i, new THREE.Color(1, 1, 1)); }
  }
  burst(at: Vec, y: number, n: number, colors: number[], o: { speed?: number; size?: number; fall?: number; life?: number } = {}) {
    for (let k = 0; k < n; k++) {
      const i = this.next = (this.next + 1) % this.max, b = this.bits[i], a = Math.random() * 7, s = (o.speed ?? 1.6) * (0.4 + Math.random());
      b.p.set(at.x, y, at.z); b.v.set(Math.cos(a) * s, (o.fall ?? 5) * (0.25 + Math.random() * 0.35), Math.sin(a) * s); b.max = b.life = (o.life ?? 0.7) * (0.6 + Math.random() * 0.7); b.size = (o.size ?? 0.07) * (0.6 + Math.random() * 0.8); b.fall = o.fall ?? 5;
      this.mesh.setColorAt(i, new THREE.Color(colors[k % colors.length]));
    }
    this.mesh.instanceColor!.needsUpdate = true;
  }
  update(dt: number) {
    let any = false;
    this.bits.forEach((b, i) => { if (b.life <= 0) return; any = true; b.life -= dt; b.v.y -= b.fall * dt * 1.6; b.p.addScaledVector(b.v, dt); if (b.p.y < b.size) { b.p.y = b.size; b.v.multiplyScalar(0.8); } const s = b.life > 0 ? b.size * Math.min(1, b.life / b.max * 2) : 0; this.mesh.setMatrixAt(i, M.compose(b.p, Q.identity(), S.set(s, s, s))); });
    this.mesh.visible = any; if (any) this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.mesh.dispose(); }
}
/** Poops on the floor and the threads the yarn balls leave behind. */
export class Mess {
  group = new THREE.Group(); private plops = new Map<number, THREE.Object3D>(); private yarns = new Map<number, { mesh: THREE.InstancedMesh; n: number }>(); private age = new Map<number, number>();
  private threadGeo = new THREE.CylinderGeometry(0.035, 0.035, 1, 6).rotateX(Math.PI / 2); private threadMat = new THREE.MeshLambertMaterial();
  constructor(private assets: Assets) {}
  private plop(p: Poop, y: number) {
    if (p.pig === 'capybara') { const m = this.assets.mesh('poop'); m.position.set(p.pos.x, y, p.pos.z); return m; }
    const part = this.assets.part('pellet'), m = new THREE.InstancedMesh(part.geometry, part.material, p.trail.length * 2); m.castShadow = true; m.frustumCulled = false;
    p.trail.forEach((t, i) => { for (const k of [0, 1]) m.setMatrixAt(i * 2 + k, M.compose(A.set(t.x + Math.sin(i * 7 + k * 2) * 0.16, 0, t.z + Math.cos(i * 5 + k * 3) * 0.16), Q.setFromAxisAngle(UP, i * 2 + k), S.setScalar(1.1))); });
    return m;
  }
  update(w: World, dt: number) {
    for (const [id, o] of this.plops) if (!w.poops.some(p => p.id === id)) { this.group.remove(o); if (o instanceof THREE.InstancedMesh) o.dispose(); this.plops.delete(id); }
    for (const p of w.poops) {
      let o = this.plops.get(p.id); if (!o) { o = this.plop(p, stageLift(w, p.pos)); this.plops.set(p.id, o); this.group.add(o); this.age.set(p.id, 0); }
      const a = this.age.get(p.id)! + dt; this.age.set(p.id, a);
      if (o instanceof THREE.InstancedMesh) { const n = p.trail.length * 2, gone = p.cleaned ? Math.min(n, Math.floor(p.cleaned * n) + 3) : 0; // Mom sweeps from the first pellet to the last
        o.count = Math.min(n, Math.ceil(a * 40)); if (gone) for (let i = 0; i < gone; i++) o.setMatrixAt(i, M.makeScale(0, 0, 0)); o.instanceMatrix.needsUpdate = true; }
      else { const s = 0.62 * (1 - p.cleaned * 0.85), j = a < 0.7 ? 1 + Math.sin(a * 26) * 0.35 * (1 - a / 0.7) : 1; o.scale.set(s * (2 - j) * Math.min(1, a * 7), s * j * Math.min(1, a * 7), s * (2 - j) * Math.min(1, a * 7)); }
    }
    for (const it of w.items) if (it.mission === 'yarn') this.thread(it);
  }
  private thread(it: Item) {
    const t = it.trail ?? []; if (t.length < 2 && !it.moving) return;
    let y = this.yarns.get(it.id); if (!y) { const mesh = new THREE.InstancedMesh(this.threadGeo, this.threadMat, 40); mesh.frustumCulled = false; mesh.count = 0; const c = new THREE.Color([0xe8463c, 0x8a5be0, 0x2fa8c8][it.variant % 3]); for (let i = 0; i < 40; i++) mesh.setColorAt(i, c); this.group.add(mesh); this.yarns.set(it.id, y = { mesh, n: 0 }); }
    const pts = it.taken ? t : [...t, it.pos]; y.n = Math.min(40, pts.length - 1);
    for (let i = 0; i < y.n; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); y.mesh.setMatrixAt(i, M.compose(A.set((a.x + b.x) / 2, 0.035, (a.z + b.z) / 2), Q.setFromAxisAngle(UP, Math.atan2(b.x - a.x, b.z - a.z)), S.set(1, 1, Math.max(0.01, l)))); }
    y.mesh.count = y.n; y.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { for (const y of this.yarns.values()) y.mesh.dispose(); for (const o of this.plops.values()) if (o instanceof THREE.InstancedMesh) o.dispose(); this.threadGeo.dispose(); this.threadMat.dispose(); }
}
