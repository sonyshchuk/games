import './style.css';
import * as THREE from 'three';
import { CONFIG, PIGS } from '../config';
import { LEVELS, type OutfitId } from '../levels';
import { hasProgress, type Save } from '../save';
import { dist } from '../sim/maze';
import { roundness } from '../sim/pigs';
import type { World } from '../sim/types';
import { SVG } from './icons';

export type Icons = Record<string, string>;
export interface Actions { play(n: number): void; levels(): void; title(): void; wardrobe(): void; resume(): void; pause(): void; mute(): void; wear(o: OutfitId): void; skip(): void; click(): void; reset(): void; askReset(): void }
const el = (html: string) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild as HTMLElement; };
const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;

/** The start page with all games. */
const HUB = '../../index.html', hubButton = (place: string) => `<a class="round ${place}" href="${HUB}" aria-label="All games">${SVG.games}</a>`;

export class UI {
  root = $('#ui'); hud: HTMLElement; screen: HTMLElement | null = null; icons: Icons = {};
  private bubbles: { node: HTMLElement; until: number; at: () => THREE.Vector3 }[] = [];
  private v = new THREE.Vector3(); private hintKey = ''; private missionSig = '';
  constructor(act: Actions) {
    this.hud = el(`<div id="hud" class="hide"><div id="vig"></div><div id="stickzone"><div id="stick"><div id="knob"></div></div></div>
      <div id="mission"></div><div id="mirror"></div><div id="timer"><i></i><span></span></div>
      <div class="arrow" id="a-mission"><div class="pt"></div><div class="ic"></div></div><div class="arrow" id="a-mom"><div class="pt"></div><div class="ic"></div></div>
      <div id="hint"></div><div id="banner"></div><div id="rec"><i></i><b>REC</b><span></span></div><div id="neartime"><b></b></div>
      <button class="pigbtn" id="b-capybara" aria-label="Capybara poop"><div class="face"></div><kbd>1</kbd></button><button class="pigbtn" id="b-johnson" aria-label="Johnson poop"><div class="face"></div><kbd>2</kbd></button>
      <div id="corner"><button class="round" data-mute aria-label="Sound"></button><button class="round" id="pause" aria-label="Pause">${SVG.pause}</button></div></div>`);
    this.root.append(this.hud, el(`<div id="turn">${SVG.turn}<b>Turn your phone!</b></div>`), el('<div id="load"><div><b></b></div></div>'));
    $('#pause').onclick = () => act.pause();
    this.root.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return; b.blur(); act.click();
      if (b.dataset.mute !== undefined) act.mute();
      const a = b.dataset.act; if (!a) return;
      if (a === 'play') act.play(+b.dataset.n!); else if (a === 'wear') act.wear(b.dataset.o as OutfitId); else (act as unknown as Record<string, () => void>)[a]();
    });
  }
  loading(p: number) { const l = $('#load'); if (p >= 1) l.classList.add('hide'); else { l.classList.remove('hide'); l.querySelector('b')!.style.width = `${p * 100}%`; } }
  setMuted(m: boolean) { document.querySelectorAll('[data-mute]').forEach(b => { b.innerHTML = m ? SVG.mute : SVG.sound; }); }
  icon(k: string) { return this.icons[k] ? `url(${this.icons[k]})` : 'none'; }
  private show(html: string, save: Save) { this.screen?.remove(); this.screen = el(html); this.root.insertBefore(this.screen, $('#turn')); this.setMuted(save.muted); }
  close() { this.screen?.remove(); this.screen = null; }
  hudOn(on: boolean) { this.hud.classList.toggle('hide', !on); if (!on) { this.hud.classList.remove('near', 'one', 'show'); this.bubbles.forEach(b => b.node.remove()); this.bubbles = []; } }
  title(s: Save) {
    this.show(`<div class="screen title">${hubButton('back')}<h1>5 more minutes,<em>pleeease!</em></h1><div class="row"><button class="big wake" data-act="play" data-n="${s.unlocked}">${SVG.play} Play</button>
      <button class="big soft" data-act="levels" aria-label="Levels">${SVG.star.replace('<svg', '<svg')}</button><button class="big soft" data-act="wardrobe" aria-label="Outfits">${SVG.hat}</button><button class="round" data-mute aria-label="Sound"></button></div></div>`, s);
  }
  levels(s: Save) {
    this.show(`<div class="screen"><button class="round back" data-act="title" aria-label="Back">${SVG.back}</button>${hasProgress(s) ? `<button class="round corner" data-act="askReset" aria-label="Start from scratch">${SVG.trash}</button>` : ''}<h2>Where to?</h2><div class="levels">${LEVELS.map(l =>
      `<button class="lv" data-act="play" data-n="${l.id}" style="--c:${l.palette.tint}"><div class="pic" style="background-image:${this.icon('level' + l.id)}"></div><span class="n">${l.id}</span>${s.stars.includes(l.id) ? `<span class="star">${SVG.star}</span>` : ''}${l.name}</button>`).join('')}</div></div>`, s);
  }
  /** Asks first, because stars and outfits cannot be brought back. */
  askReset(s: Save) {
    this.show(`<div class="screen dim"><h2>Start from scratch?</h2><p class="note">All stars and outfits will be gone.</p><div class="row"><button class="big soft" data-act="levels">Keep them</button><button class="big stop" data-act="reset">${SVG.trash} Start over</button></div></div>`, s);
  }
  wardrobe(s: Save) {
    this.show(`<div class="screen wardrobe"><button class="round back" data-act="title" aria-label="Back">${SVG.back}</button><div class="fits">${LEVELS.map(l => {
      const has = s.outfits.includes(l.outfit);
      return `<button class="fit ${has ? '' : 'locked'} ${has && s.worn.includes(l.outfit) ? 'on' : ''}" aria-label="${l.outfit}" ${has ? `data-act="wear" data-o="${l.outfit}" style="background-image:${this.icon(l.outfit)}"` : 'disabled'}>${has ? '' : SVG.lock}</button>`;
    }).join('')}</div></div>`, s);
  }
  paused(s: Save, n: number) {
    this.show(`<div class="screen dim"><button class="big wake" data-act="resume">${SVG.play} Play</button><div class="row"><button class="big soft" data-act="play" data-n="${n}" aria-label="Restart">${SVG.again}</button><button class="big soft" data-act="levels" aria-label="Levels">${SVG.star}</button><button class="round" data-mute aria-label="Sound"></button></div><a class="big soft exit" href="${HUB}">${SVG.games} Exit</a></div>`, s);
  }
  ending(s: Save) { this.show('<div class="screen ending"></div>', s); }
  skippable() { if (this.screen && !$('#skip')) this.screen.append(el(`<button class="round" id="skip" data-act="skip" aria-label="Skip">${SVG.play}</button>`)); }
  caught(s: Save, n: number) { this.show(`<div class="screen result"><button class="big wake" data-act="play" data-n="${n}">5 more minutes, pleeease!</button><button class="round back" data-act="levels" aria-label="Levels">${SVG.home}</button>${hubButton('corner')}</div>`, s); }
  won(s: Save, n: number, mission: boolean, outfit: OutfitId) {
    this.show(`<div class="screen result">${hubButton('corner')}<h2>You did it!</h2>${mission ? `<div class="row"><div class="starbig">${SVG.star}</div><div class="prize" style="background-image:${this.icon(outfit)}"></div></div>` : ''}
      <div class="row"><button class="big soft" data-act="play" data-n="${n}" aria-label="Again">${SVG.again}</button>${n < LEVELS.length ? `<button class="big wake" data-act="play" data-n="${n + 1}">${SVG.play} Next</button>` : `<button class="big wake" data-act="levels">${SVG.star}</button>`}</div></div>`, s);
    for (let i = 0; i < 40; i++) { const c = el('<i class="confetti"></i>'); c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 90% 60%);animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random()}s`; this.screen!.append(c); }
  }
  say(text: string, secs: number, at: () => THREE.Vector3, key = 'mom') {
    this.bubbles = this.bubbles.filter(b => { if (b.node.dataset.k !== key) return true; b.node.remove(); return false; });
    const node = el('<div class="bubble"></div>'); node.textContent = text; node.dataset.k = key; this.root.insertBefore(node, $('#turn'));
    this.bubbles.push({ node, until: performance.now() + secs * 1000, at }); requestAnimationFrame(() => node.classList.add('on'));
  }
  updateBubbles(cam: THREE.Camera) {
    const W = innerWidth, H = innerHeight, now = performance.now(), box = this.mirrorOn ? $('#mirror').getBoundingClientRect() : null;
    // Mom speaks next to the mirror: anybody else's words go below hers.
    const clearOf = (y: number, x: number, h: number) => (box && x < box.right + 380 && y + h > box.top && y < box.top + box.height * 0.42 + 34 ? box.top + box.height * 0.42 + 40 : y);
    this.bubbles = this.bubbles.filter(b => { if (now < b.until) return true; b.node.remove(); return false; });
    for (const b of this.bubbles) {
      const w = b.node.offsetWidth, h = b.node.offsetHeight; const beside = this.mirrorOn && b.node.dataset.k === 'mom'; b.node.classList.toggle('side', beside);
      if (beside) { const r = $('#mirror').getBoundingClientRect(); b.node.style.transform = `translate(${r.right + 14}px,${r.top + r.height * 0.42 - h / 2}px)`; continue; }
      const p = this.project(b.at(), cam);
      if (b.node.dataset.k !== 'mom' && (p.behind || p.y > H - 40 || p.y < 0)) { // a friend talking to Mom behind us: under Mom's own words, next to the mirror
        const r = $('#mirror').getBoundingClientRect(); b.node.style.visibility = this.mirrorOn ? '' : 'hidden'; b.node.style.transform = `translate(${r.right + 14}px,${r.top + r.height * 0.42 + 34}px)`; continue;
      }
      b.node.style.visibility = '';
      if (p.behind || p.y > H + 60) { b.node.style.transform = `translate(${Math.max(12, W / 2 - 130 - w / 2)}px,${H - 118 - h}px)`; continue; } // she is behind us: speak from her arrow
      const x = Math.max(12, Math.min(W - w - 12, p.x - w / 2)), y = clearOf(Math.max(70, Math.min(H * 0.72 - h, p.y - h - 18)), x, h); b.node.style.transform = `translate(${x}px,${y}px)`;
    }
  }
  onScreen(at: THREE.Vector3, cam: THREE.Camera) { const p = this.project(at, cam); return !p.behind && p.x > 30 && p.x < innerWidth - 30 && p.y > 30 && p.y < innerHeight - 40; }
  private mirrorOn = false;
  mirror(on: boolean) { if (on === this.mirrorOn) return; this.mirrorOn = on; $('#mirror').classList.toggle('on', on); }
  /** The inside of the mirror frame, in page pixels. */
  mirrorBox() { const e = $('#mirror'), r = e.getBoundingClientRect(), b = e.clientLeft; return { x: r.left + b, y: r.top + b, w: r.width - 2 * b, h: r.height - 2 * b }; }
  private project(p: THREE.Vector3, cam: THREE.Camera) {
    const v = this.v.copy(p).applyMatrix4(cam.matrixWorldInverse), behind = v.z > -0.1; if (behind) v.z = -0.1;
    v.applyMatrix4(cam.projectionMatrix); return { x: (v.x + 1) / 2 * innerWidth, y: behind ? innerHeight * 3 : (1 - v.y) / 2 * innerHeight, behind };
  }
  private arrow(node: HTMLElement, at: THREE.Vector3, cam: THREE.Camera, floatOver: boolean) {
    const W = innerWidth, H = innerHeight, p = this.project(at, cam), m = 48;
    const on = !p.behind && p.x > m && p.x < W - m && p.y > m + 30 && p.y < H - m;
    if (on && !floatOver) { node.classList.add('hide'); return; }
    node.classList.remove('hide');
    let x = p.x, y = p.y, a: number;
    if (on) { y = Math.max(Math.abs(x - W / 2) < 120 || x < 420 ? 112 : 60, y - 50 + Math.sin(performance.now() / 180) * 6); a = Math.PI; }
    else {
      const cx = W / 2, cy = H / 2, dx = p.x - cx, dy = p.y - cy, k = Math.min((W / 2 - m - 12) / Math.abs(dx || 1), (H / 2 - m - 22) / Math.abs(dy || 1));
      x = cx + dx * k; y = cy + dy * k; a = Math.atan2(dx, -dy); if (!floatOver && dy * k > H * 0.3 && Math.abs(x - cx) < 130) x = cx - 130; // beside the pigs, not on top of them
    }
    node.style.transform = `translate(${x}px,${y}px)`; (node.firstElementChild as HTMLElement).style.transform = `rotate(${a}rad)`;
  }
  updateHud(w: World, cam: THREE.Camera) {
    const t = $('#timer'), s = Math.ceil(w.time); t.lastElementChild!.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    (t.firstElementChild as HTMLElement).style.setProperty('--p', `${w.time / w.level.time * 100}%`); t.classList.toggle('low', w.time < 10); t.classList.toggle('safe', w.safe);
    const show = w.school?.hall.show ?? 0; this.hud.classList.toggle('show', show > 0); if (show) $('#rec').lastElementChild!.textContent = `0:${String(Math.floor(CONFIG.school.show - show)).padStart(2, '0')}`;
    const items = w.items.filter(i => i.kind === 'mission'), sig = `${w.level.id}|${items.map(i => +i.taken).join('')}|${this.icon(items[0].mission! + 0).length}`;
    if (sig !== this.missionSig) { this.missionSig = sig; $('#mission').classList.toggle('many', items.length > 5); $('#mission').innerHTML = items.map(i => `<div class="slot ${i.taken ? 'got' : ''}" style="background-image:${this.icon(i.mission! + i.variant)}"></div>`).join(''); }
    for (const id of PIGS) {
      const b = $('#b-' + id), g = w.pigs[id], r = Math.round(roundness(w, id) * 2); b.classList.toggle('empty', !g.loaded); b.classList.toggle('eat', g.eating > 0.9);
      const img = this.icon(g.loaded ? `${id}${r}` : `${id}Empty`), f = b.firstElementChild as HTMLElement; if (f.dataset.i !== `${g.loaded}${r}`) { f.dataset.i = `${g.loaded}${r}`; f.style.backgroundImage = img; }
    }
    this.hud.classList.toggle('near', w.near.active); this.hud.classList.toggle('one', PIGS.filter(p => w.pigs[p].loaded).length === 1);
    if (w.near.active) ($('#neartime').firstElementChild as HTMLElement).style.width = `${w.near.left / CONFIG.near.window * 100}%`;
    const next = items.filter(i => !i.taken).sort((a, b) => dist(a.pos, w.player.pos) - dist(b.pos, w.player.pos))[0], am = $('#a-mission');
    if (next && !w.near.active) { this.arrow(am, new THREE.Vector3(next.pos.x, 0.8, next.pos.z), cam, true); (am.lastElementChild as HTMLElement).style.backgroundImage = this.icon(next.mission! + next.variant); } else am.classList.add('hide');
    const mm = $('#a-mom'), d = dist(w.mom.pos, w.player.pos); if (this.mirrorOn) mm.classList.add('hide'); else this.arrow(mm, new THREE.Vector3(w.mom.pos.x, 1, w.mom.pos.z), cam, false);
    mm.classList.toggle('close', d < 7); (mm.lastElementChild as HTMLElement).style.backgroundImage = this.icon('mom');
  }
  /** Big news for a moment: the bell, a safe place, everything packed. */
  banner(text: string, bell = false) { const b = $('#banner'); b.innerHTML = bell ? SVG.bell : ''; b.append(text); b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
  hint(key: string) {
    if (key === this.hintKey) return; this.hintKey = key; const h = $('#hint'), touch = document.body.classList.contains('touch'), img = (k: string) => `<img alt="" src="${this.icons[k] ?? ''}">`;
    h.classList.toggle('on', !!key); if (!key) return;
    h.innerHTML = key === 'run' ? (touch ? '<div class="stickpic"></div>' : '<div class="keys"><span>▲</span><span>◀</span><span>▼</span><span>▶</span></div>') + '<b>→</b>' + img('girl')
      : key === 'poop' ? `${touch ? '' : '<span class="key">1</span>'}${img('capybara1')}<b>→</b>${img('poop')}<b>→</b>${img('momClean')}` : key === 'snack' ? `${img('snack0')}<b>→</b>${img('capybara0')}<b>→</b>${img('capybara2')}` : key === 'gap' ? `${img('gap')}<b>→</b>${img('girl')}<b>✓</b>${img('mom')}<b>✗</b>` : '';
  }
  resetHud(touch: boolean) { document.body.classList.toggle('touch', touch); this.missionSig = ''; $('#banner').classList.remove('on'); document.querySelectorAll<HTMLElement>('.pigbtn .face').forEach(f => { f.dataset.i = ''; }); this.hint(''); }
}
