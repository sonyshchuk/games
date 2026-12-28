import * as THREE from 'three';
type Look = 'puff' | 'bubble' | 'star' | 'note' | 'drop' | 'confetti';
interface Bit { at: THREE.Vector3; v: THREE.Vector3; t: number; life: number; size: number; fall: number; color: THREE.Color; spin: number; grow: number }
/** Little flying things: dust, soap bubbles, stars, notes, confetti. One draw call each. */
export class Effects {
  group = new THREE.Group(); private sets = new Map<Look, { mesh: THREE.InstancedMesh; bits: Bit[] }>(); private o = new THREE.Object3D();
  constructor() {
    const note = new THREE.Shape(); note.absellipse(-0.25, -0.5, 0.3, 0.22, 0, 7, false, 0.3); const stem = new THREE.BoxGeometry(0.09, 1.1, 0.1).translate(0.01, 0.05, 0); const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.45 : 1; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    const ng = new THREE.ExtrudeGeometry(note, { depth: 0.1, bevelEnabled: false }).toNonIndexed(), sg = stem.toNonIndexed(), p = [...ng.getAttribute('position').array, ...sg.getAttribute('position').array], n = [...ng.getAttribute('normal').array, ...sg.getAttribute('normal').array], notes = new THREE.BufferGeometry(); notes.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); notes.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    const add = (k: Look, g: THREE.BufferGeometry, m: THREE.Material, max: number) => { const mesh = new THREE.InstancedMesh(g, m, max); mesh.count = 0; mesh.frustumCulled = false; mesh.setColorAt(0, new THREE.Color()); this.sets.set(k, { mesh, bits: [] }); this.group.add(mesh); }, lam = (o: THREE.MeshLambertMaterialParameters = {}) => new THREE.MeshLambertMaterial(o);
    add('puff', new THREE.IcosahedronGeometry(1, 2), lam({ transparent: true, opacity: 0.85 }), 70); add('bubble', new THREE.IcosahedronGeometry(1, 2), new THREE.MeshPhongMaterial({ transparent: true, opacity: 0.4, shininess: 120, specular: 0xffffff }), 40); add('star', new THREE.ExtrudeGeometry(star, { depth: 0.25, bevelEnabled: false }), lam({ emissive: 0x554400 }), 40); add('note', notes, lam({ side: THREE.DoubleSide }), 30); add('drop', new THREE.IcosahedronGeometry(1, 1), lam(), 50); add('confetti', new THREE.BoxGeometry(1, 0.1, 0.6), lam(), 90);
  }
  emit(k: Look, at: THREE.Vector3, n: number, o: { speed?: number; up?: number; size?: number; life?: number; fall?: number; color?: number | number[]; spread?: number; grow?: number; dir?: THREE.Vector3 } = {}) {
    const S = this.sets.get(k)!, r = () => Math.random() - 0.5; for (let i = 0; i < n; i++) { if (S.bits.length >= S.mesh.instanceMatrix.count) S.bits.shift(); const c = Array.isArray(o.color) ? o.color[i % o.color.length] : o.color ?? 0xffffff, w = o.spread ?? 0.4, v = o.speed ?? 1.5; S.bits.push({ at: at.clone().add(new THREE.Vector3(r() * w, r() * w * 0.6, r() * w)), v: new THREE.Vector3(r() * v * 2, (o.up ?? 1.5) * (0.6 + Math.random() * 0.8), r() * v * 2).add(o.dir ?? new THREE.Vector3()), t: 0, life: (o.life ?? 0.9) * (0.7 + Math.random() * 0.6), size: (o.size ?? 0.14) * (0.6 + Math.random() * 0.8), fall: o.fall ?? 0, color: new THREE.Color(c), spin: r() * 8, grow: o.grow ?? 0 }); }
  }
  clear() { for (const s of this.sets.values()) { s.bits.length = 0; s.mesh.count = 0; } }
  update(dt: number, cam: THREE.Camera) {
    const o = this.o; for (const [k, S] of this.sets) {
      S.bits = S.bits.filter(b => (b.t += dt) < b.life); S.mesh.count = S.bits.length; S.mesh.visible = S.bits.length > 0; if (!S.bits.length) continue;
      S.bits.forEach((b, i) => { b.v.y -= b.fall * dt; b.at.addScaledVector(b.v, dt); const q = b.t / b.life, s = b.size * (1 + b.grow * q) * Math.min(1, q * 8) * (1 - q ** 4); o.position.copy(b.at); if (k === 'star' || k === 'note') { o.quaternion.copy(cam.quaternion); o.rotateZ(Math.sin(b.t * 5 + b.spin) * 0.4); } else o.rotation.set(b.t * b.spin, b.t * b.spin * 1.3, 0); o.scale.setScalar(Math.max(0.0001, s)); o.updateMatrix(); S.mesh.setMatrixAt(i, o.matrix); S.mesh.setColorAt(i, b.color); }); S.mesh.instanceMatrix.needsUpdate = true; S.mesh.instanceColor!.needsUpdate = true;
    }
  }
}
