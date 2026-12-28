import * as THREE from 'three';
import { LEVELS } from '../levels';
import type { Actor } from './actor';
import type { Assets } from './assets';
import type { Cast } from './cast';

/** Takes little portraits of the real models for the buttons, so the game needs no picture files. */
export function makeIcons(assets: Assets, cast: Cast): Record<string, string> {
  const N = 160, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(N, N, false); r.setClearColor(0, 0); r.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, 0.05, 80), sun = new THREE.DirectionalLight(0xfff4dc, 2.6), out: Record<string, string> = {}; sun.position.set(-2, 4, 5); scene.add(new THREE.HemisphereLight(0xffffff, 0xd8c8b0, 2.2), sun);
  const snap = (key: string, o: THREE.Object3D, dir: [number, number, number], box?: THREE.Box3, zoom = 1) => {
    scene.add(o); o.updateMatrixWorld(true); const b = box ?? new THREE.Box3().setFromObject(o), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()).length() / 2;
    cam.position.copy(c).addScaledVector(new THREE.Vector3(...dir).normalize(), s / Math.sin(cam.fov * Math.PI / 360) * 0.92 * zoom); cam.lookAt(c); r.render(scene, cam); out[key] = r.domElement.toDataURL('image/png'); scene.remove(o);
  };
  for (const [n, count] of [['toy', 3], ['duck', 3], ['sock', 3], ['cookie', 3], ['yarn', 3], ['school', 10], ['snack', 1]] as const) for (let i = 0; i < count; i++) snap(n + i, assets.mesh(n + i), [0.5, 0.45, 1]);
  for (const n of ['pirate', 'sunglasses', 'cape', 'chef', 'scarf', 'grad', 'poop']) snap(n, assets.mesh(n), [n === 'cape' ? 0.4 : 0.35, 0.3, n === 'cape' ? -1 : 1]); snap('gap', assets.mesh('1:gap'), [0.3, 0.35, 1]);
  const head = (a: Actor, key: string, face: string, y: number, size: number, dir: [number, number, number] = [0.25, 0.12, 1], zoom = 1) => { a.root.position.set(0, 0, 0); a.root.rotation.set(0, 0, 0); a.setFace(face); for (let i = 0; i < 20; i++) a.update(0.05); snap(key, a.root, dir, new THREE.Box3(new THREE.Vector3(-size, y - size, -size), new THREE.Vector3(size, y + size, size)), zoom); };
  const { solomiia, mom, capybara, johnson } = cast.a; head(solomiia, 'girl', 'happy', 0.97, 0.27); head(mom, 'mom', 'determined', 1.5, 0.2); head(mom, 'momClean', 'disgusted', 1.5, 0.2);
  for (const p of [capybara, johnson]) { for (let i = 0; i < 3; i++) { p.setRound(i / 2); head(p, p.id + i, 'neutral', 0.18, 0.2, [0.55, 0.3, 1]); } p.setRound(0); head(p, p.id + 'Empty', 'proud', 0.18, 0.2, [0.55, 0.3, 1]); }
  for (const l of LEVELS) { const g = new THREE.Group(), add = (n: string, x: number, z: number, t = 0) => { const m = assets.mesh(`${l.id}:${n}`); m.position.set(x, 0, z); m.rotation.y = t; g.add(m); }; add('feature', 0, 0); add('wall_b', -4.4, 0.6, 0.2); add('wall_c', 4.4, 0.6, -0.2); add('wall_a', 0, -3.4); add('post_a', -3, -3.2); add('post_c', 3, -3.2); snap('level' + l.id, g, [0.15, 0.42, 1], new THREE.Box3(new THREE.Vector3(-2.8, 0, -2.4), new THREE.Vector3(2.8, 2.4, 2.4)), 1.05); }
  r.dispose(); r.forceContextLoss(); return out;
}
