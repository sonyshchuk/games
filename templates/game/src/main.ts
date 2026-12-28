import * as THREE from 'three';
import './style.css';

// A starting point: a ball you steer with the arrow keys, WASD, or by holding a finger or the mouse where it should go.
// Put models and pictures in public/games/__ID__/ and load them with: new URL('models/hero.glb', document.baseURI).href
// Save progress in localStorage under a key that starts with '__ID__', so that games never overwrite each other.
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector<HTMLCanvasElement>('#gl')!, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xcfe8ff);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100); camera.position.set(0, 7, 8); camera.lookAt(0, 0, 0);
const sun = new THREE.DirectionalLight(0xffffff, 2.5); sun.position.set(4, 8, 3); sun.castShadow = true; scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.6));
const ground = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 0.4, 48), new THREE.MeshLambertMaterial({ color: 0x8fd05f })); ground.position.y = -0.2; ground.receiveShadow = true;
const hero = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), new THREE.MeshLambertMaterial({ color: 0xff8a2a })); hero.castShadow = true; scene.add(ground, hero);

const keys = new Set<string>(); let touch: THREE.Vector2 | null = null;
addEventListener('keydown', e => { if (e.code.startsWith('Arrow')) e.preventDefault(); keys.add(e.code); }); addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); touch = null; });
const point = (e: PointerEvent) => new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), canvas = renderer.domElement;
canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); touch = point(e); }); canvas.addEventListener('pointermove', e => { if (touch) touch = point(e); });
for (const t of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(t, () => { touch = null; });
const down = (...k: string[]) => (k.some(c => keys.has(c)) ? 1 : 0);

const resize = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < innerHeight ? 80 : 50; camera.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
const timer = new THREE.Timer(); timer.connect(document); const ray = new THREE.Raycaster(), floor = new THREE.Plane(new THREE.Vector3(0, 1, 0)), goal = new THREE.Vector3(); let t = 0;
renderer.setAnimationLoop(() => {
  timer.update(); const dt = Math.min(timer.getDelta(), 0.05); t += dt;
  const move = new THREE.Vector3(down('ArrowRight', 'KeyD') - down('ArrowLeft', 'KeyA'), 0, down('ArrowDown', 'KeyS') - down('ArrowUp', 'KeyW'));
  if (touch) { ray.setFromCamera(touch, camera); if (ray.ray.intersectPlane(floor, goal)) { goal.sub(hero.position).setY(0); if (goal.length() > 0.15) move.copy(goal); } }
  if (move.lengthSq() > 0) hero.position.addScaledVector(move.normalize(), 5 * dt);
  hero.position.y = 0; hero.position.clampLength(0, 5.4); hero.position.y = 0.5 + Math.abs(Math.sin(t * 5)) * 0.3;
  renderer.render(scene, camera);
});
