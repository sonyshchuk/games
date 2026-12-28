import * as THREE from 'three';
import { Audio } from './audio';
import { ChaseCamera, MomCamera } from './camera';
import { CONFIG, PIGS } from './config';
import { InputManager, Steering } from './input';
import { LEVELS, type OutfitId } from './levels';
import { feeler } from './sim/player';
import { afterWin, loadSave, resetSave, storeSave, toggleWorn } from './save';
import { carryOf, createWorld, step, timeScale } from './sim/game';
import { dist, Maze } from './sim/maze';
import type { GameEvent, World } from './sim/types';
import { UI } from './ui/ui';
import { Assets } from './view/assets';
import { Cast } from './view/cast';
import { Mess, Particles } from './view/effects';
import { fadeUniforms } from './view/fade';
import { Stage, type Scene } from './view/stage';
import { makeIcons } from './view/thumbs';
import { HallView } from './view/hall';
import { KidsView } from './view/kids';
import { WorldView } from './view/world';

type Mode = 'loading' | 'menu' | 'play' | 'pause' | 'ending' | 'done';
/** What Mom says. Speech bubbles only, no voices. */
const LINES = {
  gasp: ['Oh no!', 'What is THAT?', 'Oh, pigs...', 'Not here!'],
  clean: ['I JUST mopped this maze!', 'Where are my gloves?', 'How can so much come out?', 'Pigs! We talked about this!', 'Do not step in it!', 'It is... still warm.', 'Five-second break. Then I run.'],
  after: ['All clean. NOW...', 'Sparkling! Where is she?', 'Done. Solomiia!'], phone: ['Hello? Yes! No! Really?'], chat: ['Oh, hi! How are you?'], near: ['Got you!', 'Come here, you!'], alert: ['I HEARD that duck!'],
  show: ['Wow! Is that... me?', 'Oh! How lovely!', 'So many colours!', 'You lost a tooth? Great!'], bump: ['Oops! Excuse me!', 'Careful, kids!', 'No running! ...Oh, wait.'], hide: ['Hmm? Where did she go?', 'Solomiia? Hello-o?', 'Not in the lockers...'], spotted: ['There you are!', 'Aha! Home time!'],
  dad: ['Oh! Has it started?', 'Ooh, front row!', 'Is that our girl? ...Sorry!'], tiptoe: ['Shh... tiptoe...', 'Sorry! Excuse me! Sorry!'],
};
/** What the schoolmates say. */
const KIDS = { five: ['High five!', 'I got this!', 'Go, go, go!', 'Leave her to me!'], show: ['Look at my drawing!', 'I drew a cat!', 'Guess what!', 'I lost a tooth!'], back: ['Here, thanks!', 'I kept it safe!'] };
export class App {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); chase = new ChaseCamera(); timer = new THREE.Timer(); assets = new Assets(); audio = new Audio();
  save = loadSave(); mode: Mode = 'loading'; world: World | null = null; view: WorldView | null = null; ui: UI; input: InputManager; steer = new Steering(); cast!: Cast; fx = new Particles(); mess: Mess | null = null; stage: Stage | null = null;
  kids: KidsView | null = null; hall: HallView | null = null; private told = false; t = 0; stats = { fps: 60 }; momCam = new MomCamera(); private mirror = false; private lineAt: Record<string, number> = {}; private hug = 0; private hints = { run: 0, snack: 0, poop: 0, gap: 0 }; private skippable = false;
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap; this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.ui = new UI({ play: n => this.start(n), levels: () => this.menu('levels'), title: () => this.menu('title'), wardrobe: () => this.menu('wardrobe'), resume: () => this.resume(), pause: () => this.pause(),
      mute: () => { this.save.muted = !this.save.muted; storeSave(this.save); this.audio.setMuted(this.save.muted); this.ui.setMuted(this.save.muted); }, wear: o => this.wear(o), skip: () => this.finishEnding(), reset: () => this.reset(), askReset: () => this.ui.askReset(this.save), click: () => { this.audio.unlock(); this.audio.click(); } });
    this.input = new InputManager(document.querySelector('#stickzone')!, document.querySelector('#stick')!, document.querySelector('#knob')!, { capybara: document.querySelector('#b-capybara')!, johnson: document.querySelector('#b-johnson')! });
    this.input.onPause = () => { if (this.mode === 'play') this.pause(); else if (this.mode === 'pause') this.resume(); }; this.input.onTouch = () => document.body.classList.add('touch');
    if (matchMedia('(pointer: coarse)').matches) { this.input.touch = true; document.body.classList.add('touch'); }
    this.audio.setMuted(this.save.muted); for (const e of ['pointerdown', 'pointerup', 'keydown'] as const) addEventListener(e, () => this.audio.unlock(), { capture: true });
    this.timer.connect(document); const resize = () => { this.renderer.setSize(innerWidth, innerHeight, false); this.chase.resize(innerWidth, innerHeight); if (this.mode === 'play' && matchMedia('(orientation:portrait) and (max-width:820px)').matches) this.pause(); }; addEventListener('resize', resize); resize();
    document.addEventListener('visibilitychange', () => { this.audio.hidden(document.hidden); if (document.hidden && this.mode === 'play') this.pause(); });
    void this.boot();
  }
  private async boot() {
    await this.assets.load(p => this.ui.loading(0.05 + p * 0.85)); this.cast = new Cast(this.assets); this.ui.icons = makeIcons(this.assets, this.cast); this.cast.reset(); this.cast.dress(this.save.worn);
    for (const a of this.cast.all) this.scene.add(a.root); this.scene.add(this.fx.mesh); this.menu('title'); await this.renderer.compileAsync(this.scene, this.chase.cam); this.ui.loading(1); this.renderer.setAnimationLoop(() => this.frame());
  }
  private build(n: number) {
    if (this.view?.level.id === n && this.mess) { this.mess.dispose(); this.scene.remove(this.mess.group); this.view.dispose(this.scene); } else { this.view?.dispose(this.scene); if (this.mess) { this.mess.dispose(); this.scene.remove(this.mess.group); } }
    if (this.stage) { this.stage.clear(); this.scene.remove(this.stage.group); }
    const l = LEVELS[n - 1], maze = this.world?.level.id === n ? this.world.maze : new Maze(l.map); this.view = new WorldView(l, maze, this.assets, this.scene); this.mess = new Mess(this.assets); this.scene.add(this.mess.group);
    this.stage = new Stage(this.assets, this.cast, l, maze, this.fx, this.audio, (s, secs, at) => this.ui.say(s, secs, () => at)); this.scene.add(this.stage.group);
  }
  private dropKids() { if (this.kids) this.scene.remove(this.kids.group); this.kids = null; if (this.hall) { this.scene.remove(this.hall.group); this.hall.film.dad.root.visible = false; this.hall = null; } }
  private dadSay(...a: string[]) { const d = this.world!.school!.hall.dad; this.ui.say(a[Math.floor(Math.random() * a.length)], 2.4, () => new THREE.Vector3(d.x, 2.0, d.z), 'dad'); }
  private kidSay(kind: keyof typeof KIDS, k: { pos: { x: number; z: number } }, secs = 2) { const a = KIDS[kind]; this.ui.say(a[Math.floor(Math.random() * a.length)], secs, () => new THREE.Vector3(k.pos.x, 1.35, k.pos.z), 'kid'); }
  private show(kind: Scene) { this.dropKids(); this.mirror = false; this.ui.mirror(false); this.ui.hint(''); this.audio.hold(false); this.stage!.start(kind); fadeUniforms.uFade.value = 0; this.view!.hideItems(); this.mess!.group.visible = false; }
  menu(which: 'title' | 'levels' | 'wardrobe') {
    const n = Math.min(this.save.unlocked, LEVELS.length), kind: Scene = which === 'wardrobe' ? 'wardrobe' : 'menu'; this.world = null;
    if (this.mode !== 'menu' || this.view?.level.id !== n) { this.build(n); this.mode = 'menu'; this.cast.reset(); this.show(kind); } else if (this.stage!.kind !== kind) this.show(kind);
    this.ui.hudOn(false); this.ui[which](this.save); this.audio.startMusic(0);
  }
  wear(o: OutfitId) { this.save.worn = toggleWorn(this.save.worn, o); storeSave(this.save); this.cast.dress(this.save.worn); this.ui.wardrobe(this.save); }
  reset() { this.save = resetSave(this.save); this.cast.dress([]); this.menu('title'); }
  start(n: number) {
    // Caught in the long school level: whatever is packed stays packed.
    const before = this.world; this.dropKids(); this.world = createWorld(LEVELS[n - 1], before?.status === 'caught' && before.level.id === n ? carryOf(before) : null); this.build(n); this.told = false; const w = this.world; this.cast.reset(); this.cast.dress(this.save.worn); this.cast.snap(w); fadeUniforms.uFade.value = 1;
    const yaw = Math.atan2(w.player.dir.x, w.player.dir.z); this.steer.reset(yaw); this.chase.snap(w.player.pos, yaw); this.input.clear(); this.hug = 0; this.mirror = false; this.lineAt = {};
    this.hints = { run: 0, snack: 0, poop: 0, gap: 0 }; this.ui.close(); this.ui.resetHud(this.input.touch); this.ui.hudOn(true); this.mode = 'play'; this.audio.startMusic(n); this.audio.hold(false); this.say(w.level.line, 3); if (w.school) { this.kids = new KidsView(this.assets, w); this.scene.add(this.kids.group); this.hall = new HallView(this.assets, this.cast.dad); this.scene.add(this.hall.group); }
  }
  say(text: string, secs = 2.2) { this.ui.say(text, secs, () => { const m = this.cast.a.mom.root.position; return new THREE.Vector3(m.x, 2, m.z); }); }
  private line(kind: keyof typeof LINES, secs = 2.4) { const a = LINES[kind], i = this.lineAt[kind] ?? Math.floor(Math.random() * a.length); this.lineAt[kind] = i + 1; this.say(a[i % a.length], secs); }
  pause() { if (this.mode !== 'play' || this.hug > 0) return; this.mode = 'pause'; this.input.clear(); this.audio.hold(true); this.ui.paused(this.save, this.world!.level.id); }
  resume() { if (this.mode !== 'pause') return; this.ui.close(); this.mode = 'play'; this.audio.hold(false); }
  private ending(kind: Scene) { this.mode = 'ending'; this.skippable = false; this.ui.hudOn(false); this.ui.ending(this.save); this.show(kind); }
  finishEnding() { if (this.mode !== 'ending' || this.stage!.t < CONFIG.caughtSkip) return; const w = this.world!; this.mode = 'done'; if (w.status === 'caught') this.ui.caught(this.save, w.level.id); else this.ui.won(this.save, w.level.id, w.missionDone, w.level.outfit); }
  private event(e: GameEvent) {
    const w = this.world!, p = w.player.pos, A = this.audio;
    switch (e.type) {
      case 'won': this.save = afterWin(this.save, w.level.id, w.missionDone); storeSave(this.save); this.cast.dress(this.save.worn); A.win(); this.ending(w.level.id === LEVELS.length ? 'finale' : 'win'); break;
      case 'caught': this.hug = 0.75; this.mirror = false; this.ui.mirror(false); this.ui.hudOn(false); A.stopMusic(); A.caught(); break;
      case 'poop': if (e.poop.pig === 'capybara') A.plop(); else A.pellets(); this.chase.bump(e.poop.pig === 'capybara' ? 0.35 : 0.15); this.fx.burst(e.poop.pos, 0.2, 12, [0xc9e08a, 0xe4f2b8], { speed: 1.1, size: 0.12, fall: 1.2, life: 1 }); this.hints.poop = 9; break;
      case 'gasp': A.gasp(); this.line('gasp', 1.4); break;
      case 'cleanStart': this.line('clean', 3.4); break; case 'cleanEnd': this.line('after', 1.8); break;
      case 'nearStart': A.near(); A.hold(true); this.line('near', 1.6); break;
      case 'nearEnd': A.hold(false); if (e.escaped) { A.phew(); this.cast.giggle(1.6); } break;
      case 'slow': A.slip(e.item.kind === 'gum'); this.cast.slip(); this.fx.burst(p, 0.15, 12, e.item.kind === 'gum' ? [0xff6fb5, 0xff9fd0] : [0x63bdf2, 0xbfe8ff], { speed: 1.8 }); break;
      case 'missionDone': A.star(); if (w.school) this.ui.banner('All packed!'); this.cast.triumph(2.4); this.fx.burst(p, 1, 36, [0xffcf3f, 0xffffff, 0xff6fb5], { speed: 2.6, size: 0.06, life: 1.2 }); break;
      case 'refill': A.boost(); for (const q of e.pigs) this.fx.burst(w.pigs[q].pos, 0.4, 14, [0xffcf3f, 0xffffff, 0x7ccf5a], { speed: 1.6, size: 0.06 }); break;
      case 'ring': if (this.view!.itemModel(e.item) === 'phone') A.phone(); else A.chat(); break;
      case 'distract': { const phone = this.view!.itemModel(e.item) === 'phone'; if (phone) A.phone(); else A.chat(); this.line(phone ? 'phone' : 'chat', 3.6); break; }
      case 'bell': A.bell(); this.ui.banner(e.phase === 'break' ? 'Break time!' : 'Back to class!', true); break;
      case 'five': A.five(); this.cast.giggle(1); this.fx.burst({ x: (p.x + e.kid.pos.x) / 2, z: (p.z + e.kid.pos.z) / 2 }, 0.9, 16, [0xffcf3f, 0xffffff, 0xff6fb5], { speed: 1.8, size: 0.06 }); this.kidSay('five', e.kid, 1.6); break;
      case 'show': A.chat(); this.kidSay('show', e.kid, 3); this.line('show', 3.4); break; case 'bump': this.line('bump', 1.6); break;
      case 'hide': this.line('hide', 2.6); if (!this.told) { this.told = true; this.ui.banner('Safe! The clock waits.'); } break; case 'spotted': this.line('spotted', 1.8); break;
      case 'show-on': A.applause(false); A.shutter(); this.ui.banner('Showtime!'); break;
      case 'show-off': A.applause(); this.hall!.film.applaud(); this.dadSay('Bravo!', 'That is my girl!', 'Best show ever!'); for (let q = -2; q <= 2; q++) this.fx.burst({ x: p.x + q * 1.3, z: p.z + 0.5 }, 1.6, 12, [0xff8a1f, 0xff8a1f, 0x7ccf5a, 0xffcf3f], { speed: 2.4, size: 0.09, fall: 5, life: 1.3 }); break;
      case 'dad': A.chat(); this.dadSay('Shh! I am filming!', 'Honey, look! Our girl!', 'Wait, this is the best part!'); this.line('dad', 3); break; case 'tiptoe': this.line('tiptoe', 2); break;
      case 'alert': A.duck(); this.line('alert', 2); break; case 'yarn': A.boost(); break;
      case 'pick': {
        const k = e.item.kind; if (k === 'snack') A.crunch(); else if (k === 'ice' || k === 'wheels') A.boost(); else if (e.item.mission === 'duck') A.duck(); else A.pick();
        if (e.item.onKid !== undefined) this.kidSay('back', w.school!.kids[e.item.onKid]);
        this.cast.giggle(); this.fx.burst(e.item.pos, 0.5, 14, k === 'snack' ? [0xff8a1f, 0x7ccf5a] : [0xffcf3f, 0xffffff, 0x9be4ff], { speed: 1.8, size: 0.06 }); break;
      }
    }
  }
  /** Level 1 teaches with pictures: run, feed, poop, crawl. Each hint shows once, for a few seconds. */
  private teach(w: World, dt: number) {
    if (w.level.id !== 1) return; const h = this.hints, p = w.player.pos, near = (d: number, kind: string) => w.items.some(i => i.kind === kind && !i.taken && dist(i.pos, p) < d); let key: keyof typeof h | '' = '';
    if (h.run < 3) key = 'run'; else if (h.poop < 4.5 && w.mom.state === 'chase' && PIGS.some(q => w.pigs[q].loaded) && dist(w.mom.pos, p) < 8) key = 'poop'; else if (h.snack < 3 && near(9, 'snack')) key = 'snack';
    else if (h.gap < 3 && this.view!.kid.some(g => dist(g, p) < 6)) key = 'gap';
    if (w.near.active) key = ''; if (key) h[key] += key === 'run' && Math.hypot(w.player.vel.x, w.player.vel.z) < 1 ? dt * 0.4 : dt; this.ui.hint(key);
  }
  frame() {
    this.timer.update(); const dt = Math.min(0.05, this.timer.getDelta()); this.t += dt; if (dt) this.stats.fps += (1 / dt - this.stats.fps) * 0.05; this.audio.update(); this.tick(dt); this.draw();
  }
  /** Main picture, then Mom's mirror in the corner (it reuses the shadows). */
  draw() {
    const r = this.renderer, v = this.view; r.info.autoReset = false; r.info.reset(); r.render(this.scene, this.chase.cam); if (!this.mirror || !v || !this.world) return;
    const box = this.ui.mirrorBox(), m = this.cast.a.mom.root, u = fadeUniforms.uHero.value, H = r.domElement.clientHeight; const keep = u.clone(), c = this.momCam.cam;
    u.set(m.position.x, 0.9, m.position.z).applyMatrix4(c.matrixWorldInverse); v.cull(c, m.rotation.y + Math.PI + 0.42, 12); r.shadowMap.autoUpdate = false; r.setScissorTest(true); r.setScissor(box.x, H - box.y - box.h, box.w, box.h); r.setViewport(box.x, H - box.y - box.h, box.w, box.h);
    r.render(this.scene, c); r.setScissorTest(false); r.setViewport(0, 0, r.domElement.clientWidth, H); r.shadowMap.autoUpdate = true; u.copy(keep); v.cull(this.chase.cam, this.chase.viewYaw, 36); // the next picture may come without a tick (pause), so put the walls back now
  }
  /** One step of everything except drawing. */
  tick(dt: number) {
    const w = this.world, v = this.view, cam = this.chase.cam; if (!v) return;
    if (this.mode === 'menu' || this.mode === 'ending' || this.mode === 'done') {
      this.stage!.update(dt, cam); this.fx.update(dt); v.update(this.stage!.focus, cam, 0, true); cam.updateMatrixWorld(); this.ui.updateBubbles(cam);
      if (this.mode === 'ending') { if (!this.skippable && this.stage!.t >= CONFIG.caughtSkip) { this.skippable = true; this.ui.skippable(); } if (this.stage!.t >= this.stage!.length) this.finishEnding(); } return;
    }
    if (!w || this.mode !== 'play') return;
    if (this.hug > 0) { // the pounce itself, before the ending scene
      this.hug -= dt; const { solomiia: s, mom: m } = this.cast.a; s.setFace('caught'); s.ears = 'droopy'; s.play('Caught', { fade: 0.08 }); m.setFace('laugh'); m.play('Lunge', { once: true, fade: 0.08 });
      const a = Math.atan2(s.root.position.x - m.root.position.x, s.root.position.z - m.root.position.z), d = dist(w.mom.pos, w.player.pos); m.root.rotation.y = a; if (d > 0.62) { m.root.position.x += Math.sin(a) * dt * 1.2; m.root.position.z += Math.cos(a) * dt * 1.2; } for (const x of this.cast.all) x.update(dt); this.fx.update(dt); if (this.hug <= 0) this.ending('caught'); return;
    }
    const i = this.input.read(), move = this.steer.update(i.x, i.y, dt, feeler(w)); step(w, dt, { move, poop: i.poop }); for (const e of w.events.splice(0)) this.event(e); if (this.mode !== 'play') return;
    const g = dt * timeScale(w); this.chase.update(w.player.pos, this.steer.ref, dt, w.near.active); this.cast.update(w, g, dt, this.chase.viewYaw, this.fx, this.audio); this.mess!.update(w, g); this.fx.update(g); this.kids?.update(w, g, this.t, cam.position, this.chase.viewYaw);
    const h = w.school?.hall; this.hall?.update(w, g, this.t, cam.position, this.chase.viewYaw); fadeUniforms.uFade.value = h?.show ? 0 : 1; if (h?.show) { // the picture on Dad's phone: nothing dissolves here
      cam.position.set(h.dad.x + 0.25 + Math.sin(this.t * 1.1) * 0.04, 1.62 + Math.sin(this.t * 1.7) * 0.03, h.dad.z - 0.75); cam.lookAt(h.spot.x, 1.12, h.spot.z - 0.2); this.chase.viewYaw = Math.PI;
    }
    v.update(w.player.pos, cam, this.chase.viewYaw); v.updateItems(w, this.t); cam.updateMatrixWorld(); fadeUniforms.uHero.value.set(w.player.pos.x, 0.75, w.player.pos.z).applyMatrix4(cam.matrixWorldInverse); this.teach(w, dt);
    const busy = w.mom.state !== 'chase' || w.mom.breath > 0, gap = dist(w.mom.pos, w.player.pos), seen = this.ui.onScreen(new THREE.Vector3(w.mom.pos.x, 1.1, w.mom.pos.z), cam), mm = this.cast.a.mom.root; this.mirror = !w.near.active && !w.finish && !h?.show && w.mom.delay <= 0 && (busy || (gap < (this.mirror ? 10 : 8) && !seen));
    this.momCam.update(mm.position, mm.rotation.y, w.mom.state === 'cleaning', dt, this.mirror); this.ui.mirror(this.mirror); this.ui.updateHud(w, cam); this.ui.updateBubbles(cam);
  }
}
