import * as THREE from 'three';
import type { Fabric } from '../drives';

/**
 * The rolling planet: everything further than FROM metres sinks away, for all materials at once.
 * Gentle on purpose: from the driving camera the road is visible about 100 m ahead, which is 8 seconds.
 * An orthographic projection is the sun's shadow camera, which must see the straight world.
 */
export const BEND = 0.0005, FROM = 14;
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;',
  `if (projectionMatrix[3][3] < 0.5) { float far_ = max(0.0, -mvPosition.z - ${FROM.toFixed(1)}); mvPosition.xyz -= (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz * (${BEND.toFixed(6)} * far_ * far_); }\ngl_Position = projectionMatrix * mvPosition;`);
/** How far something at this distance from the camera sinks. */
export const sink = (d: number) => BEND * Math.max(0, d - FROM) ** 2;

export const seeded = (n: number) => { n = Math.max(1, Math.floor(n * 7919) % 2147483647); return (a = 0, b = 1) => { n = (n * 16807) % 2147483647; return a + (b - a) * (n - 1) / 2147483646; }; };
export function canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat = true) {
  const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')!); const t = new THREE.CanvasTexture(e); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export interface Look { sky: [string, string]; fog: number; near: number; far: number; hemi: [number, number, number]; sun: [number, number]; dir: [number, number, number]; road: string; edge: string; dash: string; patches: string[]; print: string; trees: number[]; firs: number[]; bush: number[]; flowers: number[]; cloud: number }
export const LOOKS: Record<Fabric, Look> = {
  summer: { sky: ['#4fb4e8', '#d9f1f5'], fog: 0xd3eef0, near: 70, far: 185, hemi: [0xffffff, 0xd6c8a0, 1.75], sun: [0xfff2d8, 2.1], dir: [14, 24, -9], road: '#8f8a99', edge: '#e2503f', dash: '#fffbe8', patches: ['#8fca66', '#a8d67a', '#7dbb5b', '#f3d873', '#bfe08a', '#e98a78', '#9bd3a4', '#f6efdb'], print: 'rgba(255,255,255,.5)', trees: [0x5db35a, 0x86c653, 0x3f9d72, 0xf2a65c], firs: [0x3f9465, 0x4fa87a], bush: [0x79c25a, 0x5aa867], flowers: [0xff6f61, 0xffd23f, 0xffffff, 0xb57be8], cloud: 0xffffff },
  sunset: { sky: ['#7a5fb0', '#ffc48c'], fog: 0xffc592, near: 65, far: 180, hemi: [0xffe3cf, 0xb890a8, 1.7], sun: [0xffb877, 2.3], dir: [-24, 13, 12], road: '#8a7d94', edge: '#d9455f', dash: '#fff0d8', patches: ['#f0a868', '#f4bd7e', '#e58d74', '#d9788a', '#b77ba6', '#f7d79a', '#c9a35e', '#fbe6cc'], print: 'rgba(255,246,226,.5)', trees: [0xd9713f, 0xe89b45, 0xb0567a, 0x8f9a4e], firs: [0x6d7f5c, 0x7c6a8e], bush: [0xc98a4a, 0xb8627a], flowers: [0xffe08a, 0xff7a6b, 0xfff3e0, 0xc06fd0], cloud: 0xffd9c4 },
  winter: { sky: ['#8dbfe6', '#eef6fb'], fog: 0xe9f3f9, near: 65, far: 180, hemi: [0xffffff, 0xc4d4e8, 1.85], sun: [0xfff4e4, 1.7], dir: [13, 22, -10], road: '#8792a6', edge: '#d63d45', dash: '#ffffff', patches: ['#f2f7fb', '#dfeaf4', '#cfe0ef', '#f8fafc', '#e6eef6', '#bcd3e8', '#f4dfe0', '#eaf2f8'], print: 'rgba(150,185,220,.55)', trees: [0xf4f8fc, 0xe3edf6, 0xd9e8f4, 0xc9dcee], firs: [0x4d8f7c, 0x5d9d92], bush: [0xe9f1f8, 0x6aa38d], flowers: [0xd6343f, 0xe8505a, 0xffffff, 0xd6343f], cloud: 0xffffff },
  night: { sky: ['#141c4a', '#4b5aa8'], fog: 0x414f98, near: 70, far: 185, hemi: [0xc4d0ff, 0x5a5890, 2.0], sun: [0xd8e0ff, 1.35], dir: [-12, 24, 10], road: '#77779a', edge: '#f0707e', dash: '#fff3c4', patches: ['#33457f', '#3b4f8e', '#2f3f78', '#46589c', '#3a4486', '#54518f', '#2f5380', '#4a5fa3'], print: 'rgba(214,224,255,.38)', trees: [0x4f7f96, 0x5a8fa0, 0x476f9a, 0x6c6fb0], firs: [0x3f6d84, 0x4a7a90], bush: [0x4a7a90, 0x5a6fa8], flowers: [0xffe08a, 0xffe9b0, 0xbfd0ff, 0xffd0dc], cloud: 0x8a97cc },
  spring: { sky: ['#5fbdea', '#e9f6ee'], fog: 0xe0f2ec, near: 70, far: 185, hemi: [0xffffff, 0xcfd8a8, 1.8], sun: [0xfff6e0, 2.0], dir: [12, 24, -11], road: '#8c8a9e', edge: '#e0567f', dash: '#fffbe8', patches: ['#9ad873', '#b7e28a', '#86cc6a', '#f9c6d6', '#cdeaa0', '#fbe08c', '#a9dcc0', '#fff1f4'], print: 'rgba(255,255,255,.55)', trees: [0xf7aac6, 0xfbd0df, 0xffeef3, 0x9bd467], firs: [0x55a878, 0x6abb85], bush: [0x8fd06a, 0xf4a9c4], flowers: [0xff7fa6, 0xffd23f, 0xffffff, 0xb98af0], cloud: 0xffffff },
  rainbow: { sky: ['#7f9fe0', '#ffeccb'], fog: 0xf6ead2, near: 70, far: 185, hemi: [0xffffff, 0xcdbfae, 1.75], sun: [0xffe6b8, 2.15], dir: [-15, 21, -9], road: '#84839c', edge: '#5b7fd6', dash: '#fff6dc', patches: ['#84c96c', '#f7d774', '#f3a878', '#ee9aa6', '#b9a3e0', '#94c3ea', '#a4d99a', '#fbf0d6'], print: 'rgba(255,255,255,.5)', trees: [0x5fb85e, 0x8bcb58, 0x49a87c, 0xf0b04e], firs: [0x3f9470, 0x54ab86], bush: [0x74c063, 0x9a8fd8], flowers: [0xff6f61, 0xffd23f, 0x6aa8f0, 0xb57be8], cloud: 0xfff4ea },
};
/** A sewn rainbow that stands on the ground, `r` metres high. */
export function rainbowArc(r: number) {
  const n = 7, g = new THREE.RingGeometry(r * 0.76, r, 64, n, 0, Math.PI), at = g.getAttribute('position'), c = new THREE.Color(), out = new Float32Array(at.count * 3), bands = [0xb57be8, 0x5b8fe0, 0x4fc3d8, 0x7fcf62, 0xffd84a, 0xff9d45, 0xf0606a, 0xf0606a];
  for (let i = 0; i < at.count; i++) c.set(bands[Math.floor(i / 65)]).toArray(out, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(out, 3)); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, fog: false, depthWrite: false, side: THREE.DoubleSide }));
}
/** 8 x 8 printed patches with white seams. Repeats every 64 m. */
export function quiltTexture(f: Fabric) {
  const L = LOOKS[f], r = seeded(f.length * 13.7 + 3), S = 128, stars = f === 'night', knit = f === 'winter';
  return canvas(1024, 1024, c => {
    let last = -1; const prints = f === 'summer' ? 6 : 5;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
      const x = i * S, y = j * S; let q = Math.floor(r(0, L.patches.length)); if (q === last) q = (q + 1) % L.patches.length; last = q; c.save(); c.beginPath(); c.rect(x, y, S, S); c.clip(); c.fillStyle = L.patches[q]; c.fillRect(x, y, S, S); c.fillStyle = L.print; c.strokeStyle = L.print;
      const k = Math.floor(r(0, prints));
      if (knit) { c.lineWidth = 3; c.globalAlpha = 0.5; for (let a = 0; a < 9; a++) for (let b = 0; b < 10; b++) { const u = x + a * 14.2, v = y + b * 12.8; c.beginPath(); c.moveTo(u + 1, v); c.lineTo(u + 7, v + 8); c.lineTo(u + 13, v); c.stroke(); } c.globalAlpha = 1; }
      if (k === 0) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { c.beginPath(); c.arc(x + 13 + a * 25.6, y + 13 + b * 25.6, 5, 0, 7); c.fill(); }
      if (k === 1) for (let a = 0; a < 5; a++) c.fillRect(x + a * 25.6 + 8, y, 9, S);
      if (k === 2) { c.globalAlpha = 0.6; for (let a = 0; a < 4; a++) { c.fillRect(x + a * 32, y, 16, S); c.fillRect(x, y + a * 32, S, 16); } c.globalAlpha = 1; }
      if (k === 3) for (const [a, b] of [[32, 34], [94, 30], [62, 66], [28, 98], [98, 96]]) { for (let p = 0; p < 5; p++) { c.beginPath(); c.arc(x + a + Math.cos(p * 1.257) * 8, y + b + Math.sin(p * 1.257) * 8, 5.5, 0, 7); c.fill(); } c.fillStyle = f === 'winter' ? '#d6545c' : stars ? '#ffe08a' : '#ffd24a'; c.beginPath(); c.arc(x + a, y + b, 4.5, 0, 7); c.fill(); c.fillStyle = L.print; }
      if (k === 5) { c.fillStyle = 'rgba(226,80,63,.55)'; for (let a = 0; a < 4; a++) { c.fillRect(x + a * 32, y, 16, S); c.fillRect(x, y + a * 32, S, 16); } }
      c.restore();
    }
    for (let i = 0; i < 26000; i++) { c.strokeStyle = i % 2 ? 'rgba(40,40,60,.07)' : 'rgba(255,255,255,.09)'; const x = r(0, 1024), y = r(0, 1024), a = r(0, 6.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.stroke(); }
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = i * S, y = j * S; c.strokeStyle = 'rgba(40,40,50,.28)'; c.lineWidth = 3; c.strokeRect(x, y, S, S); c.strokeStyle = stars ? '#dfe6ff' : '#fffdf2'; c.lineWidth = 4; c.setLineDash([11, 8]); c.strokeRect(x + 6, y + 6, S - 12, S - 12); c.setLineDash([]); }
  });
}
/** Felt road with sewn ribbon edges and stitched dashes. u across, v = 8 m along. */
export function roadTexture(f: Fabric) {
  const L = LOOKS[f], r = seeded(5);
  return canvas(512, 512, c => {
    c.fillStyle = L.road; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 14000; i++) { c.strokeStyle = i % 2 ? 'rgba(30,25,45,.10)' : 'rgba(255,255,255,.10)'; const x = r(0, 512), y = r(0, 512), a = r(0, 6.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); c.stroke(); }
    for (const x of [0, 470]) { c.fillStyle = 'rgba(20,15,35,.25)'; c.fillRect(x ? x - 5 : 42, 0, 5, 512); c.fillStyle = L.edge; c.fillRect(x, 0, 42, 512); c.fillStyle = 'rgba(255,255,255,.16)'; for (let y = 0; y < 512; y += 8) c.fillRect(x, y, 42, 3); c.fillStyle = L.dash; for (let y = 0; y < 512; y += 51.2) { c.fillRect(x + 7, y + 10, 5, 30); c.fillRect(x + 30, y + 10, 5, 30); } }
    for (let y = 0; y < 512; y += 256) { c.fillStyle = 'rgba(20,15,35,.22)'; c.beginPath(); c.roundRect(249, y + 54, 18, 150, 9); c.fill(); c.fillStyle = L.dash; c.beginPath(); c.roundRect(247, y + 50, 18, 150, 9); c.fill(); }
  });
}
/** Woolly threads, used by every fabric thing in the world. */
export const feltTexture = () => { const r = seeded(9); return canvas(256, 256, c => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 7000; i++) { c.strokeStyle = i % 2 ? 'rgba(80,60,60,.10)' : 'rgba(255,255,255,.35)'; const x = r(0, 256), y = r(0, 256), a = r(0, 6.3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); c.stroke(); } }); };
/** Vertex colours times woolly threads, laid on from the side a surface faces. No texture coordinates needed. */
export function feltMaterial(tex: THREE.Texture, o: THREE.MeshLambertMaterialParameters = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.felt = { value: tex }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying vec3 vUp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position; vUp = abs(normal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D felt; varying vec3 vAt; varying vec3 vUp;').replace('#include <color_fragment>', '#include <color_fragment>\nvec2 fu = vUp.y > max(vUp.x, vUp.z) ? vAt.xz : vUp.x > vUp.z ? vAt.zy : vAt.xy; diffuseColor.rgb *= texture2D(felt, fu * 0.9).rgb * 1.12;');
  };
  m.customProgramCacheKey = () => 'felt'; return m;
}
export function skyTexture([a, b]: [string, string]) { return canvas(4, 256, c => { const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, a); g.addColorStop(0.42, b); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 4, 256); }, false); }

