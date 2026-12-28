import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { fadeable } from './fade';

export interface Part { geometry: THREE.BufferGeometry; material: THREE.Material }
export interface CharacterFile { scene: THREE.Object3D; animations: THREE.AnimationClip[] }
export type ActorId = 'solomiia' | 'mom' | 'capybara' | 'johnson' | 'dad';
const CHARACTERS: ActorId[] = ['solomiia', 'mom', 'capybara', 'johnson', 'dad'];

/** Everything that comes out of Blender. Props are `poop`, `toy0`...; level pieces are `1:wall_a`, `1:gap`... */
export class Assets {
  /** The schoolmates of level 6: one skeleton, four meshes. */ kid: CharacterFile | null = null;
  parts = new Map<string, Part>(); characters = new Map<ActorId, CharacterFile>();
  /** Walls may dissolve in front of Solomiia, small props never do. */
  private solid = new THREE.MeshLambertMaterial({ vertexColors: true });
  private fading = fadeable(new THREE.MeshLambertMaterial({ vertexColors: true }));

  async load(progress: (p: number) => void) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), names = [...CHARACTERS, 'props', 'level1', 'level2', 'level3', 'level4', 'level5', 'level6', 'kid'];
    let done = 0;
    await Promise.all(names.map(async n => {
      const g = await loader.loadAsync(new URL(`models/${n}.glb`, document.baseURI).href);
      if ((CHARACTERS as string[]).includes(n)) { this.characters.set(n as ActorId, { scene: g.scene, animations: g.animations }); this.roundFace(g.scene); }
      else if (n === 'kid') { g.scene.traverse(o => { if (o instanceof THREE.SkinnedMesh) { (o.material as THREE.Material).dispose(); o.material = this.solid; } }); this.kid = { scene: g.scene, animations: g.animations }; }
      else this.unpack(g.scene, n.startsWith('level') ? n.slice(5) : '');
      progress(++done / names.length);
    }));
  }
  /**
   * Eyelids start folded flat, so the normals in the file are random there and closed eyes look like dark discs.
   * The face lies on the head, so it simply gets the normals of a ball around the middle of the head.
   */
  private roundFace(scene: THREE.Object3D) {
    let face: THREE.SkinnedMesh | null = null, head: THREE.SkinnedMesh | null = null;
    scene.traverse(o => { if (o instanceof THREE.SkinnedMesh) { if (/_Face$/.test(o.name)) face = o; if (/_Head$/.test(o.name)) head = o; } });
    if (!face || !head) return;
    scene.updateMatrixWorld(true);
    const f = face as THREE.SkinnedMesh, h = head as THREE.SkinnedMesh, bone = f.skeleton.bones.findIndex(b => b.name === 'head'), v = new THREE.Vector3(), box = new THREE.Box3();
    f.skeleton.update(); h.skeleton.update();
    const hp = h.geometry.getAttribute('position'); for (let i = 0; i < hp.count; i++) box.expandByPoint(h.applyBoneTransform(i, v.fromBufferAttribute(hp, i)));
    const toBind = f.bindMatrix.clone().premultiply(f.skeleton.boneInverses[bone]).premultiply(f.skeleton.bones[bone].matrixWorld).premultiply(f.bindMatrixInverse).invert(), c = box.getCenter(new THREE.Vector3()).applyMatrix4(toBind);
    const p = f.geometry.getAttribute('position'), n = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).sub(c).normalize().toArray(n, i * 3);
    f.geometry.setAttribute('normal', new THREE.BufferAttribute(n, 3)); delete f.geometry.morphAttributes.normal;
    // Same story for the triangles' winding: judge each one in the expression where it is biggest, and turn it to face outwards.
    const idx = f.geometry.index!, poses = f.geometry.morphAttributes.position ?? [], q = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), out = new Uint32Array(idx.count);
    for (let t = 0; t < idx.count; t += 3) {
      const id = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)]; let best = 0, side = 1;
      for (let m = -1; m < poses.length; m++) {
        id.forEach((i, k) => { q[k].fromBufferAttribute(p, i); if (m >= 0) f.geometry.morphTargetsRelative ? q[k].add(d.fromBufferAttribute(poses[m], i)) : q[k].fromBufferAttribute(poses[m], i); });
        a.subVectors(q[1], q[0]).cross(b.subVectors(q[2], q[0])); const area = a.length(); if (area > best) { best = area; side = a.dot(b.copy(q[0]).sub(c)); }
      }
      out.set(side < 0 ? [id[0], id[2], id[1]] : id, t);
    }
    f.geometry.setIndex(new THREE.BufferAttribute(out, 1));
  }
  private unpack(scene: THREE.Object3D, level: string) {
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const src = o.geometry as THREE.BufferGeometry, g = new THREE.BufferGeometry();
      // The files store small integers; turn them into plain metres so instances can share the geometry.
      for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3]] as const) {
        const a = src.getAttribute(name); if (!a) continue;
        const out = new Float32Array(a.count * size); for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) out[i * size + k] = a.getComponent(i, k);
        g.setAttribute(name, new THREE.BufferAttribute(out, size));
      }
      g.setIndex(src.index); g.applyMatrix4(o.matrixWorld); src.dispose(); (o.material as THREE.Material).dispose();
      const name = o.name.replace(/^SM_/, '').replace(/^K\d_/, `${level}:`); this.parts.set(name, { geometry: g, material: level ? this.fading : this.solid });
    });
  }
  part(name: string): Part { const p = this.parts.get(name); if (!p) throw new Error(`No model called ${name}`); return p; }
  mesh(name: string) { const p = this.part(name), m = new THREE.Mesh(p.geometry, p.material); m.name = name; m.castShadow = true; return m; }
}
