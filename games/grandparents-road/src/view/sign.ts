import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brand, drawLogo } from '../brand';
import type { Assets } from './assets';
import { canvas } from './gfx';
/** The logo as a solid thing, one unit high, standing on the origin. */
export function logoGeometry(depth = 0.16) {
  const parts: THREE.BufferGeometry[] = [], paint = (g: THREE.BufferGeometry, color: string) => { const c = new THREE.Color(color), n = g.getAttribute('position').count; g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3]), 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  for (const l of brand.lines) { const left: THREE.Vector2[] = [], right: THREE.Vector2[] = [], P = l.points; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, w = l.from / 2; left.push(new THREE.Vector2(x + nx * w, y + ny * w)); right.unshift(new THREE.Vector2(x - nx * w, y - ny * w)); }); parts.push(paint(new THREE.ExtrudeGeometry(new THREE.Shape([...left, ...right]), { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), brand.logo)); }
  if (brand.ducks) for (const s of [-1, 1]) parts.push(paint(new THREE.SphereGeometry(0.14, 16, 12).translate(s * 0.3, 0.84, depth / 2), brand.logo), paint(new THREE.ConeGeometry(0.07, 0.24, 12).rotateZ(-s * Math.PI / 2).translate(s * 0.52, 0.82, depth / 2), '#ff8a1f'), paint(new THREE.SphereGeometry(0.03, 8, 8).translate(s * 0.34, 0.9, depth / 2 + 0.12), '#22181a'));
  return mergeGeometries(parts)!;
}
/** Tall road sign: pole, red board with the name, and the logo on top. */
export function brandSign(assets: Assets) {
  const g = new THREE.Group(), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 5.2, 14), new THREE.MeshLambertMaterial({ color: 0xf1ede2 })); pole.position.y = 2.6;
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.3), [0, 1, 2, 3, 4, 5].map(i => i === 4 || i === 5 ? new THREE.MeshLambertMaterial({ map: nameTexture() }) : new THREE.MeshLambertMaterial({ color: brand.board }))); board.position.y = 4.55;
  const logo = new THREE.Mesh(logoGeometry(0.14), assets.smooth); logo.scale.setScalar(2.3); logo.position.set(0, 5.05, -0.16); g.add(pole, board, logo); g.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = true; }); return g;
}
/** Name and logo on the restaurant itself. */
export function brandFront(assets: Assets, onRoof = true) {
  const g = new THREE.Group(), board = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.9, 0.16), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshLambertMaterial(i === 4 ? { map: nameTexture() } : { color: brand.board }))), logo = new THREE.Mesh(logoGeometry(0.16), assets.smooth); board.position.set(0.3, 3.85, 3.02); logo.scale.setScalar(1.7); logo.position.set(0.3, 4.5, 1.9); g.add(board); if (onRoof) g.add(logo); else { board.position.y = 2.98; board.scale.setScalar(0.74); } g.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = true; }); return g;
}
export const nameTexture = () => canvas(512, 144, c => { c.fillStyle = brand.board; c.fillRect(0, 0, 512, 144); c.fillStyle = brand.text; c.font = '700 84px "Helvetica Neue", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(brand.name, 256, 78, 480); }, false);
/** Paper bags, cups and boxes: the logo on the restaurant's red. */
export const packTexture = () => canvas(256, 256, c => { c.fillStyle = brand.board; c.fillRect(0, 0, 256, 256); drawLogo(c, 48, 44, 160); }, false);
