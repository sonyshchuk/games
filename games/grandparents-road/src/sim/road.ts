/** The road is one long curve. Everything on it has a distance along it (s) and a place across it (x, to the right). */
export interface Spot { x: number; z: number; /** direction of travel: 0 looks along +z */ yaw: number }
export class Road {
  private pts: Spot[] = [];
  constructor(readonly length: number, seed: number) {
    let x = 0, z = 0; const end = length + 260;
    for (let s = -60; s <= end; s++) {
      // gentle bends only (never tighter than about 150 m), straight at the start and at the finish
      const k = Math.min(1, Math.max(0, s / 60)) * Math.min(1, Math.max(0, (length + 40 - s) / 60)), yaw = k * (0.42 * Math.sin(s / 97 + seed) + 0.20 * Math.sin(s / 41 + seed * 2.3)) ;
      this.pts.push({ x, z, yaw }); x += Math.sin(yaw); z += Math.cos(yaw);
    }
  }
  at(s: number, x = 0): Spot {
    const f = Math.max(0, Math.min(this.pts.length - 1.001, s + 60)), i = Math.floor(f), k = f - i, a = this.pts[i], b = this.pts[i + 1], yaw = a.yaw + (b.yaw - a.yaw) * k;
    // looking along +z, right is -x
    return { x: a.x + (b.x - a.x) * k - Math.cos(yaw) * x, z: a.z + (b.z - a.z) * k + Math.sin(yaw) * x, yaw };
  }
}
