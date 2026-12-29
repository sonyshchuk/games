import * as THREE from 'three';
import type { Drive, Fabric } from '../drives';
import type { Road } from '../sim/road';
import { brandFront, brandSign } from './sign';
import type { Assets } from './assets';
import { canvas, LOOKS, quiltTexture, rainbowArc, roadTexture, seeded, skyTexture, smooth } from './gfx';

const LEN = 32, ROWS = 17, BACK = 40, AHEAD = 175, RW = 3.35;
const XS = [-95, -70, -52, -40, -31, -24, -18, -13, -9, -6, -3.6, 0, 3.6, 6, 9, 13, 18, 24, 31, 40, 52, 70, 95];
interface Chunk { i: number; ground: THREE.Mesh; road: THREE.Mesh }
/** One sort of plant or house: near ones cast shadows, far ones do not, and what the camera cannot see is left out. */
interface Kind { near: THREE.InstancedMesh; far: THREE.InstancedMesh; max: number; reach: number; at: Float32Array; color: Float32Array; n: number }
export interface Landmark { s: number; side: 1 | -1; name: string; half: number }
const START: Record<number, string> = { 1: 'f_home', 2: 'f_cottage', 3: 'f_home', 4: 'f_flats', 5: 'f_home', 6: 'f_lviv' }, END: Record<number, string> = { 1: 'f_cottage', 2: 'f_home', 3: 'f_flats', 4: 'f_home', 5: 'f_lviv', 6: 'f_home' };
const STOPS: Record<string, string> = { fuel: 'f_fuel', burger: 'f_burger', shop: 'f_shop', picnic: 'f_picnic', tower: 'f_fuel', tunnel: 'f_tunnel', bakery: 'f_bakery', train: 'f_crossing', night: 'f_fuel', wash: 'f_wash', fair: 'f_fair', photo: 'f_photo', band: 'f_band' };

