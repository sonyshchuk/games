import * as THREE from 'three';
import { angleDiff } from './input';
import type { Vec } from './sim/maze';

/** Chase camera: behind and above, high enough to look over the hedges. */
export class ChaseCamera {
  readonly cam = new THREE.PerspectiveCamera(50, 1, 0.2, 120);
  yaw = 0; /** where the picture really looks */ viewYaw = 0; private look = new THREE.Vector3(); private zoom = 1; private side = 0; private shake = 0;
  resize(w: number, h: number) { this.cam.aspect = w / h; this.cam.fov = w / h > 1.9 ? 45 : 50; this.cam.updateProjectionMatrix(); }
  snap(p: Vec, yaw: number) { this.yaw = yaw; this.look.set(p.x, 0.9, p.z); this.zoom = 1; this.side = 0; this.update(p, yaw, 0, false); }
  bump(a = 0.25) { this.shake = a; }
  update(p: Vec, yaw: number, dt: number, near: boolean) {
    const swing = angleDiff(yaw, this.yaw), most = 4.4 * dt; // follows closely, so the picture stops turning when she does; quarter turns stay smooth
    this.yaw += Math.max(-most, Math.min(most, swing * (1 - Math.exp(-dt * 11))));
    this.look.lerp(new THREE.Vector3(p.x, 0.9, p.z), dt ? 1 - Math.exp(-dt * 14) : 1);
    this.zoom += ((near ? 0.76 : 1) - this.zoom) * (1 - Math.exp(-dt * 7));
    this.shake = Math.max(0, this.shake - dt);
    // A near-catch is seen from the side, low and close, so both faces are in the picture.
    this.side += ((near ? 1 : 0) - this.side) * (dt ? 1 - Math.exp(-dt * 6) : 1); const yw = this.viewYaw = this.yaw + this.side * 0.75;
    const f = { x: Math.sin(yw), z: Math.cos(yw) }, d = 5.6 * this.zoom, h = (5.5 - 1.5 * this.side) * this.zoom, s = this.shake * 0.3;
    this.cam.position.set(this.look.x - f.x * d + (Math.random() - 0.5) * s, this.look.y + h - 0.9, this.look.z - f.z * d + (Math.random() - 0.5) * s);
    const a = 1.25 - this.side * 1.55; this.cam.lookAt(this.look.x + f.x * a, this.look.y, this.look.z + f.z * a);
  }
}

/** The little "mirror" that shows Mom from the front when she is close behind or busy. */
export class MomCamera {
  readonly cam = new THREE.PerspectiveCamera(38, 1.25, 0.2, 40); private pos = new THREE.Vector3(); private at = new THREE.Vector3(); private on = false;
  update(p: Vec, yaw: number, low: boolean, dt: number, active: boolean) {
    const k = this.on && active ? 1 - Math.exp(-dt * 8) : 1; this.on = active; const side = yaw + (low ? 0.75 : 0.42), d = low ? 2.7 : 3.0;
    this.pos.lerp(new THREE.Vector3(p.x + Math.sin(side) * d, low ? 1.25 : 1.5, p.z + Math.cos(side) * d), k); this.at.lerp(new THREE.Vector3(p.x + Math.sin(yaw) * 0.25, low ? 0.72 : 1.15, p.z + Math.cos(yaw) * 0.25), k);
    this.cam.position.copy(this.pos); this.cam.lookAt(this.at); this.cam.updateMatrixWorld();
  }
}
