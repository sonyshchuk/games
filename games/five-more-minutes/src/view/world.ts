import * as THREE from 'three';
import type { LevelDef } from '../levels';
import { stageLift } from '../sim/school';
import type { Item, World } from '../sim/types';
import type { Maze, Vec } from '../sim/maze';
import type { Assets } from './assets';
import { groundTexture } from './ground';

/** A repeated prop: only instances near the camera are drawn. */
class Instances {
  private list: THREE.Matrix4[] = []; mesh!: THREE.InstancedMesh; private shadows = 0;
  add(p: Vec, rot = 0, scale = 1) { this.list.push(new THREE.Matrix4().compose(new THREE.Vector3(p.x, 0, p.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(scale, scale, scale))); }
  build(a: Assets, name: string, scene: THREE.Object3D) {
    const p = a.part(name); this.mesh = new THREE.InstancedMesh(p.geometry, p.material, this.list.length); this.mesh.name = name;
    this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; let all = 0;
    this.mesh.onBeforeShadow = () => { all = this.mesh.count; this.mesh.count = this.shadows; }; this.mesh.onAfterShadow = () => { this.mesh.count = all; }; scene.add(this.mesh);
  }
  /** `wide` = half the picture's width per metre of distance. Walls near Solomiia come first, because only those need a shadow. */
  refresh(cx: number, cz: number, f: Vec, far: number, wide: number, hx: number, hz: number) {
    let n = 0; const rest: THREE.Matrix4[] = [];
    for (const m of this.list) {
      const e = m.elements, x = e[12] - cx, z = e[14] - cz, along = x * f.x + z * f.z, side = Math.abs(-x * f.z + z * f.x);
      if (along < -4 || along > far || side > Math.max(0, along) * wide + 5) continue;
      if (Math.abs(e[12] - hx) < 15 && Math.abs(e[14] - hz) < 15) this.mesh.setMatrixAt(n++, m); else rest.push(m);
    }
    this.shadows = n; for (const m of rest) this.mesh.setMatrixAt(n++, m);
    this.mesh.count = n; this.mesh.visible = n > 0; this.mesh.instanceMatrix.needsUpdate = true;
  }
}
const STYLE: Record<string, string> = { '#': 'a', '=': 'b', '%': 'c' };

export class WorldView {
  group = new THREE.Group(); sun: THREE.DirectionalLight; private inst = new Map<string, Instances>(); private last = { x: 1e9, z: 0, a: 0 };
  private ground: THREE.Mesh; items = new Map<number, THREE.Object3D>(); /** middles of the kid-only shortcuts */ kid: Vec[] = []; private broccoli: THREE.Object3D[] = [];
  constructor(readonly level: LevelDef, readonly maze: Maze, private assets: Assets, scene: THREE.Scene) {
    const P = level.palette; scene.background = new THREE.Color(P.sky); scene.fog = new THREE.Fog(P.fog, 20, 37);
    const hemi = new THREE.HemisphereLight(P.ambient, new THREE.Color(P.ground).lerp(new THREE.Color(0xfff2e0), 0.72), 2.5); this.sun = new THREE.DirectionalLight(P.sun, 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); const c = this.sun.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 1; c.far = 50; this.sun.shadow.normalBias = 0.03; this.sun.shadow.bias = -0.0003;
    this.group.add(hemi, this.sun, this.sun.target);
    const pad = 60, g = new THREE.PlaneGeometry(maze.width + pad, maze.depth + pad); g.rotateX(-Math.PI / 2); g.translate(maze.width / 2, 0, maze.depth / 2);
    this.ground = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: groundTexture(level, maze, pad) })); this.ground.receiveShadow = true; this.group.add(this.ground);
    const add = (n: string, p: Vec, r = 0, s = 1) => { let i = this.inst.get(n); if (!i) this.inst.set(n, i = new Instances()); i.add(p, r, s); };
    for (let r = 0; r < maze.rows; r++) for (let q = 0; q < maze.cols; q++) {
      if (!maze.solid(q, r) && !maze.isKid(q, r)) continue;
      const p = maze.pos(q, r), ch = maze.char(q, r), rot = r % 2 === 0 ? 0 : Math.PI / 2;
      if (ch === 'k') { add('gap', p, rot); this.kid.push(p); }
      else if (ch === 'X') add('feature', p, ((q * 7 + r * 3) % 4) * Math.PI / 2);
      else if (ch === 'A') add('audience', p);
      else if (STYLE[ch]) add('wall_' + STYLE[ch], p, rot + ((q * 5 + r * 3) % 2) * Math.PI);
      else if (ch === '+') {
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => maze.char(q + a, r + b)), edge = q === 0 || r === 0 || q === maze.cols - 1 || r === maze.rows - 1;
        const count = (k: string) => near.filter(x => x === k).length; add('post_' + (edge || count('#') >= Math.max(1, count('='), count('%')) || count('k') > 2 ? 'a' : count('=') >= count('%') ? (count('=') ? 'b' : 'a') : 'c'), p, ((q + r) % 4) * Math.PI / 2);
      }
    }
    if (level.school) { const [c0, r0, c1] = level.school.hall; add('stage', maze.pos(c0 + c1 + 1, r0 * 2 + 1)); }
    for (const [n, i] of this.inst) i.build(assets, `${level.id}:${n}`, this.group);
    scene.add(this.group);
  }
  itemModel(it: Item): string {
    if (it.kind === 'mission') return it.mission! + it.variant;
    if (it.kind === 'snack') return 'snack' + (it.variant % 3);
    if (it.kind === 'ice') return 'ice'; if (it.kind === 'wheels') return this.level.outdoor ? 'scooter' : 'skateboard';
    return it.kind === 'distraction' ? (it.variant % 2 ? 'neighbour' : 'phone') : it.kind;
  }
  updateItems(w: World, t: number) {
    for (const it of w.items) {
      let o = this.items.get(it.id);
      if (!o) { o = this.assets.mesh(this.itemModel(it)); this.items.set(it.id, o); this.group.add(o); if (it.mission === 'cookie') { const b = this.assets.mesh('broccoli'); b.position.set(it.pos.x, 0, it.pos.z + 0.8); this.group.add(b); this.broccoli.push(b); } }
      const gone = it.taken && it.kind !== 'distraction'; o.visible = !gone && !it.onPig && it.onKid === undefined; if (gone) continue;
      const lift = stageLift(w, it.pos); o.position.set(it.pos.x, lift, it.pos.z);
      if (it.kind === 'mission' && it.mission !== 'duck' && it.mission !== 'yarn' || it.kind === 'snack' || it.kind === 'ice' || it.kind === 'wheels') { o.position.y = lift + 0.32 + Math.sin(t * 3 + it.id) * 0.1; o.rotation.y = t * 1.6 + it.id; }
      else if (it.dir) { o.rotation.y = Math.atan2(it.dir.x, it.dir.z); if (it.mission === 'duck') o.rotation.z = it.moving ? Math.sin(t * 14) * 0.16 : 0; if (it.mission === 'yarn' && it.moving) { o.position.y = 0; o.rotation.x = t * 12; } }
      if (it.kind === 'distraction' && (it.ringing || w.mom.distraction === it)) { o.rotation.z = Math.sin(t * 40) * 0.08; o.position.y = Math.abs(Math.sin(t * 12)) * 0.12; } else if (it.kind === 'distraction') { o.rotation.z = 0; }
    }
  }
  hideItems() { for (const o of this.items.values()) o.visible = false; for (const o of this.broccoli) o.visible = false; }
  /** Fills the instance lists with what this camera can see. */
  cull(cam: THREE.PerspectiveCamera, yaw: number, far: number) {
    const f = { x: Math.sin(yaw), z: Math.cos(yaw) }, wide = Math.tan(cam.fov * Math.PI / 360) * cam.aspect * 1.04; for (const i of this.inst.values()) i.refresh(cam.position.x, cam.position.z, f, far, wide, cam.position.x + f.x * 10, cam.position.z + f.z * 10);
  }
  /** Forget the last culling, because another camera used the lists. */
  recull() { this.last.x = 1e9; }
  update(p: Vec, cam: THREE.PerspectiveCamera, yaw: number, frontLight = false) {
    const f = { x: Math.sin(yaw), z: Math.cos(yaw) }, s = 34 / 1024, sx = Math.round((p.x + f.x * 5) / s) * s, sz = Math.round((p.z + f.z * 5) / s) * s;
    this.sun.position.set(sx + 9, 22, sz + (frontLight ? -14 : 12)); this.sun.target.position.set(sx, 0, sz);
    if (Math.hypot(p.x - this.last.x, p.z - this.last.z) > 0.8 || Math.abs(yaw - this.last.a) > 0.06) { this.last = { ...p, a: yaw }; this.cull(cam, yaw, frontLight ? 20 : 36); }
  }
  /** Shared GLB parts stay loaded; everything made for this level is freed. */
  dispose(scene: THREE.Scene) {
    scene.remove(this.group); for (const i of this.inst.values()) i.mesh.dispose();
    this.ground.geometry.dispose(); const m = this.ground.material as THREE.MeshLambertMaterial; m.map?.dispose(); m.dispose(); this.sun.shadow.dispose(); this.sun.dispose();
  }
}
