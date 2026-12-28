import { CONFIG, type PigId } from './config';
export const angleDiff = (a: number, b: number) => { const d = (a - b) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
const QUARTER = Math.PI / 2, DEG = Math.PI / 180;
const snap = (yaw: number) => Math.round(yaw / QUARTER) * QUARTER;

/** What the steering needs to know about the walls around Solomiia. */
export interface Feeler {
  /** Can she run `metres` in this direction? */
  open(yaw: number, metres: number): boolean;
  /** Is there an opening in this direction just beside her, which the corner help will slide her into? */
  beside(yaw: number): boolean;
}
export const NO_WALLS: Feeler = { open: () => true, beside: () => false };

/**
 * Turns stick/keys into a world direction. `ref` is where "up" points, and the camera follows it.
 * Solomiia turns only while a side or down is pressed, never by herself.
 *  - up: straight ahead
 *  - up + side: keep turning for as long as it is held (a full circle if you like)
 *  - side: a quarter turn. With a wall there she runs on along it and takes the next opening on that side
 *  - down: turn round
 */
export class Steering {
  ref = 0; private mode: 'none' | 'up' | 'curve' | 'side' | 'back' = 'none';
  private t = 0; private base = 0; private goal = 0; private done = false; private ran = 9;
  reset(yaw: number) { this.ref = snap(yaw); this.mode = 'none'; this.ran = 9; }
  update(x: number, y: number, dt: number, feel: Feeler = NO_WALLS): { x: number; z: number } {
    const C = CONFIG.steer, len = Math.min(1, Math.hypot(x, y)); this.ran += dt;
    if (len < 0.2) { this.mode = 'none'; return { x: 0, z: 0 }; }
    const angle = Math.atan2(x, y), off = Math.abs(angle) / DEG; let mode: typeof this.mode = off < 16 ? 'up' : off < 68 ? 'curve' : off < 112 ? 'side' : 'back';
    // Letting go of two keys never happens at exactly the same moment: do not read that as a sharp turn.
    const wasCurve = this.mode === 'curve'; if (mode === 'side' && wasCurve && (this.t += dt) < 0.08) mode = 'curve'; else if (mode === 'curve') this.t = 0;
    const side = -Math.sign(angle) || 1; let yaw = this.ref;
    if (mode === 'curve') {
      this.ref += side * C.curve * DEG * Math.min(1, 0.35 + off / 60) * dt; this.ran = 0; yaw = this.ref;
    } else if (mode === 'up') { this.ran = 0; // straight on: letting go of a side key ends the turn at once
    } else {
      const goal = mode === 'back' ? Math.PI : side * QUARTER;
      if (this.mode !== mode || goal !== this.goal) { this.t = 0; this.goal = goal; this.base = snap(this.ref); this.done = false; if (this.ran > 0.3) this.ran = 9; else this.ran = 0; }
      this.t += dt; yaw = this.base + goal;
      if (mode === 'back') { if (this.t > 0.6) this.done = true; }
      else if (!this.done) {
        const wall = !feel.open(yaw, 0.35) && !feel.beside(yaw);
        if (feel.open(yaw, C.probe)) { if (this.t > 0.12) this.done = true; }
        else if (wall && this.ran < 9 && feel.open(this.base, 0.5)) { yaw = this.base; this.ran = 0; } // run on along the wall until it opens
        else if (wall && this.t > 0.5) this.done = true;
        else if (this.ran < 9) this.ran = 0;
      }
      if (this.done) this.ref = this.base + goal;
    }
    this.mode = mode; return { x: Math.sin(yaw) * len, z: Math.cos(yaw) * len };
  }
}

export class InputManager {
  x = 0; y = 0; touch = false; poop: PigId | null = null; onPause = () => {}; onFirst = () => {}; onTouch = () => {};
  private keys = new Set<string>(); private stickId: number | null = null; private sx = 0; private sy = 0; private origin = { x: 0, y: 0 };
  constructor(private zone: HTMLElement, private base: HTMLElement, private knob: HTMLElement, buttons: Record<PigId, HTMLElement>) {
    addEventListener('keydown', e => {
      this.onFirst();
      if (/^(Arrow|Space)/.test(e.code) && !(e.target as HTMLElement).closest?.('button')) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Digit1' || e.code === 'Numpad1') this.poop = 'capybara';
      if (e.code === 'Digit2' || e.code === 'Numpad2') this.poop = 'johnson';
      if (e.code === 'Escape') this.onPause();
    });
    // macOS sends no keyup for keys let go while Cmd is down, so forget them all then: no key may stay pressed by itself.
    addEventListener('keyup', e => { if (e.key === 'Meta') this.keys.clear(); else this.keys.delete(e.code); });
    addEventListener('blur', () => this.clear());
    addEventListener('pointerdown', e => { this.onFirst(); if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.onTouch(); } }, true);
    zone.addEventListener('pointerdown', e => {
      if (this.stickId !== null) return;
      this.stickId = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      this.origin = { x: e.clientX, y: e.clientY };
      const r = zone.getBoundingClientRect(); base.style.left = `${e.clientX - r.left}px`; base.style.top = `${e.clientY - r.top}px`; base.classList.add('on');
      this.moveStick(e);
    });
    zone.addEventListener('pointermove', e => { if (e.pointerId === this.stickId) this.moveStick(e); });
    const end = (e: PointerEvent) => { if (e.pointerId === this.stickId) this.releaseStick(); };
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
    for (const id of Object.keys(buttons) as PigId[]) buttons[id].addEventListener('pointerdown', e => { e.preventDefault(); this.poop = id; });
    for (const t of ['touchmove', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  }
  private moveStick(e: PointerEvent) {
    const R = 52, dx = e.clientX - this.origin.x, dy = e.clientY - this.origin.y, l = Math.hypot(dx, dy), k = Math.min(1, l / R) / (l || 1);
    this.sx = dx * k; this.sy = -dy * k; this.knob.style.transform = `translate(${dx * k * R}px,${dy * k * R}px)`;
  }
  private releaseStick() { this.stickId = null; this.sx = this.sy = 0; this.knob.style.transform = ''; this.base.classList.remove('on'); this.base.style.left = this.base.style.top = ''; }
  clear() { this.keys.clear(); this.poop = null; if (this.stickId !== null) this.releaseStick(); void this.zone; }
  read() {
    const k = (...c: string[]) => (c.some(x => this.keys.has(x)) ? 1 : 0);
    this.x = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA') + this.sx; this.y = k('ArrowUp', 'KeyW') - k('ArrowDown', 'KeyS') + this.sy;
    const poop = this.poop; this.poop = null; return { x: this.x, y: this.y, poop };
  }
}
