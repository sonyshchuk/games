import * as THREE from 'three';
import type { ActorId, Assets } from './assets';
import type { OutfitId } from '../levels';

export type EarMood = 'up' | 'back' | 'flat' | 'droopy';
export type { ActorId };
/** [tilt towards the front, fall outwards] in radians */
const EARS: Record<EarMood, [number, number]> = { up: [0, 0], back: [-0.75, 0.15], flat: [-0.55, 1.15], droopy: [0.5, 1.0] };
const LOOK: Record<ActorId, string> = { solomiia: 'happy', mom: 'determined', capybara: 'neutral', johnson: 'neutral', dad: '' };
/** Outfit -> who wears it, on which bone, at which offset (metres, bone space of the model at rest). */
export const WEAR: Record<OutfitId, { who: ActorId; bone: string; pos: [number, number, number]; rot?: [number, number, number]; scale: number }> = {
  pirate: { who: 'capybara', bone: 'head', pos: [0, 0.08, 0.06], rot: [-0.08, 0, 0], scale: 0.64 },
  chef: { who: 'capybara', bone: 'head', pos: [0, 0.082, 0.06], rot: [-0.1, 0, 0], scale: 0.74 },
  sunglasses: { who: 'johnson', bone: 'head', pos: [0, 0.028, 0.175], scale: 0.72 },
  scarf: { who: 'johnson', bone: 'head', pos: [0, -0.02, 0.0], rot: [0.35, 0, 0], scale: 0.74 },
  grad: { who: 'johnson', bone: 'head', pos: [0, 0.085, 0.05], rot: [-0.1, 0, 0], scale: 0.7 },
  cape: { who: 'solomiia', bone: 'chest', pos: [0, 0.1, -0.045], scale: 1.15 },
};
/** How a hand holds a tool: `point` is where the fist closes (tool space, metres), `bar` the way the handle runs there, `fingers` where the fingers point. */
export interface Grip { point: [number, number, number]; bar: [number, number, number]; fingers: [number, number, number] }
export const GRIPS: Record<'brush' | 'broom' | 'dustpan' | 'phoneHand', Grip> = {
  brush: { point: [0, 0.12, 0], bar: [0, 0, 1], fingers: [0, -1, 0] },
  broom: { point: [0, 0.85, -0.385], bar: [0, 0.97, 0.26], fingers: [0, -0.26, 0.97] },
  dustpan: { point: [0, 0.82, -0.44], bar: [0, 0.97, 0.26], fingers: [0, -0.26, 0.97] },
  phoneHand: { point: [0, -0.02, 0], bar: [0, 1, 0], fingers: [1, 0, 0] },
};
/** A free hand resting on the floor. */
const PALM: Grip = { point: [0, 0.03, 0], bar: [0, 0, 1], fingers: [0, 0, 1] };
export type Hand = 'L' | 'R';
/** Where a tool stands (or an empty hand rests), in the actor's own space: x to her left, z ahead. */
export interface Reach { tool: keyof typeof GRIPS | null; at: [number, number, number]; yaw?: number; scale?: number; /** which way the elbow points */ elbow?: [number, number, number]; /** instead of a tool in her fist: a thing that moves by itself, held at `grip` */ thing?: THREE.Object3D; grip?: Grip }
const V3 = THREE.Vector3, Qt = THREE.Quaternion;
/** Turns the z axis to `fingers` and the y axis to `bar`. */
const frame = (bar: THREE.Vector3, fingers: THREE.Vector3) => { const y = bar.clone().normalize(), x = new V3().crossVectors(y, fingers).normalize(), z = new V3().crossVectors(x, y); return new Qt().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };

