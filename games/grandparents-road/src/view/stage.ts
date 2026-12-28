import * as THREE from 'three';
import type { Audio } from '../audio';
import type { Fabric } from '../drives';
import { Actor } from './actor';
import type { ActorId, Assets } from './assets';
import type { Car } from './car';
import { Effects } from './effects';
import { canvas, Lights, LOOKS, quiltTexture, seeded, skyTexture } from './gfx';

/** A small theatre for mini-games, visits and other scenes: its own scene, floor, light and camera. */
export class Stage {
  scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 260); lights: Lights; fx = new Effects(); set = new THREE.Group(); private cast = new Map<string, Actor>(); on = new Set<Actor>(); floor: THREE.Mesh; private tex: THREE.Texture[] = []; t = 0;
  /** what the camera should show: middle, and the width and height that must fit */ private aim = { at: new THREE.Vector3(), from: new THREE.Vector3(0, 0, 1), w: 8, h: 4.5 }; private now = { at: new THREE.Vector3(), from: new THREE.Vector3(), d: 9 }; private snap = true;
  /** moves the picture up a little, so that the help at the bottom covers nothing */ lift = 0;
  constructor(readonly assets: Assets, readonly audio: Audio, readonly car: Car, shadows: number) {
    // The floor needs small tiles: the rolling planet (gfx.ts) sinks far corners, and one big square would sink as a whole.
    this.lights = new Lights(this.scene, shadows, 13); this.floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 32, 32).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial()); this.floor.receiveShadow = true; this.scene.add(this.set, this.fx.group);
  }
  /** Clears the stage and lays out new cloth. */
  open(f: Fabric, o: { floor?: boolean; trees?: boolean | number } = {}) {
    this.close(); const L = LOOKS[f], q = quiltTexture(f), s = skyTexture(L.sky); q.repeat.set(200 / 24, 200 / 24); this.tex.push(q, s); (this.floor.material as THREE.MeshLambertMaterial).map = q; (this.floor.material as THREE.MeshLambertMaterial).needsUpdate = true; this.scene.background = s; this.scene.fog = new THREE.Fog(L.fog, 45, 150); this.lights.set(f, true); this.lift = 0; this.lights.at(0, 0); this.floor.visible = o.floor ?? true; this.set.add(this.floor); this.snap = true; this.t = 0;
    if (o.trees ?? true) { const r = seeded(f.length * 3), put = (name: string, n: number, colors: number[]) => { const m = new THREE.InstancedMesh(this.assets.geo(name), this.assets.mat(name), n), b = new THREE.Object3D(), rr = seeded(name === 'f_fir' ? 77 : 41); m.frustumCulled = false; for (let i = 0; i < n; i++) { const a = rr(-1.25, 1.25), d = rr(15, 42), z = rr(0.9, 1.7); b.position.set(Math.sin(a) * d, 0, -Math.cos(a) * d); b.rotation.y = rr(0, 6); b.scale.setScalar(z); b.updateMatrix(); m.setMatrixAt(i, b.matrix); m.setColorAt(i, new THREE.Color(colors[Math.floor(rr(0, colors.length))])); } this.set.add(m); }; void r; const k = Number(o.trees ?? 1); put('f_trunk', Math.round(34 * k), [0xffffff]); put('f_pom', Math.round(34 * k), L.trees); put('f_fir', Math.round(18 * k), L.firs); }
    return this;
  }
  close() { for (const a of this.on) { a.root.removeFromParent(); a.strip(); } this.on.clear(); this.set.traverse(o => { if (o instanceof THREE.InstancedMesh) o.dispose(); }); this.set.clear(); for (const t of this.tex) t.dispose(); this.tex = []; this.fx.clear(); if (this.car.root.parent === this.set) this.car.root.removeFromParent(); }
  prop(name: string, x = 0, y = 0, z = 0, turn = 0, scale = 1, parent: THREE.Object3D = this.set) { const m = this.assets.mesh(name); m.position.set(x, y, z); m.rotation.y = turn; m.scale.setScalar(scale); parent.add(m); return m; }
  /** The same, in a colour: trees, bushes and houses are modelled white. */
  tinted(name: string, x: number, y: number, z: number, turn: number, scale: number, color: number) { const m = this.prop(name, x, y, z, turn, scale), mat = (m.material as THREE.MeshLambertMaterial).clone(); mat.color.set(color); m.material = mat; return m; }
  actor(id: ActorId, x = 0, z = 0, turn = 0, clip = 'Idle', key = id as string) { let a = this.cast.get(key); if (!a) { a = new Actor(id, this.assets); this.cast.set(key, a); } a.strip(); a.setFace(''); a.root.visible = true; a.root.scale.setScalar(1); a.root.position.set(x, 0, z); a.root.rotation.set(0, turn, 0); a.play(clip, { fade: 0, restart: true }); this.set.add(a.root); this.on.add(a); return a; }
  /** Brings the real car onto the stage. */
  bring(x: number, z: number, turn: number) { this.car.root.position.set(x, 0, z); this.car.root.rotation.set(0, turn, 0); this.set.add(this.car.root); return this.car; }
  /** A flat picture that always looks at the camera. */
  sprite(draw: (c: CanvasRenderingContext2D) => void, size: number, x = 0, y = 0, z = 0) { const t = canvas(128, 128, draw, false); this.tex.push(t); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false })); s.scale.setScalar(size); s.position.set(x, y, z); this.set.add(s); return s; }
  look(at: [number, number, number], from: [number, number, number], w: number, h: number, cut = false) { this.aim.at.set(...at); this.aim.from.set(...from).normalize(); this.aim.w = w; this.aim.h = h; if (cut) this.snap = true; }
  update(dt: number) {
    this.t += dt; for (const a of this.on) a.update(dt); const c = this.cam, tan = Math.tan(c.fov * Math.PI / 360), d = Math.max(this.aim.h / 2 / tan, this.aim.w / 2 / tan / c.aspect), k = this.snap ? 1 : 1 - Math.exp(-dt * 2.6); this.snap = false; this.now.at.lerp(this.aim.at, k); this.now.from.lerp(this.aim.from, k).normalize(); this.now.d += (d - this.now.d) * k; c.position.copy(this.now.at).addScaledVector(this.now.from, this.now.d); c.lookAt(this.now.at); if (this.lift) c.setViewOffset(1000 * c.aspect, 1000, 0, 1000 * this.lift, 1000 * c.aspect, 1000); else if (c.view?.enabled) c.clearViewOffset(); c.updateMatrixWorld(); this.fx.update(dt, c);
  }
}
