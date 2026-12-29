import * as THREE from 'three';
import type { ItemId } from '../garage';
import { GARAGE } from '../garage';
import type { DriveSim } from '../sim/drive';
import { Queasy, SICK } from '../sim/sick';
import { Actor, type Reach } from './actor';
import type { Assets } from './assets';
import { Treats } from './treats';
import { canvas, damp, lerp, quiltTexture } from './gfx';
import { BALLOONS } from './things';

/** Layer of the family and the cabin: the only thing the family mirror sees. */
export const CABIN = 1;
export type Guest = 'goose' | 'liza' | 'coco';
const WHEELS = [[0.85, 1.22], [-0.85, 1.22], [0.85, -1.2], [-0.85, -1.2]], R = 0.33;
/** Where everybody sits: hips on the seat, facing forward (+z). The driver sits on the left, which is +x. */
export const SEATS = { dad: [0.40, 0.30, 0.10], mom: [-0.40, 0.30, 0.10], solomiia: [0, 0.57, -0.62], capybara: [0.14, 1.00, 0.24], johnson: [-0.14, 1.00, 0.24], goose: [0.50, 0.58, -0.70], liza: [-0.40, 0.76, 0.34], coco: [0.33, 1.20, -0.62] } as const;
/** Where a car-sick pig hangs out: left and right, sill height, the rear side windows, so the camera behind the car sees it. */
const WINDOW = [0.84, 1.08, -0.30];
export class Car {
  root = new THREE.Group(); body = new THREE.Group(); private wheels: THREE.Object3D[] = []; private paint: THREE.MeshPhongMaterial; private wheel: THREE.Object3D; family: Record<'dad' | 'mom' | 'solomiia' | 'capybara' | 'johnson', Actor>; guests: Partial<Record<Guest, Actor>> = {};
  private lean = 0; private leanV = 0; private y = 0; private yv = 0; private pitch = 0; private pitchV = 0; private squash = 0; private spin = 0; private extras = new THREE.Group(); roof = new THREE.Group(); private jars: THREE.Object3D[] = []; private pumpkin: THREE.Object3D; private bags: THREE.Object3D; private quilt: THREE.Texture | null = null; cake: Cake; private wobble = 0; private t = 0; private lamps: THREE.Mesh; private beam: THREE.Mesh; private aerial = new THREE.Group(); private prop: THREE.Object3D | null = null; momInside = true;
  constructor(private assets: Assets) {
    const cabin = (o: THREE.Object3D) => { o.traverse(x => x.layers.enable(CABIN)); return o; }; this.root.add(this.body);
    this.paint = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x556066 }); const shell = assets.mesh('car_body', this.paint); shell.layers.enable(CABIN); const seats = cabin(assets.mesh('car_inside')); seats.castShadow = false; this.body.add(shell, seats, assets.mesh('car_trim')); // the roof already shades the seats
    const glass = assets.mesh('car_glass', new THREE.MeshPhongMaterial({ color: 0xbfe2f0, transparent: true, opacity: 0.2, shininess: 140, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false })); glass.castShadow = glass.receiveShadow = false; this.body.add(glass);
    this.lamps = assets.mesh('car_lamps', new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.0 })); this.body.add(this.lamps);
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.15), new THREE.MeshLambertMaterial({ map: canvas(512, 136, c => { c.fillStyle = '#fffdf6'; c.fillRect(0, 0, 512, 136); c.strokeStyle = '#2d3f8f'; c.lineWidth = 10; c.strokeRect(6, 6, 500, 124); c.fillStyle = '#23262f'; c.font = '700 66px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GO 2 GRANDMA', 256, 72, 470); }, false) })); plate.position.set(0, 0.60, -1.995); plate.rotation.y = Math.PI; this.body.add(plate);
    this.wheel = assets.mesh('car_steering'); this.wheel.position.set(0.40, 0.98, 0.60); this.wheel.rotation.x = -0.42; this.body.add(cabin(this.wheel));
    for (const [x, z] of WHEELS) { const w = assets.mesh('car_wheel'); w.position.set(x, R, z); if (x < 0) w.rotation.y = Math.PI; const pivot = new THREE.Group(); pivot.position.copy(w.position); w.position.set(0, 0, 0); pivot.add(w); this.root.add(pivot); this.wheels.push(pivot); }
    const who = (id: keyof typeof this.family) => { const a = new Actor(id, assets); this.body.add(a.root); this.seat(a, id); return a; }; this.family = { dad: who('dad'), mom: who('mom'), solomiia: who('solomiia'), capybara: who('capybara'), johnson: who('johnson') }; for (const a of Object.values(this.family)) { a.shadow(false); a.glow(0.3); } for (const p of this.pigs) this.tint(this.family[p.id], 0); this.treats = new Treats(assets, this.body, this.family, CABIN); this.sit(); // ready now, so the first bump does not stutter
    this.bags = assets.mesh('roof_bags'); this.bags.position.y = 1.78; this.body.add(this.bags, this.roof, this.extras); this.roof.position.set(0, 1.80, -0.35); for (let i = 0; i < 5; i++) { const j = assets.mesh('jar'); this.jars.push(j); this.roof.add(j); } this.pumpkin = assets.mesh('pumpkin'); this.roof.add(this.pumpkin); this.roof.visible = false;
    this.cake = new Cake(assets); this.cake.root.visible = false; this.body.add(this.cake.root); this.cake.root.traverse(o => o.layers.enable(CABIN));
    this.beam = new THREE.Mesh(cone(5.6, 17), new THREE.MeshBasicMaterial({ map: canvas(128, 256, c => { for (const x of [44, 84]) { c.save(); c.translate(x, 256); c.scale(1, 5.6); const g = c.createRadialGradient(0, 0, 2, 0, 0, 44); g.addColorStop(0, 'rgba(255,236,170,.75)'); g.addColorStop(0.55, 'rgba(255,236,170,.4)'); g.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = g; c.fillRect(-64, -46, 192, 46); c.restore(); } }, false), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55, fog: false })); this.beam.visible = false; this.root.add(this.beam);
  }
  /** From behind the car the seats hide these bodies; only the mirror needs them. */
  hideFront(on: boolean, momOut: boolean) { for (const [id, a] of Object.entries(this.family)) if (id !== 'solomiia' && !(id === 'mom' && momOut) && !this.pigs.some(p => p.id === id && p.q.out > 0 && !p.q.bag)) a.root.traverse(o => { if (on) o.layers.disable(0); else o.layers.enable(0); }); }
  seat(a: Actor, id: keyof typeof SEATS) { const p = SEATS[id]; this.body.add(a.root); a.root.position.set(p[0], p[1], p[2]); a.root.rotation.set(0, 0, 0, 'XYZ'); a.root.scale.setScalar(1); a.root.traverse(o => o.layers.enable(CABIN)); }
  /** Everybody back to their usual pose. */
  sit() { this.well(); this.treats.clear(); const f = this.family; f.dad.play('Drive'); f.mom.play('Sit'); f.solomiia.play('Sit'); f.capybara.play('Sit'); f.johnson.play('Sit'); this.hands(); }
  hands(on = true) { const at = (x: number): Reach => ({ tool: 'rim', at: [0, 0, 0], thing: this.wheel, grip: { point: [x, 0.02, 0.0], bar: [0, 1, 0], fingers: [0, 0.1, 1] } }); this.family.dad.reach = on && this.assets.has('car_steering') ? { L: at(0.185), R: at(-0.185) } : {}; }
  guest(g: Guest, on: boolean) { let a = this.guests[g]; if (on && !a) { a = new Actor(g, this.assets); this.guests[g] = a; this.seat(a, g); a.shadow(false); a.play(g === 'liza' ? 'Sleep' : 'Idle'); } if (a) a.root.visible = on; return a; }
  // ---- drive 5: Mom's balloons, tied to the roof. One call for all balloons, one for all strings.
  private bunch: THREE.InstancedMesh | null = null; private ties: THREE.LineSegments | null = null; private tied = 0; private pull = 0;
  /** So many balloons on the roof. */
  fly(n: number) {
    if (n && !this.bunch) { this.bunch = new THREE.InstancedMesh(this.assets.geo('balloon'), this.assets.smooth, 10); this.bunch.frustumCulled = false; this.bunch.castShadow = true; for (let i = 0; i < 10; i++) this.bunch.setColorAt(i, new THREE.Color(BALLOONS[i % 7])); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(60), 3)); this.ties = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xffffff })); this.ties.frustumCulled = false; this.body.add(this.bunch, this.ties); }
    this.tied = n; if (this.bunch && this.ties) { this.bunch.count = n; this.bunch.visible = this.ties.visible = n > 0; this.ties.geometry.setDrawRange(0, n * 2); }
  }
  /** They fan out to both sides and trail behind, so that the road stays in view. */
  private sway(dt: number, v: number) {
    if (!this.tied || !this.bunch || !this.ties) return; this.pull = lerp(this.pull, Math.min(1, v / 12), damp(dt, 3)); const o = new THREE.Object3D(), at = this.ties.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < this.tied; i++) { const side = i % 2 ? 1 : -1, r = Math.floor(i / 2), a = this.t * (1.6 + r * 0.2) + i * 1.9, x = side * (0.34 + r * 0.17) + this.lean * 6 + Math.sin(a) * 0.05, y = 2.28 + (r % 3) * 0.17 + (1 - this.pull) * 0.35 + Math.cos(a) * 0.04, z = -0.25 - (r % 2) * 0.35 - this.pull * (0.45 + r * 0.05); o.position.set(x, y, z); o.rotation.set(-0.5 * this.pull + Math.sin(a) * 0.08, i, -side * 0.25); o.scale.setScalar(0.58); o.updateMatrix(); this.bunch.setMatrixAt(i, o.matrix); at.setXYZ(i * 2, side * 0.42, 1.78, -0.3); at.setXYZ(i * 2 + 1, x, y, z); } this.bunch.instanceMatrix.needsUpdate = true; at.needsUpdate = true;
  }
  // ---- Mom's bubble gum: a small one at her mouth, then a giant one around the car
  private gum: THREE.Mesh | null = null; private chew: THREE.Mesh | null = null; private gumT = 0;
  private blow(dt: number, left: number) {
    if (left <= 0) { this.gumT = 0; if (this.gum) this.gum.visible = this.chew!.visible = false; return 0; }
    if (!this.gum) {
      const ball = new THREE.SphereGeometry(1, 40, 24), mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 vN; varying vec3 vP; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); vP = p.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec3 vN; varying vec3 vP; void main() { vec3 n = normalize(vN), v = normalize(-vP); float rim = pow(1.0 - abs(dot(n, v)), 1.8), shine = smoothstep(0.982, 0.993, dot(n, normalize(vec3(-0.45, 0.62, 0.64)))); gl_FragColor = vec4(mix(vec3(1.0, 0.30, 0.58), vec3(1.0), shine), 0.20 + 0.62 * rim + 0.55 * shine);\n#include <colorspace_fragment>\n}' });
      this.gum = new THREE.Mesh(ball, mat); this.gum.renderOrder = 5; this.body.add(this.gum); this.chew = new THREE.Mesh(ball, new THREE.MeshPhongMaterial({ color: 0xff7ab4, shininess: 120 })); this.chew.layers.enable(CABIN); const m = this.family.mom, head = m.bones.get('head')!; m.root.updateMatrixWorld(true); const h = m.root.worldToLocal(head.getWorldPosition(new THREE.Vector3())); this.chew.position.set(h.x, h.y + 0.045, h.z + 0.2); m.root.add(this.chew);
    }
    this.gumT += dt; const small = Math.min(1, this.gumT / 0.55), t = Math.max(0, this.gumT - 0.45) / 0.55, k = t >= 1 ? 1 : Math.max(0, 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2)), wob = Math.sin(this.t * 7) * 0.025;
    this.chew!.visible = true; this.chew!.scale.setScalar(0.02 + small * 0.075 + Math.sin(this.t * 9) * 0.004); this.gum.visible = k > 0.02; this.gum.position.y = 1.12; this.gum.scale.set(1.72 * k * (1 + wob), 1.56 * k * (1 - wob), 2.72 * k * (1 + wob)); return Math.min(1, k) * (0.42 + Math.abs(Math.sin(this.t * 4.6)) * 0.22);
  }
  /** Night: headlights on, the road in front glows. */
  night(on: boolean) { (this.lamps.material as THREE.MeshLambertMaterial).emissiveIntensity = on ? 0.5 : 0.12; this.beam.visible = on; }
  dress(worn: ItemId[]) {
    const p = GARAGE.find(g => g.slot === 'paint' && worn.includes(g.id)); this.paint.color.set(p?.color ?? 0xffffff); if (p?.id === 'paint-quilt') this.quilt ??= quiltTexture('summer'); this.patch(p?.id === 'paint-quilt' ? 'quilt' : p?.id === 'paint-rainbow' ? 'rainbow' : '');
    this.extras.clear(); this.aerial.clear(); this.prop = null; const add = (n: string, y = 0, z = 0) => { const m = this.assets.mesh(n); m.position.set(0, y, z); this.extras.add(m); return m; };
    if (worn.includes('crown')) add('x_crown', 1.80, 0.32); if (worn.includes('hat')) { add('x_hat', 1.80, 0.32); this.prop = add('x_propeller', 2.13, 0.32); } if (worn.includes('fins')) add('x_fins'); if (worn.includes('stickers')) add('x_stickers'); if (worn.includes('aerial')) { this.aerial.add(this.assets.mesh('x_aerial')); this.aerial.position.set(0.5, 1.74, -1.1); this.extras.add(this.aerial); }
    if (worn.includes('balloons')) { this.aerial.add(this.assets.mesh('x_balloons')); this.aerial.position.set(0.5, 1.74, -1.1); this.extras.add(this.aerial); } if (worn.includes('wings')) add('x_wings'); if (worn.includes('pizza')) add('x_pizza', 1.80, 0.32); if (worn.includes('coco')) add('x_coco', 1.80, 0.32).scale.setScalar(1.25); if (worn.includes('horn-parrot')) add('x_coco', 0.91, 1.50).scale.setScalar(0.62);
    if (worn.includes('horn-duck')) add('x_duck', 1.02, 1.55); if (worn.includes('horn-cow')) add('x_cow', 1.02, 1.55); if (worn.includes('horn-opera')) add('x_opera', 1.02, 1.55);
  }
  private patch(on: '' | 'quilt' | 'rainbow') { // the quilt is laid over the car from the side a surface faces; the rainbow runs from the front to the back
    if (on === (this.paint.userData.quilt ?? '')) return; this.paint.userData.quilt = on; const tex = this.quilt; this.paint.onBeforeCompile = on ? s => { s.uniforms.quilt = { value: tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vUp = abs(normal);'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D quilt; varying vec3 vAt; varying vec3 vUp;').replace('#include <color_fragment>', '#include <color_fragment>\n' + (on === 'rainbow' ? 'diffuseColor.rgb *= pow(clamp(0.60 + 0.52 * cos(6.2832 * (vec3(0.0, 0.67, 0.33) - vAt.z * 0.24 - vAt.y * 0.08)), 0.0, 1.0), vec3(1.4));' : 'vec2 fu = vUp.y > max(vUp.x, vUp.z) ? vAt.xz : vUp.x > vUp.z ? vAt.zy : vAt.xy; diffuseColor.rgb *= texture2D(quilt, fu * 0.32).rgb;')); } : () => {}; this.paint.customProgramCacheKey = () => on || 'plain'; this.paint.needsUpdate = true;
  }
  bump(k = 1) { this.yv += 2.2 * k; this.pitchV += 1.6 * k; }
  land() { this.squash = 1; this.yv = -1.5; this.pitchV -= 1.2; }
  /** `v` metres per second forward, `vx` sideways to the right. */
  update(dt: number, v: number, vx: number, w: DriveSim | null) {
    this.t += dt; const steer = vx / 3.4, spring = (x: number, vel: number, goal: number, k: number, d: number) => vel + ((goal - x) * k - vel * d) * dt;
    this.leanV = spring(this.lean, this.leanV, -steer * 0.07, 90, 11); this.lean += this.leanV * dt; this.yv = spring(this.y, this.yv, 0, 160, 11); this.y += this.yv * dt; this.pitchV = spring(this.pitch, this.pitchV, 0, 110, 9); this.pitch += this.pitchV * dt; this.squash *= Math.exp(-dt * 5);
    if (w?.d.special === 'balloons' && w.balloons !== this.tied) this.fly(w.balloons); this.sway(dt, v); const float = this.blow(dt, w?.bubbleT ?? 0), hop = w?.air ? Math.sin((1 - w.air / w.airFor) * Math.PI) * w.high + float : float, rumble = w?.rumbling ? Math.sin(this.t * 60) * 0.02 : 0, hum = v > 0.5 ? Math.sin(this.t * 17) * 0.006 : Math.sin(this.t * 30) * 0.003, sq = Math.sin(this.squash * 9) * this.squash * 0.10;
    this.body.position.y = Math.max(-0.1, this.y * 0.5) + rumble + hum + hop; this.body.rotation.set(-this.pitch * 0.05 - (w?.air ? Math.cos((1 - w.air / w.airFor) * Math.PI) * 0.16 : 0), -steer * 0.09, this.lean); this.body.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.3);
    this.spin += v * dt / R; this.wheels.forEach((p, i) => { p.position.y = R + hop * 0.92; p.rotation.y = i < 2 ? -steer * 0.38 : -steer * 0.05; p.children[0].rotation.x = this.spin; }); this.wheel.rotation.z = lerp(this.wheel.rotation.z, steer * 1.1, damp(dt, 12));
    if (this.prop) this.prop.rotation.y += dt * (2 + v * 1.6); if (this.aerial.children.length) { this.aerial.rotation.z = Math.sin(this.t * 5) * 0.06 + this.lean * 4; this.aerial.rotation.x = -v * 0.02 - this.pitch * 0.3; }
    if (this.roof.visible && w) this.tower(dt, w); if (this.cake.root.visible) this.cake.update(dt, w); this.sick(dt); this.treats.update(dt, this.bagging, this.pigs.some(p => p.q.bag && p.q.puking)); for (const a of Object.values(this.family)) a.update(dt); for (const g of Object.values(this.guests)) if (g?.root.visible) g.update(dt);
  }
  /** Jars in two rows and the pumpkin on top; the pile leans with the wobble. */
  private tower(dt: number, w: DriveSim) {
    this.wobble = lerp(this.wobble, -w.lean, damp(dt, 9)); this.stack(w.jars, this.wobble + Math.sin(this.t * 13) * w.wobble * 0.10);
  }
  stack(n: number, lean: number) {
    const spots = [[-0.42, 0], [0, 0], [0.42, 0], [-0.21, 1], [0.21, 1]], rows = n > 3 ? 2 : n > 0 ? 1 : 0; this.jars.forEach((j, i) => { j.visible = i < n; const [x, r] = spots[i], a = lean * 0.16 * (r + 1); j.position.set(x + Math.sin(a) * (r + 1) * 0.42, r * 0.40, 0); j.rotation.z = -a; }); const y = rows * 0.40, a = lean * 0.16 * (rows + 1); this.pumpkin.position.set(Math.sin(a) * (rows + 1) * 0.42, y, 0); this.pumpkin.rotation.z = -a;
  }
  // ---- car-sick guinea pigs: each has a window of its own
  treats!: Treats; get bagging() { return this.pigs.some(p => p.q.bag && p.q.t !== null); }
  private pigs = [{ id: 'capybara' as const, side: 1, q: new Queasy() }, { id: 'johnson' as const, side: -1, q: new Queasy() }]; private skins = new Map<THREE.Material, { value: number }>();
  /** Called while one of them is sick: where its mouth is, and which way is out (world space). */
  onPuke: (at: THREE.Vector3, out: THREE.Vector3, dt: number) => void = () => {};
  /** A bump: both pigs turn green, except the one Mom is cuddling. */
  queasy(except?: string) { for (const p of this.pigs) if (p.id !== except) p.q.bump(true); }
  /** ... and then it goes into Mom's bag, or out of the windows. */
  release(bag: boolean) { this.pigs.forEach((p, i) => p.q.release(bag, i * SICK.later)); }
  /** Better at once: one pig, or both. */
  well(id?: string) { for (const p of this.pigs) if (p.q.t !== null && (!id || p.id === id)) { p.q.well(); this.tint(this.family[p.id], 0); this.seat(this.family[p.id], p.id); this.family[p.id].play('Sit'); } }
  /** Mixes green into the fur, light or dark; a plain colour would not show on brown. */
  private tint(a: Actor, k: number) {
    a.root.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return; const m = o.material as THREE.MeshStandardMaterial; let u = this.skins.get(m);
      if (!u) { const own = u = { value: 0 }; this.skins.set(m, u); m.onBeforeCompile = sh => { sh.uniforms.sick = own; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float sick;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat pale = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.78, 0.08) * (0.16 + pale), sick); totalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(0.07, 0.20, 0.02) * (0.3 + pale), sick);'); }; m.customProgramCacheKey = () => 'sick'; m.needsUpdate = true; }
      u.value = k;
    });
  }
  private sick(dt: number) {
    for (const p of this.pigs) {
      if (p.q.t === null) continue; const a = this.family[p.id], [x, y, z] = SEATS[p.id]; p.q.step(dt); if (p.q.t === null) { this.tint(a, 0); this.seat(a, p.id); a.play('Sit'); continue; }
      const k = p.q.out, heave = p.q.puking ? Math.sin(p.q.t * 16) : 0; this.tint(a, p.q.green * 0.75); a.play(p.q.puking ? 'Squeak' : 'Sit');
      if (p.q.bag) { a.root.position.set(lerp(x, 0.21 * p.side, k), y + k * 0.09 + heave * 0.012, lerp(z, 0.16, k)); a.root.rotation.set(k * (0.30 + heave * 0.10), -k * p.side * 0.75, 0, 'YXZ'); continue; }
      a.root.position.set(lerp(x, WINDOW[0] * p.side, k), lerp(y, WINDOW[1], k) + Math.sin(k * Math.PI) * 0.06, lerp(z, WINDOW[2], k)); a.root.rotation.set(k * (0.5 + heave * 0.1), k * p.side * Math.PI / 2, 0, 'YXZ'); a.root.scale.setScalar(1 + 0.3 * k); // a little bigger outside, so it can be seen from behind the car
      if (p.q.puking) { a.root.updateWorldMatrix(true, false); this.onPuke(a.root.localToWorld(new THREE.Vector3(0, 0.13, 0.2)), new THREE.Vector3(p.side, 0, 0).transformDirection(this.root.matrixWorld), dt); }
    }
  }
  /** What is on the roof: bags, or Vira's jars. */
  load(what: 'bags' | 'jars' | 'none') { this.bags.visible = what === 'bags'; this.roof.visible = what === 'jars'; if (what === 'jars') this.stack(5, 0); }
  place(p: { x: number; z: number; yaw: number }) { this.root.position.set(p.x, 0, p.z); this.root.rotation.y = p.yaw; }
}
/** Ihor's birthday cake: 3 = tidy, 0 = very crooked, with a cherry missing and a nose print. */
export class Cake {
  root = new THREE.Group(); private tiers: THREE.Object3D[] = []; private cherries: THREE.Object3D[] = []; private nose: THREE.Object3D; private candles: THREE.Object3D[] = []; private t = 0; tidy = 3; private now = 0; held = true;
  constructor(assets: Assets) {
    const plate = assets.mesh('cake_plate'); this.root.add(plate); for (let i = 0; i < 3; i++) { const m = assets.mesh('cake_' + i); this.tiers.push(m); this.root.add(m); } for (let i = 0; i < 6; i++) { const m = assets.mesh('cherry'); this.cherries.push(m); this.tiers[1].add(m); const a = i / 6 * Math.PI * 2; m.position.set(Math.cos(a) * 0.105, 0.085, Math.sin(a) * 0.105); } for (let i = 0; i < 3; i++) { const m = assets.mesh('candle'); m.position.set((i - 1) * 0.045, 0.07, (i % 2) * 0.03); this.tiers[2].add(m); this.candles.push(m); }
    this.nose = assets.mesh('nose_print'); this.nose.position.set(0, 0.04, 0.165); this.tiers[0].add(this.nose); this.root.position.set(-0.40, 0.86, 0.46); this.set(3);
  }
  set(tidy: number) { this.tidy = tidy; this.nose.visible = tidy < 2; this.cherries[2].visible = tidy > 2; this.cherries[4].visible = tidy > 0; this.pose(0); }
  private pose(lean: number) { const m = 3 - this.tidy; this.tiers.forEach((t, i) => { const k = i / 2; t.position.set((m * 0.028 + lean * 0.05) * i, 0.03 + i * 0.085, m * 0.012 * i * (i % 2 ? 1 : -1)); t.rotation.z = -(m * 0.09 + lean * 0.12) * k - (m > 1 ? 0.05 * i : 0); }); this.candles.forEach((c, i) => { c.rotation.z = m * 0.16 * (i - 1) - lean * 0.2; }); }
  update(dt: number, w: DriveSim | null) { this.t += dt; if (w && w.d.special === 'cake') { if (w.cake !== this.tidy) this.set(w.cake); this.now = lerp(this.now, -w.lean + Math.sin(this.t * 12) * w.wobble * 0.12, damp(dt, 9)); } else this.now *= Math.exp(-dt * 4); this.pose(this.now); }
}
/** The headlight patch on the road: narrow at the lamps, wide far away. */
function cone(w: number, l: number) { const g = new THREE.PlaneGeometry(w, l, 2, 14).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, 0.06, l / 2 + 2.1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (0.3 + 0.7 * (p.getZ(i) - 2.1) / l)); return g; }