export class Actor {
  root = new THREE.Group(); face = ''; clip = ''; round = 0; ears: EarMood = 'up'; bones = new Map<string, THREE.Object3D>();
  private mixer: THREE.AnimationMixer; private actions = new Map<string, THREE.AnimationAction>(); private now: THREE.AnimationAction | null = null;
  private morph: { mesh: THREE.Mesh; index: number; name: string }[] = []; private earBones: { bone: THREE.Object3D; side: number; rest: THREE.Quaternion }[] = [];
  private earNow = [0, 0]; private earVel = [0, 0]; private blinkIn = 2; private t = Math.random() * 9; private attached = new Map<string, THREE.Object3D>();
  gloves?: THREE.Object3D;
  /** Hands that hold something: arms bend so that the fist stays on the handle. */
  reach: Partial<Record<Hand, Reach>> = {}; private reachK = { L: 0, R: 0 }; private lastReach: Partial<Record<Hand, Reach>> = {}; private fist: Partial<Record<Hand, THREE.Quaternion>> = {};
  /** Turns model directions (up, forward) into the pigs' head bone, which points along the snout. */
  private headFix: THREE.Quaternion | null = null;
  /** Where the head should look: yaw relative to the body, and pitch (up is negative). Null = straight ahead. */
  glance: [number, number] | null = null; private look = [0, 0]; private headTurn = new THREE.Quaternion();
  constructor(readonly id: ActorId, private assets: Assets) {
    const f = assets.characters.get(id)!; this.root.add(f.scene); this.mixer = new THREE.AnimationMixer(f.scene);
    if (id === 'capybara' || id === 'johnson') f.scene.scale.setScalar(1.2); // slightly larger than life, so they still read from the chase camera
    f.scene.traverse(o => {
      if ((o as THREE.Bone).isBone) this.bones.set(o.name, o);
      if (!(o instanceof THREE.Mesh)) return;
      o.castShadow = true; o.receiveShadow = !o.name.endsWith('_Face'); o.frustumCulled = false; if (o.name.includes('Gloves')) { this.gloves = o; o.visible = false; }
      if (o.morphTargetDictionary) for (const [name, index] of Object.entries(o.morphTargetDictionary)) this.morph.push({ mesh: o, index, name });
    });
    for (const c of f.animations) this.actions.set(c.name.split('_').pop()!, this.mixer.clipAction(c));
    if (id === 'solomiia') for (const [n, side] of [['ear_L', 1], ['ear_R', -1]] as const) { const bone = this.bones.get(n)!; this.earBones.push({ bone, side, rest: bone.quaternion.clone() }); }
    if (id === 'capybara' || id === 'johnson') { this.root.updateMatrixWorld(true); this.headFix = this.bones.get('head')!.getWorldQuaternion(new THREE.Quaternion()).invert(); }
    if (id === 'mom' || id === 'dad') { this.root.updateMatrixWorld(true); for (const h of ['L', 'R'] as Hand[]) { // the fist at rest: thumb side to the front, fingers down the arm
      const b = this.bones.get('hand_' + h)!, q = b.getWorldQuaternion(new Qt()), down = b.getWorldPosition(new V3()).sub(this.bones.get('arm_lower_' + h)!.getWorldPosition(new V3())).normalize();
      this.fist[h] = q.invert().multiply(frame(new V3(0, 0, 1), down)); } }
    this.setFace(LOOK[id]); this.play('Idle', { fade: 0 }); this.mixer.update(Math.random());
  }
  has(clip: string) { return this.actions.has(clip); }
  play(clip: string, o: { fade?: number; once?: boolean; speed?: number; restart?: boolean } = {}) {
    const a = this.actions.get(clip); if (!a) return; a.timeScale = o.speed ?? 1;
    if (clip === this.clip && !o.restart) return;
    const old = this.now; this.clip = clip; this.now = a; a.reset(); a.setLoop(o.once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.once; a.play();
    if (old && old !== a) { const f = o.fade ?? 0.16; if (f) { a.enabled = true; old.crossFadeTo(a, f, false); } else old.stop(); }
  }
  /** Far away, a figure does without its shadow. */
  shadow(on: boolean) { if (on !== this.casting) { this.casting = on; this.root.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = on; }); } }
  private casting = true;
  setFace(f: string) { this.face = f; }
  setRound(v: number) { this.round = v; }
  /** Hangs a prop on a bone; `null` takes it off again. */
  hold(slot: string, model: string | null, bone = 'hand_R', pos: number[] = [0, 0, 0], rot: number[] = [0, 0, 0], scale = 1) {
    const old = this.attached.get(slot); if (old?.name === (model ?? '')) return;
    old?.removeFromParent(); this.attached.delete(slot); if (!model) return;
    const m = this.assets.mesh(model); m.position.set(pos[0], pos[1], pos[2]); m.rotation.set(rot[0], rot[1], rot[2]); m.scale.setScalar(scale); m.frustumCulled = false; if (this.headFix && bone === 'head') { m.position.applyQuaternion(this.headFix); m.quaternion.premultiply(this.headFix); } this.bones.get(bone)!.add(m); this.attached.set(slot, m);
  }
  /** Two-bone reach: puts the tool where it belongs, then brings hand, elbow and shoulder to its handle. */
  private grab(h: Hand, r: Reach, k: number) {
    const [up, low, hand] = ['arm_upper_', 'arm_lower_', 'hand_'].map(n => this.bones.get(n + h)!), G = r.grip ?? (r.tool ? GRIPS[r.tool] : PALM), s = r.thing?.scale.x ?? r.scale ?? 1;
    for (const b of [up, low, hand]) this.posed.set(b, b.quaternion.clone());
    const clip = [up, low, hand].map(b => b.quaternion.clone()); this.root.updateMatrixWorld(true);
    const rq = this.root.getWorldQuaternion(new Qt()), tq = r.thing ? r.thing.getWorldQuaternion(new Qt()) : rq.clone().multiply(new Qt().setFromAxisAngle(new V3(0, 1, 0), r.yaw ?? 0));
    const toolAt = r.thing ? r.thing.getWorldPosition(new V3()) : this.root.localToWorld(new V3(...r.at)), palmYaw = r.tool || r.grip ? null : h === 'L' ? new V3(-1, 0, 0.3) : new V3(1, 0, 0.3);
    const inTool = frame(palmYaw ?? new V3(...G.bar), new V3(...G.fingers)), handQ = tq.clone().multiply(inTool).multiply(this.fist[h]!.clone().invert());
    const wrist = new V3(...G.point).multiplyScalar(s).applyQuaternion(tq).add(toolAt).sub(new V3(...G.fingers).normalize().multiplyScalar(0.062).applyQuaternion(tq));
    const S = up.getWorldPosition(new V3()), E = low.getWorldPosition(new V3()), W = hand.getWorldPosition(new V3()), a = S.distanceTo(E), b = E.distanceTo(W);
    const to = wrist.clone().sub(S), d = Math.min(to.length(), (a + b) * 0.995); to.normalize();
    const pole = (r.elbow ? new V3(...r.elbow) : new V3(h === 'L' ? 0.8 : -0.8, -0.25, -0.7)).applyQuaternion(rq); pole.addScaledVector(to, -pole.dot(to)).normalize(); // elbows out and back
    const c = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), elbow = S.clone().addScaledVector(to, a * c).addScaledVector(pole, a * Math.sqrt(1 - c * c)), end = S.clone().addScaledVector(to, d);
    const turn = (bone: THREE.Object3D, from: THREE.Vector3, dir: THREE.Vector3) => this.setWorld(bone, new Qt().setFromUnitVectors(from.normalize(), dir.normalize()).multiply(bone.getWorldQuaternion(new Qt())));
    turn(up, E.clone().sub(S), elbow.clone().sub(S)); turn(low, hand.getWorldPosition(new V3()).sub(low.getWorldPosition(new V3())), end.clone().sub(low.getWorldPosition(new V3()))); this.setWorld(hand, handQ);
    if (k < 1) [up, low, hand].forEach((b, i) => b.quaternion.copy(clip[i].slerp(b.quaternion, k)));
  }
  private setWorld(b: THREE.Object3D, q: THREE.Quaternion) { b.quaternion.copy(b.parent!.getWorldQuaternion(new Qt()).invert().multiply(q)); b.updateMatrixWorld(true); }
  /** Puts a tool into a fist, handle through the fingers. */
  grip(slot: string, tool: keyof typeof GRIPS | null, h: Hand, scale = 1) {
    this.hold(slot, tool, 'hand_' + h, [0, 0, 0], [0, 0, 0], scale); const m = this.attached.get(slot); if (!m || !tool || m.userData.gripped) return; m.userData.gripped = true;
    const G = GRIPS[tool], f = new V3(...G.fingers).normalize(), q = this.fist[h]!.clone().multiply(frame(new V3(...G.bar), f).invert()); m.quaternion.copy(q);
    m.position.copy(f.multiplyScalar(0.062).sub(new V3(...G.point).multiplyScalar(scale)).applyQuaternion(q));
  }
  held(slot: string) { return this.attached.get(slot); }
  dress(worn: OutfitId[]) {
    for (const [o, w] of Object.entries(WEAR) as [OutfitId, (typeof WEAR)[OutfitId]][]) if (w.who === this.id) this.hold('outfit-' + o, worn.includes(o) ? o : null, w.bone, w.pos, w.rot, w.scale);
  }
  /** Ends an ending: takes everything off that is not an outfit. */
  strip() { this.glance = null; this.reach = {}; this.reachK = { L: 0, R: 0 }; for (const k of [...this.attached.keys()]) if (!k.startsWith('outfit-')) this.hold(k, null); if (this.gloves) this.gloves.visible = false; this.root.rotation.set(0, this.root.rotation.y, 0); this.root.position.y = 0; this.root.scale.setScalar(1); this.root.visible = true; }
  private posed = new Map<THREE.Object3D, THREE.Quaternion>();
  update(dt: number) {
    // The mixer does not rewrite a bone whose value stayed the same, so take last frame's glance off first or it would add up.
    for (const [b, q] of this.posed) b.quaternion.copy(q); this.posed.clear();
    this.t += dt; this.mixer.update(dt); this.blinkIn -= dt; if (this.blinkIn < -0.13) this.blinkIn = 1.6 + Math.random() * 3;
    const wide = ['panic', 'shocked', 'giggle', 'laugh', 'strain'].includes(this.face), k = 1 - Math.exp(-dt * 16);
    for (const m of this.morph) {
      const inf = m.mesh.morphTargetInfluences!, want = m.name === 'round' ? this.round : m.name === 'blink' ? (this.blinkIn < 0 && !wide ? 1 : 0) : m.name === this.face ? 1 : 0;
      inf[m.index] += (want - inf[m.index]) * (m.name === 'blink' ? Math.min(1, k * 2) : m.name === 'round' ? 1 - Math.exp(-dt * 6) : k);
    }
    if (!dt) return;
    const gy = this.glance ? Math.max(-2.3, Math.min(2.3, this.glance[0])) : 0, gp = this.glance ? this.glance[1] : 0, gk = 1 - Math.exp(-dt * 11); this.look[0] += (gy - this.look[0]) * gk; this.look[1] += (gp - this.look[1]) * gk;
    if (Math.abs(this.look[0]) + Math.abs(this.look[1]) > 0.01) { // share the turn between chest and head so the neck never looks broken
      const head = this.bones.get('head')!, chest = this.bones.get('chest'), part = chest ? 0.32 : 0; this.posed.set(head, head.quaternion.clone()); if (chest) this.posed.set(chest, chest.quaternion.clone());
      if (chest) chest.quaternion.premultiply(this.headTurn.setFromEuler(new THREE.Euler(0, this.look[0] * part, 0, 'YXZ')));
      head.quaternion.premultiply(this.headTurn.setFromEuler(new THREE.Euler(this.look[1], this.look[0] * (1 - part), 0, 'YXZ')));
    }
    for (const h of ['L', 'R'] as Hand[]) { // the reach fades in and out, so the arms never jump
      const r = this.reach[h]; if (r) this.lastReach[h] = r; this.reachK[h] = r ? Math.min(1, this.reachK[h] + dt * 6) : Math.max(0, this.reachK[h] - dt * 6);
      if (this.reachK[h] > 0 && this.lastReach[h]) this.grab(h, this.lastReach[h]!, this.reachK[h]);
    }
    if (!this.earBones.length) return;
    const goal = EARS[this.ears], run = this.clip.includes('Run') ? 0.13 : 0.03;
    for (let i = 0; i < 2; i++) { this.earVel[i] += ((goal[i] - this.earNow[i]) * 130 - this.earVel[i] * 13) * dt; this.earNow[i] += this.earVel[i] * dt; }
    for (const e of this.earBones) {
      const flap = Math.sin(this.t * (run > 0.1 ? 23 : 2.2) + e.side * 0.4) * run;
      e.bone.quaternion.copy(e.rest).premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(this.earNow[0] + flap, 0, -e.side * this.earNow[1])));
    }
  }
}
