/**
 * The burger restaurant at the second stop of drive 1. One switch changes the sign, the building and every package:
 *   'mcdonalds'  the real name and golden arches, as the owner of this project asked
 *   'macdack'    our own parody: an M made of two ducks' necks
 */
export type BrandId = 'mcdonalds' | 'macdack';
export const BRAND = 'mcdonalds' as BrandId;
export interface Brand { name: string; board: string; logo: string; text: string; /** thick lines from bottom to top and down again: [x, y] in a box one unit high, and the width of the line */ lines: { points: [number, number][]; from: number; to: number }[]; ducks: boolean }
const arch = (s: number): [number, number][] => Array.from({ length: 25 }, (_, i) => { const a = Math.PI * i / 24; return [s * (0.27 - 0.25 * Math.cos(a)), 0.98 * Math.sin(a) ** 0.62]; });
const neck = (s: number): [number, number][] => Array.from({ length: 21 }, (_, i) => { const t = i / 20; return t < 0.5 ? [s * (0.03 + 0.2 * Math.sin(t * Math.PI) ** 2), 0.25 + 1.1 * t] : [s * (0.23 + 0.32 * Math.sin((t - 0.5) * Math.PI)), 0.8 - 1.5 * (t - 0.5) ** 1.6]; });
const BRANDS: Record<BrandId, Brand> = {
  mcdonalds: { name: "McDonald's", board: '#da291c', logo: '#ffc72c', text: '#ffffff', lines: [{ points: arch(-1), from: 0.1, to: 0.1 }, { points: arch(1), from: 0.1, to: 0.1 }], ducks: false },
  macdack: { name: 'MacDack', board: '#d8352c', logo: '#ffc928', text: '#ffffff', lines: [{ points: neck(-1), from: 0.13, to: 0.13 }, { points: neck(1), from: 0.13, to: 0.13 }], ducks: true },
};
export const brand = BRANDS[BRAND];
/** Draws the logo into a square of this size. */
export function drawLogo(c: CanvasRenderingContext2D, x: number, y: number, size: number, color = brand.logo) {
  const X = (v: number) => x + size / 2 + v * size * 0.86, Y = (v: number) => y + size * 0.94 - v * size * 0.86; c.save(); c.strokeStyle = c.fillStyle = color; c.lineCap = 'butt'; c.lineJoin = 'round'; c.lineWidth = size * 0.86 * brand.lines[0].from;
  for (const l of brand.lines) { c.beginPath(); l.points.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); c.stroke(); }
  if (brand.ducks) for (const s of [-1, 1]) { c.fillStyle = color; c.beginPath(); c.arc(X(s * 0.3), Y(0.84), size * 0.12, 0, 7); c.fill(); c.fillStyle = '#ff8a1f'; c.beginPath(); c.moveTo(X(s * 0.4), Y(0.92)); c.lineTo(X(s * 0.62), Y(0.8)); c.lineTo(X(s * 0.4), Y(0.76)); c.fill(); c.fillStyle = '#22181a'; c.beginPath(); c.arc(X(s * 0.33), Y(0.88), size * 0.025, 0, 7); c.fill(); }
  c.restore();
}
