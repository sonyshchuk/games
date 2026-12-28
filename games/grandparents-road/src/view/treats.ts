import * as THREE from 'three';
import type { Actor, Reach } from './actor';
import type { Assets } from './assets';
import { lerp } from './gfx';
const ease = (x: number, a = 0, b = 1) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** What Mom hands round in the car: a paper bag for green pigs, sandwiches for everybody else. */
export class Treats {
  bag: THREE.Object3D; private bagK = 0; private ate = -1; private bread: THREE.Object3D[]; private t = 0;
  constructor(assets: Assets, body: THREE.Object3D, private who: Record<'dad' | 'capybara' | 'johnson', Actor>, layer: number) {
    const add = (n: string) => { const m = assets.mesh(n); m.layers.set(layer); m.castShadow = false; m.visible = false; body.add(m); return m; }; this.bag = add('paper_bag'); this.bread = [add('sandwich'), add('sandwich')];
  }
  /** Mom's left hand, when it has something to hold. */
  get hand(): Reach | null { const o = this.bag.visible ? this.bag : this.ate >= 0 && this.ate < 1 ? this.bread[0] : null; return o && { tool: null, at: [0, 0, 0], thing: o, grip: { point: o === this.bag ? [-0.075, 0.08, 0] : [-0.09, 0.03, 0], bar: [0, 1, 0], fingers: [1, 0, 0.4] } }; }
  snack() { this.ate = 0; }
  clear() { if (this.ate >= 0) this.who.dad.setFace(''); this.ate = -1; this.bagK = 0; this.bag.visible = false; for (const b of this.bread) b.visible = false; }
  update(dt: number, bagging: boolean, heave: boolean) {
    this.t += dt; this.bagK = Math.max(0, Math.min(1, this.bagK + (bagging ? dt : -dt) * 5)); const b = this.bag, puff = heave ? Math.sin(this.t * 16) * 0.12 + 0.12 : 0; b.visible = this.bagK > 0; b.position.set(0, lerp(0.95, 1.13, ease(this.bagK)), 0.42); b.scale.set(1.35 * this.bagK * (1 + puff) || 0.001, 1.0 * this.bagK || 0.001, 1.1 * this.bagK * (1 + puff) || 0.001);
    if (this.ate < 0) return; const t0 = this.ate, t = this.ate += dt, [a, c] = this.bread, d = this.who.dad, J = this.who.johnson, bites = (k: number) => 1 - Math.floor(Math.max(0, Math.min(1, k)) * 4) / 4;
    const k = ease(t, 0.25, 1); a.position.set(lerp(-0.22, 0.36, k), lerp(1.18, 1.225, k) + Math.sin(k * Math.PI) * 0.10, lerp(0.42, 0.44, k)); a.rotation.set(0.9, 0, Math.sin(k * Math.PI) * 0.5); a.scale.setScalar(Math.max(0.001, 1.15 * bites((t - 1.1) / 1.4))); a.visible = t < 2.4;
    const q = ease(t, 1.2, 1.6); c.position.set(lerp(-0.34, -0.14, q), lerp(1.12, 1.185, q) + Math.sin(q * Math.PI) * 0.08, lerp(0.42, 0.47, q)); c.rotation.set(0.9, 0, 0); c.scale.setScalar(Math.max(0.001, 0.9 * bites((t - 1.7) / 1.4))); c.visible = t > 0.5 && t < 3;
    if (t0 < 1.1 && t >= 1.1) d.setFace('laugh'); if (t0 < 1.6 && t >= 1.6) J.play('Eat'); if (t >= 3.2) { this.ate = -1; d.setFace(''); if (J.clip === 'Eat') J.play('Sit'); this.bread.forEach(x => { x.visible = false; }); }
  }
}
