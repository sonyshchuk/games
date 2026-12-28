import * as THREE from 'three';
import type { LevelDef } from '../levels';
import type { Maze } from '../sim/maze';
const css = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** One painted picture for the whole floor of a level. */
export function groundTexture(L: LevelDef, m: Maze, pad: number) {
  const W = m.width + pad, H = m.depth + pad, S = 2048 / Math.max(W, H), c = document.createElement('canvas'); c.width = Math.round(W * S); c.height = Math.round(H * S);
  const g = c.getContext('2d')!, P = L.palette; let seed = L.id * 999; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  g.scale(S, S); g.fillStyle = css(P.ground); g.fillRect(0, 0, W, H);
  const blob = (x: number, z: number, r: number, col: string, a: number) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.ellipse(x, z, r, r * (0.6 + rnd() * 0.4), rnd() * 3, 0, 7); g.fill(); g.globalAlpha = 1; };
  if (L.outdoor) {
    for (let i = 0; i < 900; i++) blob(rnd() * W, rnd() * H, 0.4 + rnd() * 1.6, rnd() < 0.5 ? '#ffffff' : '#1c5a20', 0.05);
    g.translate(pad / 2, pad / 2); g.fillStyle = css(P.groundAlt); g.lineJoin = 'round';
    for (let r = 0; r < m.rows; r++) for (let q = 0; q < m.cols; q++) if (!m.solid(q, r)) { const e = m.rect(q, r), o = 0.32; g.beginPath(); g.roundRect(e.x0 + (q % 2 ? o : -o - 0.3), e.z0 + (r % 2 ? o : -o - 0.3), e.x1 - e.x0 + (q % 2 ? -2 * o : 2 * o + 0.6), e.z1 - e.z0 + (r % 2 ? -2 * o : 2 * o + 0.6), 0.7); g.fill(); }
    for (let i = 0; i < 1500; i++) { const x = rnd() * m.width, z = rnd() * m.depth; blob(x, z, 0.06 + rnd() * 0.12, rnd() < 0.5 ? '#ffffff' : '#7a5a30', 0.22); }
  } else if (L.id === 3) {
    for (let z = 0; z < H; z += 0.8) for (let x = -rnd() * 4; x < W; x += 4) { g.fillStyle = `hsl(28 55% ${58 + rnd() * 9}%)`; g.fillRect(x, z, 3.94, 0.75); }
    g.translate(pad / 2, pad / 2); const cols = ['#e87f8e', '#6fb7d6', '#f0c14f', '#8fc98a'];
    for (let r = 1; r < m.rows; r += 2) for (let q = 1; q < m.cols; q += 2) if (!m.solid(q, r) && rnd() < 0.3) { const p = m.pos(q, r), k = cols[Math.floor(rnd() * 4)]; g.fillStyle = k; g.beginPath(); g.roundRect(p.x - 1.7, p.z - 1.3, 3.4, 2.6, 0.5); g.fill(); g.strokeStyle = '#fff9'; g.lineWidth = 0.14; g.stroke(); g.beginPath(); g.roundRect(p.x - 1.35, p.z - 0.95, 2.7, 1.9, 0.35); g.stroke(); }
  } else {
    for (let z = 0; z < H; z += 1.4) for (let x = 0; x < W; x += 1.4) { g.fillStyle = (Math.round(x / 1.4) + Math.round(z / 1.4)) % 2 ? css(P.ground) : css(P.groundAlt); g.fillRect(x, z, 1.4, 1.4); }
    const rugs0 = L.school?.hall;
    const rugs = ['#ffb3a1', '#a5d8f3', '#b9e3a4', '#d5c1f2']; g.translate(pad / 2, pad / 2);
    if (rugs0) { // the hall: wooden boards and a red carpet to the stage
      const [c0, r0, c1, r1] = rugs0.map(x => x * 2 + 1), a = m.rect(c0, r0), b = m.rect(c1, r1); for (let z = a.z0 - 0.4; z < b.z1 + 0.4; z += 0.7) { g.fillStyle = `hsl(28 48% ${60 + rnd() * 8}%)`; g.fillRect(a.x0 - 0.4, z, b.x1 - a.x0 + 0.8, 0.66); }
      const p = m.pos((c0 + c1) / 2, r0); g.fillStyle = '#d8453a'; g.fillRect(p.x - 1.1, a.z0, 2.2, b.z1 - a.z0 + 1.2); g.strokeStyle = '#ffd98a'; g.lineWidth = 0.1; g.strokeRect(p.x - 0.95, a.z0, 1.9, b.z1 - a.z0 + 1.2);
    }
    m.rooms.forEach((room, i) => { // classrooms have their own bright floor, so a hiding place is easy to spot
      const e = [...room].map(k => m.rect(k % m.cols, Math.floor(k / m.cols))), x0 = Math.min(...e.map(r => r.x0)), z0 = Math.min(...e.map(r => r.z0)), x1 = Math.max(...e.map(r => r.x1)), z1 = Math.max(...e.map(r => r.z1));
      g.fillStyle = rugs[i % 4]; g.fillRect(x0 - 0.5, z0 - 0.5, x1 - x0 + 1, z1 - z0 + 1); g.strokeStyle = '#fffc'; g.lineWidth = 0.16; g.beginPath(); g.roundRect(x0 + 0.5, z0 + 0.5, x1 - x0 - 1, z1 - z0 - 1, 0.8); g.stroke();
      g.fillStyle = '#ffffffb0'; g.font = '900 2.4px ui-rounded, "Arial Rounded MT Bold", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      [...['ABC', '123', 'XYZ', '456'][i % 4]].forEach((ch, n) => { g.save(); g.translate((x0 + x1) / 2 + (n - 1) * 2.5, (z0 + z1) / 2 + (n % 2 ? 0.5 : -0.4)); g.rotate((n - 1) * 0.16); g.fillText(ch, 0, 0); g.restore(); });
    });
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
