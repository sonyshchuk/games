import * as THREE from 'three';
import { stageLift } from '../sim/school';
import type { World } from '../sim/types';
import type { Actor, Grip, Reach } from './actor';
import type { Assets } from './assets';
import { KidActor } from './kids';

const COSTUMES = ['cosSun', 'cosFlower', 'cosMushroom', 'cosBunny'];
/** Dresses a schoolmate for the play. */
export const costume = (k: KidActor, i: number) => k.hold('costume', COSTUMES[i % 4], true, [0, 0.19, 0]);
const side = (x: number): Grip => ({ point: [x, 0, -0.012], bar: [0, 1, 0], fingers: [0, 0, 1] });

/** Dad with his phone in both hands, always filming. */
export class Filming {
  phone: THREE.Mesh; private clapping = 0;
  constructor(readonly dad: Actor, assets: Assets, group: THREE.Object3D) { this.phone = assets.mesh('dadPhone'); this.phone.scale.setScalar(1.25); group.add(this.phone); dad.strip(); dad.root.visible = true; }
  applaud() { this.clapping = 2.6; }
  update(x: number, z: number, yaw: number, dt: number, t: number, face = '', glance: number | null = null) {
    const d = this.dad; this.clapping = Math.max(0, this.clapping - dt); d.root.position.set(x, 0, z); d.root.rotation.y = yaw; const clap = this.clapping > 0; this.phone.visible = !clap;
    const f = { x: Math.sin(yaw), z: Math.cos(yaw) }; this.phone.position.set(x + f.x * 0.42, 1.40 + Math.sin(t * 1.3) * 0.012, z + f.z * 0.42); this.phone.rotation.y = yaw;
    const at = (g: number): Reach => ({ tool: null, at: [0, 0, 0], thing: this.phone, grip: side(g), elbow: [g > 0 ? 0.7 : -0.7, -0.9, -0.1] }); d.reach = clap ? {} : { L: at(0.082), R: at(-0.082) };
    d.play(clap ? 'Clap' : 'Film'); d.setFace(clap ? 'laugh' : face); d.glance = glance === null || clap ? null : [glance, 0]; d.update(dt);
  }
}
/** The school play in the hall: costumed kids on stage, the spot where Solomiia can join in, and Dad next to the chairs. */
export class HallView {
  group = new THREE.Group(); private kids: KidActor[]; private spot: THREE.Mesh; private star: THREE.Mesh; film: Filming;
  constructor(assets: Assets, dad: Actor) {
    this.kids = [0, 1, 2, 3].map(i => { const k = new KidActor(assets, (i * 3 + 1) % 4); costume(k, i); this.group.add(k.root); return k; });
    this.spot = assets.mesh('spot'); this.spot.castShadow = false; this.spot.receiveShadow = true; this.star = assets.mesh('star'); this.group.add(this.spot, this.star, dad.root); this.film = new Filming(dad, assets, this.group);
  }
  update(w: World, dt: number, t: number, cam: THREE.Vector3, viewYaw: number) {
    const h = w.school!.hall, far = Math.hypot(h.spot.x - cam.x, h.spot.z - cam.z) > 38, on = h.show > 0; this.group.visible = !far; if (far) return;
    const fx = Math.sin(viewYaw), fz = Math.cos(viewYaw), seen = (x: number, z: number) => { const a = (x - cam.x) * fx + (z - cam.z) * fz, b = Math.abs((x - cam.x) * fz - (z - cam.z) * fx); return on || (a > -1.5 && a < 32 && b < Math.max(0, a) * 1.05 + 3); };
    const act = Math.floor(t / 3) % 4;
    this.kids.forEach((k, i) => {
      const x = [-3.3, -1.9, 1.9, 3.3][i]; k.root.position.set(h.spot.x + x + Math.sin(t * 0.9 + i) * 0.22, 0.30, h.spot.z - 0.75 + (i % 3 ? 0 : 0.35)); k.root.rotation.y = -x * 0.09 + Math.sin(t * 1.7 + i) * 0.14;
      k.play(on || act === 1 ? 'Jump' : act === 3 ? 'Five' : act === i % 3 ? 'Walk' : 'Idle', on ? 1.1 : 0.9); k.root.visible = seen(k.root.position.x, k.root.position.z); if (!k.root.visible) return; k.shadow(Math.hypot(k.root.position.x - cam.x, k.root.position.z - cam.z) < 13); k.update(dt);
    });
    const ready = !on && !h.cool; this.spot.visible = this.star.visible = ready; this.spot.position.set(h.spot.x, 0.305, h.spot.z); this.spot.scale.setScalar(1 + Math.sin(t * 4) * 0.05); this.star.position.set(h.spot.x, 1.55 + Math.sin(t * 3) * 0.12, h.spot.z); this.star.rotation.y = t * 1.6;
    const yaw = Math.atan2(h.spot.x - h.dad.x, h.spot.z - h.dad.z), held = w.mom.state === 'distracted' && Math.hypot(w.mom.pos.x - h.dad.x, w.mom.pos.z - h.dad.z) < 3; let look: number | null = null;
    if (held) { const a = Math.atan2(w.mom.pos.x - h.dad.x, w.mom.pos.z - h.dad.z) - yaw; look = Math.max(-1.3, Math.min(1.3, Math.atan2(Math.sin(a), Math.cos(a)))); }
    const near = Math.hypot(w.mom.pos.x - h.dad.x, w.mom.pos.z - h.dad.z) < 5; this.film.dad.root.visible = !on && (near || seen(h.dad.x, h.dad.z)); this.film.dad.shadow(Math.hypot(h.dad.x - cam.x, h.dad.z - cam.z) < 14);
    this.film.update(h.dad.x, h.dad.z, yaw, dt, t, held ? 'shh' : on ? 'laugh' : '', look);
  }
}
export { stageLift };
