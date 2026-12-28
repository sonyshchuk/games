import type { Input as SimInput } from './sim/types';
/** Keyboard and touch. Whatever is not pressed right now does nothing: no direction is ever remembered. */
export class Input {
  private keys = new Set<string>(); private fingers = new Map<number, 'left' | 'right' | 'big'>(); private press = false; touch = false;
  onFirst = () => {}; onPause = () => {}; onHorn = () => {}; onTouch = () => {};
  constructor(pads: { left: HTMLElement; right: HTMLElement; big: HTMLElement }) {
    addEventListener('keydown', e => {
      this.onFirst(); const onButton = !!(e.target as HTMLElement).closest?.('button, a'); if (/^(Arrow|Space)/.test(e.code) && !onButton) e.preventDefault(); if (e.repeat) return;
      if (e.code === 'Escape') this.onPause(); if (e.code === 'KeyH') this.onHorn(); if (onButton && e.code === 'Space') return; this.keys.add(e.code); if (e.code === 'Space') this.press = true;
    });
    // macOS sends no keyup for keys let go while Cmd is down, so forget them all then: no key may stay pressed by itself.
    addEventListener('keyup', e => { if (e.key === 'Meta') this.keys.clear(); else this.keys.delete(e.code); });
    addEventListener('blur', () => this.clear()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.clear(); });
    addEventListener('pointerdown', e => { this.onFirst(); if (e.pointerType === 'touch' && !this.touch) { this.touch = true; this.onTouch(); } }, true);
    for (const id of ['left', 'right', 'big'] as const) pads[id].addEventListener('pointerdown', e => { e.preventDefault(); this.fingers.set(e.pointerId, id); pads[id].classList.add('down'); if (id === 'big') this.press = true; });
    const zone = pads.left.parentElement!; // a thumb may slide from one arrow to the other
    addEventListener('pointermove', e => { const now = this.fingers.get(e.pointerId); if (!now || now === 'big') return; const l = pads.left.getBoundingClientRect(), r = pads.right.getBoundingClientRect(), id = e.clientX < (l.right + r.left) / 2 ? 'left' : 'right'; if (id !== now) { this.fingers.set(e.pointerId, id); pads[now].classList.remove('down'); pads[id].classList.add('down'); } });
    const end = (e: PointerEvent) => { const id = this.fingers.get(e.pointerId); if (!id) return; this.fingers.delete(e.pointerId); if (![...this.fingers.values()].includes(id)) pads[id].classList.remove('down'); }; addEventListener('pointerup', end); addEventListener('pointercancel', end); void zone;
    this.pads = pads; for (const t of ['touchmove', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => { if (!(e.target as HTMLElement).closest?.('.scroll')) e.preventDefault(); }, { passive: false });
  }
  private pads: Record<'left' | 'right' | 'big', HTMLElement>;
  clear() { this.keys.clear(); this.fingers.clear(); this.press = false; for (const p of Object.values(this.pads)) p.classList.remove('down'); }
  read(): SimInput {
    const k = (...c: string[]) => c.some(x => this.keys.has(x)), f = [...this.fingers.values()], right = k('ArrowRight', 'KeyD') || f.includes('right'), left = k('ArrowLeft', 'KeyA') || f.includes('left'), press = this.press; this.press = false;
    return { dir: Number(right) - Number(left), press, held: k('Space') || f.includes('big') };
  }
}
