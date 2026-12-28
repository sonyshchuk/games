/** Car-sick guinea pigs: a bump turns them green, they lean out of the window, and a moment later they feel fine again. Seconds. */
export const SICK = { green: 0.45, out: 0.35, puke: 1.3, back: 0.4, better: 0.5, /** Johnson is always a little later */ later: 0.3 };
const ease = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
export class Queasy {
  /** seconds of being sick; null = fine */ t: number | null = null;
  /** Green, and waiting for what happens: the bag or the window. */ private hold = false; /** into Mom's bag instead of out of the window */ bag = false; private wait = 0;
  static get length() { return SICK.green + SICK.out + SICK.puke + SICK.back + SICK.better; }
  /** Another bump while one is already sick changes nothing: no endless puking. */
  bump(hold = false) { if (this.t !== null) return false; this.t = 0; this.wait = 0; this.bag = false; this.hold = hold; return true; }
  release(bag: boolean, wait = 0) { if (!this.hold) return; this.hold = false; this.bag = bag; this.wait = wait; }
  well() { this.t = null; }
  step(dt: number) {
    if (this.t === null) return; if (this.hold) { this.t = Math.min(SICK.green, this.t + dt); return; } if (this.wait > 0) { this.wait -= dt; return; }
    if ((this.t += dt) >= Queasy.length) this.t = null;
  }
  /** 0..1 how green the face is */
  get green() { if (this.t === null) return 0; const end = Queasy.length - SICK.better; return ease(this.t / SICK.green) * (1 - ease((this.t - end) / SICK.better)); }
  /** 0..1 how far out of the window */
  get out() { if (this.t === null) return 0; const a = SICK.green, b = a + SICK.out + SICK.puke; return ease((this.t - a) / SICK.out) * (1 - ease((this.t - b) / SICK.back)); }
  get puking() { const a = SICK.green + SICK.out; return this.t !== null && this.t >= a && this.t < a + SICK.puke; }
}
