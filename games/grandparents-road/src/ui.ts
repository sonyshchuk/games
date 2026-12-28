import type { Drive, MiniId, Who } from './drives';
import { DRIVES } from './drives';
import { GARAGE, type ItemId } from './garage';
import { button, cakePicture, clockPicture, icon, itemPicture, MINI_HELP, momFace, portrait, star, towerPicture } from './icons';
import { STAR_TEXT } from './lines';
import { starCount, unlocked, type Save } from './save';
import type { DriveSim } from './sim/drive';
import type { BlockKind, Special } from './sim/types';

const el = (cls: string, html = '', tag = 'div') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
const btn = (act: string, ic: string, label: string, cls = '') => `<button type="button" data-act="${act}" class="${cls}" aria-label="${label}">${ic}${cls.includes('wide') ? `<span>${label}</span>` : ''}</button>`;
const special = (s: Special) => s === 'tower' ? towerPicture(5, 0) : s === 'cake' ? cakePicture(3, 0) : momFace(s === 'sleep' ? 0 : 10, s === 'sleep');
/** The interface: pictures first, few words. */
export class UI {
  root = document.createElement('div'); hud = el('hud'); private clock = el('clock'); private spec = el('spec'); private meter = el('meter'); private count = el('count'); private sign = el('sign'); private ribbon = el('ribbon', '<i></i><b></b>'); private screen = el('screen'); private left = el('bubble left'); private right = el('bubble right'); private wipeEl = el('wipe'); private caption = el('caption'); private helpEl = el('help'); private toastEl = el('toast'); skip = el('skip', icon('skip'), 'button') as HTMLButtonElement;
  pads = { left: el('pad pl', icon('left')), right: el('pad pr', icon('right')), big: el('big', '<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46"/></svg><div class="pic"></div>') }; pause = el('round pause', icon('pause'), 'button') as HTMLButtonElement; act: (a: string, v?: string) => void = () => {}; private memo: Record<string, string> = {}; private hide: Record<string, number> = {};
  constructor() {
    this.root.id = 'ui'; document.body.append(this.root); const pads = el('pads'); pads.append(this.pads.left, this.pads.right); this.pause.setAttribute('aria-label', 'Pause'); this.skip.setAttribute('aria-label', 'Skip'); this.hud.append(this.sign, this.clock, this.spec, this.meter, this.count, this.ribbon, pads, this.pads.big, this.pause); this.root.append(this.hud, this.left, this.right, this.helpEl, this.toastEl, this.caption, this.skip, this.screen, this.wipeEl, el('turn', `<div>${icon('phone')}</div>`)); this.hudOn(false); this.skip.hidden = true;
    this.root.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('[data-act]'); if (b) this.act(b.dataset.act!, b.dataset.v); }); this.pause.onclick = () => this.act('pause'); this.skip.onclick = () => this.act('skip');
    this.pads.big.setAttribute('role', 'button'); this.pads.big.setAttribute('aria-label', 'Solomiia helps');
  }
  private set(k: string, e: HTMLElement, html: string) { if (this.memo[k] !== html) { this.memo[k] = html; e.innerHTML = html; } }
  hudOn(on: boolean, mini = false) { this.hud.classList.toggle('on', on); this.hud.classList.toggle('mini', mini); }
  /** Everything the player sees while driving. */
  drive(w: DriveSim) {
    const k = Math.min(1, w.time / w.d.time), sleep = w.d.special === 'sleep'; this.set('clock', this.clock, clockPicture(w.d.clock, Math.round(k * 50) / 50) + `<small>${Math.ceil(w.time)}</small>`); this.clock.classList.toggle('hurry', w.time < 20);
    this.set('spec', this.spec, w.d.special === 'tower' ? towerPicture(w.jars, Math.round(w.lean * 12) / 12) : w.d.special === 'cake' ? cakePicture(w.cake, Math.round(w.lean * 12) / 12) : ''); this.set('meter', this.meter, momFace(Math.round(w.meter / 2) * 2, sleep, sleep ? undefined : Math.round((w.superT > 0 ? w.superT / w.C.hero.time * 100 : w.hero) / 2) * 2));
    const h = w.warn; if (h) this.set('sign', this.sign, `<span class="who">${sleep ? momFace(0, true) : portrait.mom}</span>` + (h.silly ? icon('butterfly') : h.dir < 0 ? icon('left') + icon('hole') : icon('hole') + icon('right'))); this.sign.className = `sign ${h ? 'on' : ''} ${!h || h.silly ? '' : h.dir < 0 ? 'l' : 'r'}`; this.meter.classList.toggle('shake', w.meter > 70); this.set('count', this.count, button() + `<b>${w.collected}</b>`);
    const st = w.nextStop, a = w.stopIndex ? w.d.stops[w.stopIndex - 1].s : 0, b = st ? st.s : w.d.length, p = Math.round(Math.max(0, Math.min(1, (w.s - a) / (b - a))) * 200) / 2; (this.ribbon.firstChild as HTMLElement).style.width = `${p}%`; (this.ribbon.lastChild as HTMLElement).style.left = `${p}%`;
    const job = w.job, bl = job === 'gadget' ? w.blocks.find(x => x.state !== 'gone' && x.s > w.s)?.kind as BlockKind : null, pic = bl ? icon(bl) : job === 'pig' ? icon(w.pigs.capybara ? 'capybara' : 'johnson') : icon(job); this.set('big', this.pads.big.querySelector('.pic')!, pic);
    this.pads.big.classList.toggle('rest', !w.ready); this.pads.big.classList.toggle('call', w.ready && job !== 'look'); this.pads.big.classList.toggle('now', w.ready && (job === 'bag' || job === 'super')); (this.pads.big.querySelector('circle') as SVGCircleElement).style.strokeDashoffset = String(289 * (w.ready ? 0 : w.superT > 0 ? 1 - w.superT / w.C.hero.time : w.rest / w.C.help.rest));
  }
  /** During a mini-game the big button shows a hand. */
  mini(id: MiniId, score: number) { const h = MINI_HELP[id].keys; this.pads.big.classList.remove('rest', 'call'); this.pads.big.style.visibility = h === 'move' ? 'hidden' : ''; this.set('big', this.pads.big.querySelector('.pic')!, id === 'goose' ? portrait.goose : id === 'tiptoe' ? icon('pause') : id === 'lullaby' ? icon('song') : HAND); (this.pads.big.querySelector('circle') as SVGCircleElement).style.strokeDashoffset = '0'; this.set('count', this.count, button() + `<b>+${Math.round(score * 15)}</b>`); }
  driving() { this.pads.big.style.visibility = ''; }
  /** A speech bubble beside the mirror, never over the road. Dad, Solomiia and the goose speak on the left, everybody else on the right. */
  say(who: Who, text: string, s = 2.6, small = false) { const right = who === 'mom' || !['dad', 'solomiia', 'goose'].includes(who), b = right ? this.right : this.left; b.innerHTML = `${portrait[who]}<p>${text}</p>`; b.classList.toggle('small', small); b.classList.add('on'); clearTimeout(this.hide[right ? 'r' : 'l']); this.hide[right ? 'r' : 'l'] = window.setTimeout(() => b.classList.remove('on'), s * 1000); }
  quiet() { this.left.classList.remove('on'); this.right.classList.remove('on'); }
  /** Big text at the bottom of a scene. */
  tell(who: Who | null, text: string) { this.caption.innerHTML = text ? `${who ? portrait[who] : ''}<p>${text}</p>` : ''; this.caption.classList.toggle('on', !!text); }
  help(html: string | null) { this.helpEl.classList.toggle('on', !!html); if (html) this.helpEl.innerHTML = html; }
  helpSteer(touch: boolean) { this.help(touch ? `<div class="keys"><span class="key round">${icon('left')}</span><span class="key round">${icon('right')}</span></div>` : `<div class="keys"><span class="key">${icon('left')}</span><span class="key">${icon('right')}</span></div>`); }
  helpButton(touch: boolean, pic = HAND) { this.help(`<div class="keys">${touch ? `<span class="key round big1">${pic}</span>` : '<span class="key space">SPACE</span>'}</div>`); }
  helpMini(id: MiniId, touch: boolean) { const h = MINI_HELP[id], keys = `<span class="key ${touch ? 'round' : ''}">${icon('left')}</span><span class="key ${touch ? 'round' : ''}">${icon('right')}</span>`, space = touch ? `<span class="key round big1">${HAND}</span>` : `<span class="key space ${h.keys === 'hold' ? 'long' : ''}">SPACE</span>`; this.help(`<div class="keys">${h.keys === 'move' ? keys : h.keys === 'both' || h.keys === 'freeze' ? keys + space : space}</div><p>${h.text}</p>`); }
  toast(html: string, s = 1.6) { this.toastEl.innerHTML = html; this.toastEl.classList.add('on'); clearTimeout(this.hide.t); this.hide.t = window.setTimeout(() => this.toastEl.classList.remove('on'), s * 1000); }
  /** Patches of cloth close over the picture; `then` runs while it is covered. */
  wipe(then: () => void, now = false) { if (now) { then(); return; } const w = this.wipeEl; w.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="--d:${((i % 8) + Math.floor(i / 8)) * 28}ms;--c:${['#e98a78', '#f3d873', '#8fca66', '#9bd3e4', '#f6efdb'][(i * 3 + Math.floor(i / 8)) % 5]}"></i>`).join(''); w.className = 'wipe in'; setTimeout(() => { then(); requestAnimationFrame(() => { w.className = 'wipe out'; }); setTimeout(() => { if (w.className === 'wipe out') { w.className = 'wipe'; w.innerHTML = ''; } }, 750); }, 620); }
  close() { this.screen.className = 'screen'; this.screen.innerHTML = ''; }
  get open() { return this.screen.classList.contains('on'); }
  private show(cls: string, html: string) { this.screen.className = `screen on ${cls}`; this.screen.innerHTML = html; this.screen.querySelector<HTMLElement>('.main')?.focus({ preventScroll: true }); }
  private corner(s: Save) { return `<div class="corner"><a href="../../index.html" aria-label="All games">${icon('games')}</a>${btn('mute', icon(s.muted ? 'mute' : 'sound'), 'Sound')}</div>`; }
  title(s: Save) { this.show('title', `${this.corner(s)}<h1><span>Are we</span> <span>there yet?</span></h1><div class="row">${btn('map', icon('play'), 'Play', 'go main')}${btn('garage', icon('garage'), 'Garage', 'side')}</div>`); }
  map(s: Save) {
    const next = DRIVES.find(d => !s.stars[d.id])?.id ?? 0, card = (d: Drive) => { const st = s.stars[d.id] ?? [false, false, false]; return `<button type="button" class="stop d${d.id} ${d.id === next ? 'main next' : ''}" data-act="drive" data-v="${d.id}"><span class="pic">${clockPicture(d.clock, 0.8)}${d.special === 'calm' ? '' : `<i>${special(d.special)}</i>`}</span><strong>${d.title}</strong><small>${d.from} &rarr; ${d.to}</small><span class="stars">${st.map(star).join('')}</span></button>`; };
    this.show('map', `<div class="bar">${btn('title', icon('back'), 'Back')}<span class="total">${star(true)}<b>${starCount(s)}</b>/12</span>${btn('garage', icon('garage'), 'Garage')}${btn('mute', icon(s.muted ? 'mute' : 'sound'), 'Sound')}${btn('wipe', icon('bin'), 'Delete all progress')}</div><div class="quilt scroll"><svg class="roads" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M4 30C22 6 34 50 52 26S84 14 97 30M4 76C22 54 36 96 54 72s28-8 43 6"/></svg>${DRIVES.map(card).join('')}</div>`);
  }
  ask(touchy: string) { this.show('ask', `<div class="card"><div class="bigpic">${icon('bin')}</div><p>${touchy}</p><div class="row">${btn('wipe-no', icon('no'), 'No', 'no main')}${btn('wipe-yes', icon('yes'), 'Yes', 'yes')}</div></div>`); }
  garage(s: Save, fresh: ItemId[] = []) { const n = starCount(s); this.show('garage', `<div class="bar">${btn('map', icon('back'), 'Back', 'main')}<span class="total">${star(true)}<b>${n}</b>/12</span></div><div class="shelf scroll">${GARAGE.map(g => { const on = unlocked(s, g.id); return `<button type="button" class="item ${on ? '' : 'locked'} ${s.worn.includes(g.id) ? 'worn' : ''} ${fresh.includes(g.id) ? 'fresh' : ''}" ${on ? `data-act="wear" data-v="${g.id}"` : 'disabled'} aria-label="${g.name}">${itemPicture[g.id]}${on ? '' : `<em>${star(true)}${g.stars}</em>`}</button>`; }).join('')}</div>`); }
  paused(s: Save) { this.show('ask', `<div class="card"><h2>Break time!</h2><div class="row">${btn('resume', icon('play'), 'Continue', 'go main')}</div><div class="row small">${btn('again', icon('again'), 'Start again')}${btn('map', icon('map'), 'Map')}${btn('mute', icon(s.muted ? 'mute' : 'sound'), 'Sound')}<a href="../../index.html" aria-label="All games">${icon('games')}</a></div></div>`); }
  results(d: Drive, st: [boolean, boolean, boolean], w: { got: number; total: number }, items: ItemId[], last: boolean) {
    const row = [[clockPicture(d.clock, 0.8), 'In time!'], [button(), `${w.got} / ${w.total}`], [special(d.special), STAR_TEXT[d.special]]];
    this.show('ask results', `<div class="card"><h2>We are there!</h2><div class="won">${row.map((r, i) => `<div class="${st[i] ? 'on' : ''}" style="--d:${0.3 + i * 0.45}s"><span class="s">${star(st[i])}</span><span class="p">${r[0]}</span><small>${r[1]}</small></div>`).join('')}</div>${items.length ? `<div class="new">${icon('gift')}${items.map(i => `<span>${itemPicture[i]}</span>`).join('')}</div>` : ''}<div class="row">${btn('again', icon('again'), 'Again')}${last ? btn('map', icon('map'), 'Map', 'go main') : btn('next', icon('play'), 'Next', 'go main')}${items.length ? btn('garage', icon('garage'), 'Garage', 'call') : last ? '' : btn('map', icon('map'), 'Map')}</div></div>`);
  }
  late(d: Drive, who: Who, text: string) { this.show('ask late', `<div class="card"><div class="face">${portrait[who]}<span>${clockPicture(d.clock, 0)}</span></div><p>${text}</p><div class="row">${btn('map', icon('map'), 'Map')}${btn('retry', icon('again'), 'Try again', 'go main')}</div></div>`); }
  loading(k: number) { this.show('load', `<div class="spool"><i style="width:${Math.round(k * 100)}%"></i></div>`); }
}
export const HAND = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 34V12a5 5 0 0 1 10 0v16l3-2a4 4 0 0 1 7 2l2-1a4 4 0 0 1 6 4v12c0 10-7 17-17 17-8 0-12-3-16-9l-9-14c-3-5 4-9 8-5z" fill="#ffe3c8" stroke="#6b3d1f" stroke-width="3.5" stroke-linejoin="round"/></svg>';
