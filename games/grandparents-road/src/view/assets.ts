import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { feltMaterial, feltTexture } from './gfx';

export type PersonId = 'solomiia' | 'mom' | 'dad' | 'capybara' | 'johnson' | 'volodia' | 'vira' | 'ihor' | 'nadiia' | 'kate';
export type AnimalId = 'goose' | 'coco' | 'liza' | 'duck' | 'duckling' | 'cow' | 'hedgehog' | 'dog';
export type ActorId = PersonId | AnimalId;
export const PEOPLE: PersonId[] = ['solomiia', 'mom', 'dad', 'capybara', 'johnson', 'volodia', 'vira', 'ihor', 'nadiia', 'kate'];
export const ANIMALS: AnimalId[] = ['goose', 'coco', 'liza', 'duck', 'duckling', 'cow', 'hedgehog', 'dog'];
export interface CharacterFile { scene: THREE.Object3D; animations: THREE.AnimationClip[] }

/** Everything that comes out of Blender. A model that is missing shows up as a pink box, so the game always runs. */
export class Assets {
  private parts = new Map<string, THREE.BufferGeometry>(); private characters = new Map<ActorId, CharacterFile>(); missing = new Set<string>();
  /** smooth and clean: people's things, food, vehicles */ smooth = new THREE.MeshLambertMaterial({ vertexColors: true });
  /** sewn from felt: the landscape and the houses */ felt = feltMaterial(feltTexture());
  private box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  async load(progress: (p: number) => void) {
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), names = [...PEOPLE, ...ANIMALS, 'car', 'world', 'things', 'stops', 'home', 'lviv']; let done = 0;
    this.box.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: 72 }, (_, i) => [1, 0.6, 0.75][i % 3]), 3));
    await Promise.all(names.map(async n => {
      try {
        const g = await loader.loadAsync(new URL(`models/${n}.glb`, document.baseURI).href);
        if ((PEOPLE as string[]).includes(n) || (ANIMALS as string[]).includes(n)) { this.roundFace(g.scene); this.characters.set(n as ActorId, { scene: g.scene, animations: g.animations }); } else this.unpack(g.scene);
      } catch (e) { if (!import.meta.env.DEV) throw e; this.missing.add(n + '.glb'); }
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
  private unpack(scene: THREE.Object3D) {
    scene.updateMatrixWorld(true);
    scene.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return; const src = o.geometry as THREE.BufferGeometry, g = new THREE.BufferGeometry();
      for (const [name, size] of [['position', 3], ['normal', 3], ['color', 3]] as const) { // the files store small integers; turn them into plain metres
        const a = src.getAttribute(name); if (!a) continue; const out = new Float32Array(a.count * size); for (let i = 0; i < a.count; i++) for (let k = 0; k < size; k++) out[i * size + k] = a.getComponent(i, k); g.setAttribute(name, new THREE.BufferAttribute(out, size));
      }
      g.setIndex(src.index); g.applyMatrix4(o.matrixWorld); src.dispose(); this.parts.set(o.name.replace(/^SM_/, ''), g);
    });
  }
  has(name: string) { return this.parts.has(name); }
  geo(name: string) { const g = this.parts.get(name); if (!g) { this.missing.add(name); return this.box; } return g; }
  /** Things sewn from felt start with "f_". */
  mat(name: string) { return name.startsWith('f_') ? this.felt : this.smooth; }
  mesh(name: string, material: THREE.Material = this.mat(name)) { const m = new THREE.Mesh(this.geo(name), material); m.name = name; m.castShadow = true; m.receiveShadow = true; return m; }
  hasCharacter(id: ActorId) { return this.characters.has(id); }
  character(id: ActorId): CharacterFile { const f = this.characters.get(id); if (f) return { scene: clone(f.scene), animations: f.animations }; this.missing.add(id); const s = new THREE.Group(), b = new THREE.Mesh(this.box, this.smooth); b.scale.set(0.4, id === 'solomiia' ? 1.1 : (PEOPLE as string[]).includes(id) ? 1.6 : 0.5, 0.4); s.add(b); return { scene: s, animations: [] }; }
}