/** The landscape of one drive: fabric hills, road, trees and the places along it. Built ahead of the car, reused behind it. */
export class World {
  group = new THREE.Group(); private chunks: Chunk[] = []; private kinds = new Map<string, Kind>(); private first = NaN; private mats: THREE.Material[] = []; private tex: THREE.Texture[] = []; private sky: THREE.Texture; landmarks: Landmark[] = []; private marks: THREE.Object3D[] = [];
  private arc: THREE.Mesh | null = null; private stars: THREE.InstancedMesh | null = null; private disc: THREE.Mesh; private clouds: THREE.InstancedMesh; private motes: THREE.InstancedMesh; private moteAt: THREE.Vector3[] = []; private t = 0; fabric: Fabric; crossing: THREE.Object3D | null = null; /** blocks the tunnel until the snow game is won */ snow: { s: number; o: THREE.InstancedMesh } | null = null;
  constructor(readonly d: Drive, readonly road: Road, assets: Assets) {
    this.fabric = d.fabric; const L = LOOKS[d.fabric], gt = quiltTexture(d.fabric), rt = roadTexture(d.fabric); this.sky = skyTexture(L.sky); this.tex.push(gt, rt, this.sky);
    const gm = new THREE.MeshLambertMaterial({ map: gt }), rm = new THREE.MeshLambertMaterial({ map: rt }); this.mats.push(gm, rm);
    const n = Math.ceil((BACK + AHEAD) / LEN) + 1; for (let i = 0; i < n; i++) { const ground = this.grid(XS.length, gm), road = this.grid(2, rm); ground.receiveShadow = road.receiveShadow = true; this.chunks.push({ i: NaN, ground, road }); this.group.add(ground, road); }
    const mark = (s: number, name: string, side: 1 | -1, half = 17) => { this.landmarks.push({ s, side, name, half }); }; mark(-2, START[d.id], -1, 14); for (const st of d.stops) mark(st.s, STOPS[st.id], 1); mark(d.length + 4, END[d.id], 1, 20); if (d.id === 5) mark(d.length - 25, 'f_playground', 1, 14); if (d.id === 6) mark(27, 'f_playground', -1, 14); // Kate lives next to the biggest playground in town
    for (const m of this.landmarks) { const o = assets.mesh(m.name), across = m.name === 'f_tunnel' || m.name === 'f_crossing'; this.put(o, m.s + (across ? 9 : 0), across ? 0 : m.side * 10, across ? 0 : m.side * Math.PI / 2 ); if (across) o.rotation.y += Math.PI; this.marks.push(o); this.group.add(o); if (m.name === 'f_burger') { o.add(brandFront(assets)); const sign = brandSign(assets); this.put(sign, m.s - 7, 5.6, Math.PI); this.group.add(sign); this.marks.push(sign); } if (m.name === 'f_crossing') this.crossing = o; if (m.name === 'f_tunnel') { const b = new THREE.InstancedMesh(assets.geo('snow_block'), assets.smooth, 17), q = new THREE.Object3D(); let n = 0; for (let r = 0; r < 4; r++) for (let c = 0; c < (r < 3 ? 5 : 2); c++) { q.position.set((c - (r < 3 ? 2 : 0.5)) * 1.68 + (r % 2 ? 0.1 : 0), r * 1.36, 4.2 + (c % 2) * 0.15); q.scale.setScalar(1.25); q.rotation.y = (c % 3 - 1) * 0.06; q.updateMatrix(); b.setMatrixAt(n++, q.matrix); } b.frustumCulled = false; b.castShadow = b.receiveShadow = true; o.add(b); this.snow = { s: m.s, o: b }; } }
    if (d.id > 4) { const o = assets.mesh('f_skyline'), s = d.id === 5 ? d.length + 26 : 8; this.put(o, s, d.id === 5 ? 27 : -27, (d.id === 5 ? 1 : -1) * Math.PI / 2); this.marks.push(o); this.group.add(o); }
    for (const st of d.stops) { const b = assets.mesh('f_sign'), p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshLambertMaterial({ map: signPicture(st.id) })); p.position.set(0, 2.25, 0.08); b.add(p); this.put(b, st.s - 62, 4.7, Math.PI); this.group.add(b); this.marks.push(b); this.mats.push(p.material); this.tex.push((p.material as THREE.MeshLambertMaterial).map!); }
    const kind = (name: string, max: number, shadow = false, reach = 200) => { const make = (casts: boolean) => { const m = new THREE.InstancedMesh(assets.geo(name), assets.mat(name), max); m.frustumCulled = false; m.castShadow = casts; m.count = 0; m.setColorAt(0, new THREE.Color(1, 1, 1)); this.group.add(m); return m; }, far = make(false); this.kinds.set(name, { far, near: shadow ? make(true) : far, max, reach, at: new Float32Array(max * 16), color: new Float32Array(max * 3), n: 0 }); };
    kind('f_pom', 110, true); kind('f_trunk', 110); kind('f_fir', 70, true, 130); kind('f_bush', 80, false, 85); kind('f_flower', 130, false, 60); kind('f_fence', 60, false, 60); kind('f_house', 18, true); kind('f_house2', 14, true);
    this.clouds = new THREE.InstancedMesh(assets.geo('f_cloud'), new THREE.MeshLambertMaterial({ color: L.cloud, emissive: L.cloud, emissiveIntensity: 0.35, fog: false }), 14); this.clouds.frustumCulled = false; this.group.add(this.clouds); this.mats.push(this.clouds.material as THREE.Material);
    const night = d.fabric === 'night', dt = canvas(256, 256, c => { c.fillStyle = night ? '#fff0bd' : d.fabric === 'sunset' ? '#ff9a5c' : '#ffe27a'; c.beginPath(); c.arc(128, 128, 122, 0, 7); c.fill(); if (night) { c.fillStyle = 'rgba(214,180,110,.35)'; for (const [x, y, r] of [[90, 90, 24], [160, 150, 32], [100, 170, 16], [170, 80, 13]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } } c.strokeStyle = 'rgba(150,90,40,.7)'; c.lineWidth = 5; c.setLineDash([14, 10]); c.beginPath(); c.arc(128, 128, 108, 0, 7); c.stroke(); }, false); this.tex.push(dt);
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(night ? 11 : 9, 40), new THREE.MeshBasicMaterial({ map: dt, transparent: true, alphaTest: 0.5, fog: false })); this.group.add(this.disc); this.mats.push(this.disc.material as THREE.Material);
    if (d.fabric === 'rainbow') { this.arc = rainbowArc(62); this.arc.renderOrder = -1; this.group.add(this.arc); this.mats.push(this.arc.material as THREE.Material); }
    if (night) { const m = new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false }); this.mats.push(m); this.stars = new THREE.InstancedMesh(buttonStar(), m, 60); this.stars.frustumCulled = false; const r = seeded(8), o = new THREE.Object3D(); for (let i = 0; i < 60; i++) { const a = r(-1.1, 1.1), e = r(0.14, 0.62); o.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(165); o.lookAt(0, 0, 0); o.scale.setScalar(r(1.2, 2.6)); o.updateMatrix(); this.stars.setMatrixAt(i, o.matrix); } this.group.add(this.stars); }
    const winter = d.fabric === 'winter', mm = new THREE.MeshBasicMaterial({ color: winter ? 0xffffff : night ? 0xffef8a : d.fabric === 'sunset' ? 0xfff1d6 : d.fabric === 'spring' ? 0xffc4d8 : 0xfffbe2 }); this.mats.push(mm); this.motes = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(winter || d.fabric === 'spring' ? 0.06 : night ? 0.05 : 0.035, 1), mm, winter ? 170 : d.fabric === 'spring' ? 90 : 40); this.motes.frustumCulled = false; for (let i = 0; i < this.motes.count; i++) this.moteAt.push(new THREE.Vector3(Math.random() * 26 - 13, Math.random() * 9, Math.random() * 30)); this.group.add(this.motes);
  }
  private grid(cols: number, m: THREE.Material) {
    const g = new THREE.BufferGeometry(), n = cols * ROWS, ix: number[] = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let j = 0; j < ROWS - 1; j++) for (let i = 0; i < cols - 1; i++) { const a = j * cols + i, b = a + cols; ix.push(a, a + 1, b, a + 1, b + 1, b); } g.setIndex(ix); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; // x grows to the right, which is -x in the world: this order faces up
  }
  /** Soft hills away from the road, flat ground where the houses stand. */
  height(s: number, x: number) {
    const a = Math.abs(x), k = smooth(a, 6, 26); if (!k) return -0.04; let flat = 1; for (const m of this.landmarks) if (Math.sign(x) === m.side && a < 40) flat = Math.min(flat, Math.max(smooth(Math.abs(s - m.s), m.half, m.half + 16), smooth(a, 24, 40)));
    const q = this.d.seed; return -0.04 + k * flat * (1.7 + 1.3 * Math.sin(s / 23 + x * 0.05 + q) + 1.1 * Math.sin(x / 13 + s / 41 + q * 2)) + smooth(a, 30, 85) * (5 + 2.5 * Math.sin(s / 37 + q));
  }
  put(o: THREE.Object3D, s: number, x: number, turn = 0, y = 0) { const p = this.road.at(s, x); o.position.set(p.x, y || (Math.abs(x) > 6 ? this.height(s, x) + 0.04 : 0), p.z); o.rotation.set(0, p.yaw + turn, 0); return o; }
  private fill(c: Chunk, i: number) {
    c.i = i; for (const [mesh, xs, y] of [[c.ground, XS, 1], [c.road, [-RW, RW], 0]] as const) {
      const g = mesh.geometry, p = g.getAttribute('position') as THREE.BufferAttribute, n = g.getAttribute('normal') as THREE.BufferAttribute, u = g.getAttribute('uv') as THREE.BufferAttribute; let v = 0;
      for (let j = 0; j < ROWS; j++) for (const x of xs) {
        const s = (i + j / (ROWS - 1)) * LEN, q = this.road.at(s, x), h = y ? (Math.abs(x) < 3 ? -0.3 : this.height(s, x)) : 0; p.setXYZ(v, q.x, h, q.z); y ? u.setXY(v, x / 64 + 0.5, s / 64) : u.setXY(v, x < 0 ? 0 : 1, s / 8);
        if (y) { const ds = (this.height(s + 1, x) - this.height(s - 1, x)) / 2, dx = (this.height(s, x + 1) - this.height(s, x - 1)) / 2, sy = Math.sin(q.yaw), cy = Math.cos(q.yaw), l = Math.hypot(ds, dx, 1); n.setXYZ(v, (-ds * sy + dx * cy) / l, 1 / l, (-ds * cy - dx * sy) / l); } else n.setXYZ(v, 0, 1, 0); v++;
      }
      p.needsUpdate = n.needsUpdate = u.needsUpdate = true;
    }
  }
  private free(s: number, x: number) { return !this.landmarks.some(m => Math.abs(s - m.s) < m.half && Math.sign(x) === m.side && Math.abs(x) < 30) && !(this.landmarks.some(m => (m.name === 'f_crossing' || m.name === 'f_tunnel') && Math.abs(s - m.s - 9) < 9)); }
  private tint = new THREE.Color(); private o = new THREE.Object3D();
  private add(name: string, s: number, x: number, scale: number, color: number, turn: number, tall = 1) {
    const k = this.kinds.get(name)!; if (k.n >= k.max) return; this.put(this.o, s, x, turn); this.o.scale.set(scale, scale * tall, scale); this.o.updateMatrix(); this.o.matrix.toArray(k.at, k.n * 16); this.tint.set(color).toArray(k.color, k.n * 3); k.n++;
  }
  private plant(i: number) {
    const L = LOOKS[this.fabric], r = seeded(i * 31 + this.d.id * 977 + 400), of = (a: number[]) => a[Math.floor(r(0, a.length))], s0 = i * LEN; if (s0 > this.d.length + 200) return;
    for (const side of [-1, 1]) {
      for (let q = 0; q < 7; q++) { const s = s0 + r(0, LEN), x = side * (q < 3 ? r(7, 14) : r(14, 46)); if (!this.free(s, x)) continue; const z = r(0.75, 1.35); if (r() < 0.62) { const c = of(L.trees), t = r(0, 6), tall = r(0.9, 1.2); this.add('f_trunk', s, x, z, 0xffffff, t, tall); this.add('f_pom', s, x, z, c, t, tall); } else this.add('f_fir', s, x, z * 1.1, of(L.firs), r(0, 6), r(0.9, 1.25)); }
      for (let q = 0; q < 5; q++) { const s = s0 + r(0, LEN), x = side * r(5.2, 20); if (this.free(s, x)) this.add('f_bush', s, x, r(0.6, 1.2), of(L.bush), r(0, 6)); }
      for (let q = 0; q < 9; q++) { const s = s0 + r(0, LEN), x = side * r(4.2, 12); if (this.free(s, x)) this.add('f_flower', s, x, r(0.8, 1.5), of(L.flowers), side * Math.PI / 2 + Math.PI / 2 + r(-0.6, 0.6) + Math.PI / 2); }
      if (r() < 0.3 && !this.d.things.some(t => t.s > s0 - 8 && t.s < s0 + LEN + 8 && !('x' in t))) for (let q = 0; q < 8; q++) if (this.free(s0 + q * 2.1, side * 4.6)) this.add('f_fence', s0 + q * 2.1, side * 4.6, 1, 0xffffff, Math.PI / 2);
      if (r() < 0.55) { const s = s0 + r(4, LEN - 4), x = side * r(19, 34); if (this.free(s, x)) this.add(r() < 0.5 ? 'f_house' : 'f_house2', s, x, r(0.9, 1.15), of([0xffffff, 0xffe9d0, 0xd8ecf8, 0xffd9dc, 0xe6f3cf]), side * Math.PI / 2); }
    }
  }
  private seen = new THREE.Vector3(1e9, 0, 0);
  /** Hands the plants in view to the graphics card. The bend of the road is known, so a cone ahead of the camera is enough. */
  private show(yaw: number, cam: THREE.Vector3) {
    const fx = Math.sin(yaw), fz = Math.cos(yaw); this.seen.set(cam.x, yaw, cam.z);
    for (const k of this.kinds.values()) {
      k.near.count = k.far.count = 0;
      for (let i = 0; i < k.n; i++) {
        const dx = k.at[i * 16 + 12] - cam.x, dz = k.at[i * 16 + 14] - cam.z, ahead = dx * fx + dz * fz, off = Math.abs(dx * fz - dz * fx); if (ahead < -4 || off > ahead * 1.15 + 14 || ahead > k.reach) continue;
        const m = ahead < 38 && off < 24 ? k.near : k.far, n = m.count++; m.instanceMatrix.array.set(k.at.subarray(i * 16, i * 16 + 16), n * 16); m.instanceColor!.array.set(k.color.subarray(i * 3, i * 3 + 3), n * 3);
      }
      for (const m of [k.near, k.far]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor!.needsUpdate = true; }
    }
  }
  /** Keeps the world around the car. */
  update(dt: number, s: number, cam: THREE.Vector3, look = this.road.at(s).yaw) {
    this.t += dt; const a = Math.max(-2, Math.floor((s - BACK) / LEN)); if (a !== this.first) {
      this.first = a; const want = this.chunks.map((_, k) => a + k), left = this.chunks.filter(c => !want.includes(c.i)); for (const i of want) if (!this.chunks.some(c => c.i === i)) this.fill(left.pop()!, i);
      for (const k of this.kinds.values()) k.n = 0; for (const i of want) this.plant(i); this.seen.x = 1e9;
    }
    if (Math.hypot(cam.x - this.seen.x, cam.z - this.seen.z) > 3 || Math.abs(look - this.seen.y) > 0.05) this.show(look, cam);
    for (const o of this.marks) o.visible = Math.hypot(o.position.x - cam.x, o.position.z - cam.z) < 190;
    if (this.snow && s > this.snow.s + 2) this.snow.o.visible = false;
    const p = this.road.at(s), o = this.o, night = this.fabric === 'night', winter = this.fabric === 'winter'; o.scale.setScalar(1);
    for (let i = 0; i < 14; i++) { const w = ((i * 0.449 + this.t * 0.004) % 2.6) - 1.3; o.position.set(cam.x + Math.sin(look + w) * 135, 24 + (i * 7) % 17, cam.z + Math.cos(look + w) * 135); o.rotation.set(0, look + w, 0); o.scale.setScalar(2.2 + (i % 3) * 0.7); o.updateMatrix(); this.clouds.setMatrixAt(i, o.matrix); } this.clouds.instanceMatrix.needsUpdate = true;
    const side = 0.52; this.disc.position.set(cam.x + Math.sin(p.yaw - side) * 170, this.fabric === 'sunset' ? 22 : 42, cam.z + Math.cos(p.yaw - side) * 170); this.disc.lookAt(cam); if (this.arc) { this.arc.position.set(cam.x + Math.sin(p.yaw + 0.12) * 168, 6, cam.z + Math.cos(p.yaw + 0.12) * 168); this.arc.rotation.set(0, p.yaw + 0.12 + Math.PI, 0); } if (this.stars) { this.stars.position.copy(cam).setY(8); this.stars.rotation.y = p.yaw; }
    this.moteAt.forEach((m, i) => { m.y -= dt * (winter ? 1.3 : night ? Math.sin(this.t + i) * 0.3 : 0.25); m.x += dt * Math.sin(this.t * 0.7 + i) * 0.6; if (m.y < 0) m.y = 9; const q = this.road.at(s + ((m.z - s) % 30 + 30) % 30 - 4, m.x); o.position.set(q.x, m.y * (night ? 0.4 : 1) + 0.2, q.z); o.scale.setScalar(night ? 0.7 + 0.6 * Math.sin(this.t * 3 + i * 2) : 1); o.rotation.set(0, 0, 0); o.updateMatrix(); this.motes.setMatrixAt(i, o.matrix); }); this.motes.instanceMatrix.needsUpdate = true;
  }
  apply(scene: THREE.Scene) { const L = LOOKS[this.fabric]; scene.background = this.sky; scene.fog = new THREE.Fog(L.fog, L.near, L.far); scene.add(this.group); }
  dispose() { this.group.removeFromParent(); for (const c of this.chunks) { c.ground.geometry.dispose(); c.road.geometry.dispose(); } for (const k of this.kinds.values()) { k.near.dispose(); k.far.dispose(); } this.clouds.dispose(); this.motes.dispose(); this.stars?.dispose(); this.snow?.o.dispose(); this.disc.geometry.dispose(); this.arc?.geometry.dispose(); for (const m of this.mats) m.dispose(); for (const t of this.tex) t.dispose(); }
}
/** Round picture signs, so that nobody has to read what comes next. */
export function signPicture(id: string) {
  return canvas(256, 256, c => {
    const box = (x: number, y: number, w: number, h: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }, dot = (x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, poly = (f: string, ...p: [number, number][]) => { c.fillStyle = f; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.fill(); };
    c.fillStyle = '#fff8e6'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#e2503f'; c.lineWidth = 9; c.setLineDash([20, 13]); c.strokeRect(14, 14, 228, 228); c.setLineDash([]);
    if (id === 'fuel' || id === 'tower' || id === 'night') { box(74, 60, 82, 140, 12, id === 'night' ? '#5567b8' : '#e2503f'); box(88, 76, 54, 40, 6, '#d9f1f5'); box(60, 194, 110, 16, 6, '#4a4458'); c.strokeStyle = '#4a4458'; c.lineWidth = 11; c.beginPath(); c.moveTo(156, 130); c.quadraticCurveTo(190, 130, 188, 165); c.quadraticCurveTo(200, 185, 204, 150); c.lineTo(200, 96); c.lineTo(178, 76); c.stroke(); if (id === 'night') { dot(200, 62, 22, '#ffd23f'); dot(210, 55, 19, '#fff8e6'); } }
    if (id === 'burger') { box(60, 74, 136, 54, 27, '#e09a4a'); box(54, 124, 148, 16, 8, '#6fb544'); box(58, 138, 140, 22, 8, '#7a4526'); box(60, 160, 136, 30, 14, '#e09a4a'); for (const x of [90, 128, 164]) dot(x, 92, 5, '#fff3d6'); }
    if (id === 'shop') { poly('#4fb3e8', [70, 90], [206, 90], [188, 158], [88, 158]); c.strokeStyle = '#4a4458'; c.lineWidth = 10; c.beginPath(); c.moveTo(42, 66); c.lineTo(66, 66); c.lineTo(92, 178); c.lineTo(192, 178); c.stroke(); dot(104, 200, 13, '#4a4458'); dot(180, 200, 13, '#4a4458'); }
    if (id === 'picnic') { box(50, 104, 156, 20, 6, '#c98a4a'); poly('#a56a34', [84, 124], [102, 124], [74, 196], [56, 196]); poly('#a56a34', [154, 124], [172, 124], [200, 196], [182, 196]); box(36, 150, 184, 14, 6, '#c98a4a'); dot(128, 82, 24, '#e2503f'); box(122, 50, 12, 16, 4, '#5a9a45'); }
    if (id === 'tunnel') { poly('#9fbcd8', [40, 200], [128, 50], [216, 200]); dot(128, 170, 40, '#4a4458'); box(88, 170, 80, 32, 0, '#4a4458'); poly('#ffffff', [128, 50], [100, 98], [120, 88], [130, 104], [142, 88], [156, 98]); dot(112, 182, 18, '#fff'); dot(144, 186, 15, '#fff'); }
    if (id === 'bakery') { box(66, 130, 124, 60, 10, '#fff'); box(66, 118, 124, 28, 12, '#f59ab5'); box(90, 84, 76, 42, 10, '#ffe3ef'); dot(128, 74, 13, '#d6343f'); c.strokeStyle = '#e6b36a'; c.lineWidth = 5; c.strokeRect(66, 130, 124, 60); }
    if (id === 'train') { box(70, 70, 116, 84, 14, '#e2503f'); box(84, 84, 36, 34, 5, '#d9f1f5'); box(136, 84, 36, 34, 5, '#d9f1f5'); box(60, 150, 136, 24, 8, '#4a4458'); dot(92, 184, 15, '#4a4458'); dot(164, 184, 15, '#4a4458'); box(116, 46, 24, 28, 5, '#4a4458'); }
    if (id === 'wash') { box(52, 118, 152, 46, 16, '#4fb3e8'); box(84, 84, 84, 46, 18, '#4fb3e8'); box(94, 94, 64, 28, 8, '#eaf8ff'); dot(88, 166, 17, '#4a4458'); dot(168, 166, 17, '#4a4458'); for (const [x, y, r] of [[66, 70, 17], [128, 52, 22], [188, 78, 15], [206, 116, 11], [46, 108, 10]]) { dot(x, y, r, '#a9def2'); dot(x - r * 0.3, y - r * 0.3, r * 0.3, '#fff'); } }
    if (id === 'fair') for (const [x, y, f] of [[84, 92, '#e2503f'], [172, 92, '#4fb3e8'], [128, 74, '#ffc93c']] as const) { c.strokeStyle = '#4a4458'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(128, 212); c.stroke(); c.fillStyle = f; c.beginPath(); c.ellipse(x, y, 34, 42, 0, 0, 7); c.fill(); poly(f, [x, y + 36], [x - 9, y + 52], [x + 9, y + 52]); dot(x - 11, y - 14, 7, '#ffffffaa'); }
    if (id === 'photo') { box(48, 84, 160, 108, 20, '#4a4458'); box(98, 62, 60, 30, 10, '#4a4458'); dot(128, 138, 42, '#c9cdd8'); dot(128, 138, 32, '#4fb3e8'); dot(116, 126, 9, '#fff'); box(168, 98, 26, 16, 5, '#ffd23f'); dot(66, 80, 9, '#e2503f'); }
    if (id === 'band') { box(56, 128, 92, 62, 10, '#e2503f'); box(52, 120, 100, 14, 7, '#ffd23f'); box(52, 184, 100, 14, 7, '#ffd23f'); c.strokeStyle = '#c98a4a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 66); c.lineTo(96, 116); c.moveTo(138, 62); c.lineTo(108, 116); c.stroke(); c.strokeStyle = '#7a4fd0'; c.lineWidth = 11; c.beginPath(); c.moveTo(182, 154); c.lineTo(182, 78); c.lineTo(212, 90); c.stroke(); dot(170, 158, 17, '#7a4fd0'); }
  }, false);
}
/** A far button star: a flat disc with four holes, cheap to draw. */
function buttonStar() { const s = new THREE.Shape().absarc(0, 0, 0.42, 0, Math.PI * 2, false); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.holes.push(new THREE.Path().absarc(x * 0.12, y * 0.12, 0.07, 0, Math.PI * 2, true)); return new THREE.ShapeGeometry(s, 5); }