export class Lights {
  hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); private dir = new THREE.Vector3();
  constructor(scene: THREE.Scene, size: number, reach = 17) {
    scene.add(this.hemi, this.sun, this.sun.target); this.sun.castShadow = true; this.sun.shadow.mapSize.set(size, size); this.sun.shadow.normalBias = 0.05; this.sun.shadow.bias = -0.0004;
    const c = this.sun.shadow.camera; c.left = c.bottom = -reach; c.right = c.top = reach; c.near = 1; c.far = 80; c.updateProjectionMatrix();
  }
  /** `front`: on the stage the light always comes from behind the audience. */
  set(f: Fabric, front = false) { const L = LOOKS[f]; this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2]; this.sun.color.set(L.sun[0]); this.sun.intensity = L.sun[1]; this.dir.set(L.dir[0] * (front ? 0.7 : 1), L.dir[1], front ? Math.abs(L.dir[2]) + 5 : L.dir[2]).normalize().multiplyScalar(40); }
  at(x: number, z: number) { const q = 40 / 1024; x = Math.round(x / q) * q; z = Math.round(z / q) * q; this.sun.target.position.set(x, 0, z); this.sun.position.copy(this.dir).add(this.sun.target.position); }
}
export const smooth = (x: number, a = 0, b = 1) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const damp = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);
