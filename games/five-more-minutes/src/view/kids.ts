import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { stageLift } from '../sim/school';
import type { World } from '../sim/types';
import type { Assets } from './assets';

type KidClip = 'Idle' | 'Walk' | 'Run' | 'Five' | 'Talk' | 'Jump';
/** One schoolmate: a copy of the shared skeleton with one of the four meshes. */
export class KidActor {
  root = new THREE.Group(); private mixer: THREE.AnimationMixer; private actions = new Map<string, THREE.AnimationAction>(); private clip = ''; private mesh!: THREE.SkinnedMesh; private head: THREE.Object3D; private upright: THREE.Quaternion; private things = new Map<string, THREE.Mesh>();
  constructor(private assets: Assets, variant: number) {
    const f = assets.kid!, scene = SkeletonUtils.clone(f.scene); this.root.add(scene); const others: THREE.Object3D[] = []; let head: THREE.Object3D | null = null;
    scene.traverse(o => { if (o.name === 'head') head = o; if (o instanceof THREE.SkinnedMesh) { if (o.name === `SM_Kid${variant}`) this.mesh = o; else others.push(o); } });
    for (const o of others) o.removeFromParent();
    this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.head = head!; this.root.updateMatrixWorld(true); this.upright = this.head.getWorldQuaternion(new THREE.Quaternion()).invert();
    this.mixer = new THREE.AnimationMixer(scene); for (const c of f.animations) this.actions.set(c.name.split('_').pop()!, this.mixer.clipAction(c)); this.play('Idle'); this.mixer.update(Math.random() * 2);
  }
  play(clip: KidClip, speed = 1) {
    const a = this.actions.get(clip)!; a.timeScale = speed; if (clip === this.clip) return; const old = this.actions.get(this.clip); this.clip = clip; a.reset().play(); if (old) old.crossFadeTo(a, 0.14, false);
  }
  /** Something on the head (`onHead`) or carried in front of the body. */
  hold(slot: string, model: string | null, onHead = false, pos: [number, number, number] = [0, 0, 0]) {
    const old = this.things.get(slot); if ((old?.name ?? null) === model) return; old?.removeFromParent(); this.things.delete(slot); if (!model) return;
    const m = this.assets.mesh(model); m.position.set(...pos); if (onHead) { m.position.applyQuaternion(this.upright); m.quaternion.copy(this.upright); this.head.add(m); } else this.root.add(m); this.things.set(slot, m);
  }
  held(slot: string) { return this.things.get(slot); }
  shadow(on: boolean) { this.mesh.castShadow = on; for (const m of this.things.values()) m.castShadow = on; }
  update(dt: number) { this.mixer.update(dt); }
}
/** All schoolmates of level 6. */
export class KidsView {
  group = new THREE.Group(); private actors: KidActor[]; private yaw: number[] = [];
  constructor(assets: Assets, w: World) { this.actors = (w.school?.kids ?? []).map(k => { const a = new KidActor(assets, k.variant); this.group.add(a.root); this.yaw.push(0); return a; }); }
  update(w: World, dt: number, t: number, cam: THREE.Vector3, viewYaw: number) {
    if (!w.school) return; const fx = Math.sin(viewYaw), fz = Math.cos(viewYaw);
    w.school.kids.forEach((k, i) => {
      const a = this.actors[i], dx = k.pos.x - cam.x, dz = k.pos.z - cam.z, d = Math.hypot(dx, dz); a.root.visible = k.state !== 'away' && d < 30 && ((dx * fx + dz * fz > -1.5 && Math.abs(dx * fz - dz * fx) < Math.max(0, dx * fx + dz * fz) * 1.05 + 3) || Math.hypot(k.pos.x - w.mom.pos.x, k.pos.z - w.mom.pos.z) < 5); if (!a.root.visible) return;
      const goal = Math.atan2(k.dir.x, k.dir.z), diff = Math.atan2(Math.sin(goal - this.yaw[i]), Math.cos(goal - this.yaw[i])); this.yaw[i] += diff * (1 - Math.exp(-dt * 10)); a.root.position.set(k.pos.x, stageLift(w, k.pos), k.pos.z); a.root.rotation.y = this.yaw[i];
      if (k.wave > 0) a.play('Five', 1.4); else if (k.state === 'talk') a.play('Talk'); else if (k.speed > 2.2) a.play('Run', k.speed / 3.2); else if (k.speed > 0.1) a.play('Walk', 1.1); else a.play('Idle');
      const lent = w.items.find(x => x.onKid === i && !x.taken); // borrowed things: the cap on the head, everything else above it, easy to spot
      a.hold('lent', lent ? `school${lent.variant}` : null, lent?.variant === 9, lent?.variant === 9 ? [0, 0.30, 0.01] : [0, 1.35, 0]); const m = lent && lent.variant !== 9 ? a.held('lent') : null; if (m) { m.position.y = 1.32 + Math.sin(t * 4) * 0.06; m.rotation.y = t * 1.8; }
      a.hold('drawing', k.state === 'talk' ? 'drawing' : null, false, [0, 0.72, 0.27]); const p = a.held('drawing'); if (p) p.position.y = 0.72 + Math.abs(Math.sin(t * 6)) * 0.05;
      a.shadow(d < 13); a.update(dt);
    });
  }
}
