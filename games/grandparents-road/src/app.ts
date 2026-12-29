import * as THREE from 'three';
import { Audio } from './audio';
import { DRIVES, type Drive, type Who } from './drives';
import type { ItemId } from './garage';
import { icon } from './icons';
import { Input } from './input';
import { ASLEEP, BAGGED, CAUGHT, CRUNCH, DAD_BUMP, BUBBLE, INTRO, LATE, MOM, Once, OVER, POP, SICK_LINES, SNACK, TRICKED, WHISPER } from './lines';
import { afterDrive, hasProgress, loadSave, resetSave, storeSave, toggleItem } from './save';
import { DriveSim } from './sim/drive';
import { makeMini, type Mini } from './sim/mini';
import type { BlockKind, Ev, Input as SimInput } from './sim/types';
import { UI } from './ui';
import { Assets } from './view/assets';
import { CABIN, Car } from './view/car';
import { Effects } from './view/effects';
import { damp, lerp, Lights, LOOKS, smooth } from './view/gfx';
import { show, type Show } from './view/minis';
import { arrival, everybodyIn, finale, garageScene, titleScene, visit, type Scene } from './view/scenes';
import { Stage } from './view/stage';
import { Things } from './view/things';
import { World } from './view/world';

type Mode = 'load' | 'title' | 'map' | 'garage' | 'intro' | 'drive' | 'pull-in' | 'mini' | 'late' | 'scene' | 'results';
const V3 = THREE.Vector3, STILL: SimInput = { dir: 0, press: false, held: false };
export class App {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(50, 16 / 9, 0.2, 260); ui = new UI(); audio = new Audio(); input: Input; assets = new Assets(); save = loadSave(); mode: Mode = 'load'; paused = false; /** tests drive the clock themselves */ frozen = false; t = 0;
  private lights: Lights; fx = new Effects(); car!: Car; stage!: Stage; w: DriveSim | null = null; world: World | null = null; things: Things | null = null; drive: Drive = DRIVES[0]; mini: Mini | null = null; private show: Show | null = null; private scn: (Scene & { dive?(): void }) | null = null; private after: (() => void) | null = null; private timer = new THREE.Timer(); phone = matchMedia('(pointer: coarse)').matches; private frameNo = 0;
  private mirrorCam = new THREE.PerspectiveCamera(27, 3.3, 0.05, 30); private rt: THREE.WebGLRenderTarget; private mirrorScene = new THREE.Scene(); private mirrorOrtho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 2); private mirrorQuad: THREE.Mesh; private frameQuad: THREE.Mesh; stats = { calls: 0, tris: 0, fps: 60 };
  private camAt = new V3(); private camTo = new V3(); private modeT = 0; private hopT = 0; private once = { calm: new Once(), dad: new Once(), sleep: new Once(), whisper: new Once(), sick: new Once(), jobs: new Once() }; private nextLine = 6; private spoken = 0; private momBusy = 0; private kidBusy = 0; private gadget: { kind: BlockKind; o: THREE.Object3D; t: number } | null = null; private ended = 0; private floury = false; private sneeze = 0; private fresh: ItemId[] = []; private cakeT = 0; private buttonsRow = 0; private introT = 0; private introI = -1; private helpT = 0; private tidyEnd = 3; private momOut: { t: number } | null = null; private combo = 0;
  constructor() {
    const canvas = document.querySelector<HTMLCanvasElement>('#gl')!; this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.phone ? 1.75 : 2)); this.renderer.shadowMap.enabled = true; this.renderer.info.autoReset = false;
    this.lights = new Lights(this.scene, this.phone ? 1024 : 2048, 19); for (const l of [this.lights.hemi, this.lights.sun]) l.layers.enable(CABIN); this.mirrorCam.layers.set(CABIN); this.scene.add(this.fx.group); this.input = new Input(this.ui.pads);
    this.rt = new THREE.WebGLRenderTarget(this.phone ? 640 : 1152, this.phone ? 194 : 348, { samples: 4 }); this.rt.texture.colorSpace = THREE.NoColorSpace;
    const round = (w: number, h: number, r: number) => { const s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h); return new THREE.ShapeGeometry(s, 12); };
    const g = round(1, 0.3, 0.12), p = g.getAttribute('position'), uv = g.getAttribute('uv'); for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / 2, p.getY(i) / 0.6 + 0.5); // flipped left to right, like a real mirror
    this.frameQuad = new THREE.Mesh(round(1.035, 0.338, 0.15), new THREE.MeshBasicMaterial({ color: 0x3b3546, depthTest: false })); this.mirrorQuad = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.rt.texture, depthTest: false })); this.frameQuad.renderOrder = 1; this.mirrorQuad.renderOrder = 2; this.mirrorScene.add(this.frameQuad, this.mirrorQuad);
    this.ui.act = (a, v) => this.act(a, v); this.input.onFirst = () => this.audio.unlock(); this.input.onPause = () => this.act(this.paused ? 'resume' : 'pause'); this.input.onHorn = () => this.horn(); this.input.onTouch = () => document.body.classList.add('touch'); if (this.phone) document.body.classList.add('touch');
    canvas.addEventListener('pointerdown', e => this.tapCar(e)); addEventListener('resize', () => this.resize()); this.resize(); document.addEventListener('visibilitychange', () => { this.audio.hidden(document.hidden); if (document.hidden && !this.frozen && (this.mode === 'drive' || this.mode === 'mini')) this.pause(true); }); this.audio.setMuted(this.save.muted); this.timer.connect(document);
  }
  async start() {
    this.ui.loading(0); await this.assets.load(k => this.ui.loading(k)); this.car = new Car(this.assets); this.car.onPuke = (at, out, dt) => this.puke(at, out, dt); this.car.dress(this.save.worn); this.stage = new Stage(this.assets, this.audio, this.car, this.phone ? 1024 : 2048); this.scene.add(this.car.root); this.title(); this.resize(); this.renderer.setAnimationLoop(() => this.frame());
  }
  resize() { const w = innerWidth, h = innerHeight; this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.stage) { this.stage.cam.aspect = w / h; this.stage.cam.updateProjectionMatrix(); }
    const mw = 0.45, mh = Math.min(0.24, mw * (w / h) * 0.302), a = mw, b = mh; this.mirrorQuad.scale.set(a, b / 0.3, 1); this.frameQuad.scale.copy(this.mirrorQuad.scale); const y = 1 - b - 0.05; this.mirrorQuad.position.set(0, y, -0.5); this.frameQuad.position.set(0, y, -0.6); this.mirrorCam.aspect = (a * w) / (b * h); this.mirrorCam.updateProjectionMatrix(); }
  frame() {
    this.timer.update(); const dt = Math.min(this.timer.getDelta(), 0.05); this.stats.fps += (1 / Math.max(this.timer.getDelta(), 1e-3) - this.stats.fps) * 0.05; if (!this.paused) { this.t += dt; this.tick(dt); } else this.audio.engine(-1, false); this.audio.update(); this.draw();
  }
  // ---- menus
  act(a: string, v?: string) {
    this.audio.unlock(); if (a !== 'skip') this.audio.click();
    if (a === 'pause' && (this.mode === 'drive' || this.mode === 'mini' || this.mode === 'intro') && !this.paused) this.pause(true); if (a === 'resume') this.pause(false);
    if (a === 'mute') { this.save.muted = !this.save.muted; this.audio.setMuted(this.save.muted); this.store(); if (this.paused) this.ui.paused(this.save); else if (this.mode === 'title') this.ui.title(this.save); else this.ui.map(this.save); }
    if (a === 'title') this.title(); if (a === 'map') { if (this.mode === 'title') { this.scn?.dive?.(); this.ui.close(); this.mode = 'map'; window.setTimeout(() => this.ui.wipe(() => this.map()), 700); } else this.ui.wipe(() => this.map()); }
    if (a === 'garage') this.ui.wipe(() => this.garage()); if (a === 'wear') { this.save.worn = toggleItem(this.save.worn, v as ItemId); this.store(); this.car.dress(this.save.worn); this.car.bump(1.4); if (v!.startsWith('horn')) this.horn(); this.ui.garage(this.save, this.fresh); }
    if (a === 'drive') this.ui.wipe(() => this.begin(Number(v))); if (a === 'again') this.ui.wipe(() => this.begin(this.drive.id)); if (a === 'next') this.ui.wipe(() => this.begin(Math.min(DRIVES.length, this.drive.id + 1)));
    if (a === 'retry') this.ui.wipe(() => { this.w!.retry(); this.car.well(); this.mode = 'drive'; this.modeT = 0; this.ui.close(); this.ui.hudOn(true); this.snapCam(); this.input.clear(); this.audio.startMusic(this.drive.id); }); if (a === 'skip') { this.input.clear(); if (this.mode === 'intro') this.go(); else if (this.mode === 'scene' && this.scn) this.endScene(); }
    if (a === 'wipe') { if (hasProgress(this.save)) this.ui.ask('Delete all stars and prizes?'); else this.ui.map(this.save); } if (a === 'wipe-no') this.ui.map(this.save); if (a === 'wipe-yes') { this.save = resetSave(this.save); this.car.dress([]); this.ui.map(this.save); }
  }
  private store() { storeSave(this.save); }
  pause(on: boolean) { if (this.paused === on) return; this.paused = on; this.audio.hold(on); this.input.clear(); if (on) this.ui.paused(this.save); else this.ui.close(); }
  private leave() { this.paused = false; this.audio.hold(false); this.audio.engine(-1, false); this.ui.close(); this.ui.quiet(); this.ui.tell(null, ''); this.ui.help(null); this.ui.hudOn(false); this.ui.skip.hidden = true; this.things?.dispose(); this.world?.dispose(); this.things = null; this.world = null; this.w = null; this.mini = null; this.show = null; this.scn = null; this.fx.clear(); this.dropGadget(); this.resetCar(); }
  private resetCar() { const c = this.car; c.root.scale.setScalar(1); c.root.position.y = 0; everybodyIn(this.stage); c.load('bags'); c.guest('goose', false); c.guest('liza', false); c.guest('coco', false); c.fly(0); c.cake.root.visible = false; c.night(false); c.sit(); this.flour(false); for (const a of Object.values(c.family)) { a.setFace(''); a.glance = null; a.hold('hand', null); } }
  title() { this.leave(); this.mode = 'title'; this.scn = titleScene(this.stage); this.ui.title(this.save); this.audio.startMusic(0); }
  map() { this.leave(); this.mode = 'map'; this.scn = titleScene(this.stage); this.ui.map(this.save); this.audio.startMusic(0); }
  garage() { this.leave(); this.mode = 'garage'; this.scn = garageScene(this.stage); this.car.dress(this.save.worn); this.ui.garage(this.save, this.fresh); this.audio.startMusic(0); }
  // ---- one drive
  begin(n: number) {
    this.leave(); this.drive = DRIVES[n - 1]; const d = this.drive; this.w = new DriveSim(d); this.world = new World(d, this.w.road, this.assets); this.world.apply(this.scene); this.things = new Things(this.w, this.world, this.assets); this.scene.add(this.things.group, this.car.root); this.lights.set(d.fabric); this.car.night(d.fabric === 'night'); this.car.load(d.special === 'tower' ? 'jars' : 'bags'); this.car.cake.root.visible = d.special === 'cake'; this.car.cake.set(3); if (d.special === 'sleep') this.car.guest('liza', true); if (d.special === 'trust') this.car.guest('coco', true)!.play('Idle');
    this.mode = 'intro'; this.introT = 0; this.introI = -1; this.modeT = 0; this.ended = 0; this.spoken = 0; this.nextLine = 7; this.momBusy = this.kidBusy = this.sneeze = this.hopT = 0; this.momOut = null; for (const o of Object.values(this.once)) o.reset(); this.ui.skip.hidden = false; this.audio.stopMusic(); if (n % 2) this.audio.phone(); this.snapCam(); this.pose(0); this.things.update(0);
  }
  private go() { this.mode = 'drive'; this.modeT = 0; this.ui.skip.hidden = true; this.ui.tell(null, ''); this.ui.hudOn(true); this.ui.driving(); this.audio.startMusic(this.drive.id); this.audio.horn(this.hornKind()); if (!this.save.seen.includes('steer')) { this.ui.helpSteer(this.input.touch); this.helpT = 5; } }
  private hornKind() { return this.save.worn.find(i => i.startsWith('horn')); }
  horn() { if (this.mode === 'load') return; this.audio.horn(this.hornKind()); if (this.drive.special === 'sleep' && this.mode === 'drive' && this.w) this.w.meter = Math.min(99, this.w.meter + 8); }
  private tapCar(e: PointerEvent) { if (this.mode !== 'drive' && this.mode !== 'garage' && this.mode !== 'title') return; const cam = this.mode === 'drive' ? this.cam : this.stage.cam, p = this.car.root.getWorldPosition(new V3()).add(new V3(0, 0.9 * this.car.root.scale.x, 0)).project(cam); if (Math.hypot((p.x - (e.clientX / innerWidth * 2 - 1)) * cam.aspect, p.y - (1 - e.clientY / innerHeight * 2)) < 0.42) { this.horn(); this.car.bump(0.6); } }
  tick(dt: number) {
    this.modeT += dt; this.fx.update(dt, this.cam);
    if (this.mode === 'intro') this.intro(dt); else if (this.mode === 'drive') this.driving(dt); else if (this.mode === 'pull-in') this.pullIn(dt); else if (this.mode === 'mini') this.playMini(dt); else if (this.mode === 'late') { this.car.update(dt, 0, 0, this.w); this.chase(dt); } else if (this.scn) { this.scn.update(dt); this.stage.update(dt); this.audio.engine(-1, false); if (this.mode === 'scene' && (this.ended += dt) >= this.scn.len) this.endScene(); }
    if (this.helpT > 0 && (this.helpT -= dt) <= 0) this.ui.help(null);
  }
  private intro(dt: number) {
    const L = INTRO[this.drive.id]; this.introT += dt; const i = Math.floor((this.introT - 0.7) / 2.2); if (i !== this.introI && i >= 0) { this.introI = i; if (i >= L.length) { this.go(); return; } this.ui.tell(L[i].who, L[i].text); this.audio.mumble(L[i].who, L[i].text, this.drive.id === 4); this.act_(L[i].who, L[i].text); }
    this.pose(dt); this.audio.engine(0, false, this.drive.id === 4); const p = this.w!.road.at(0), a = -0.75 - this.introT * 0.05, d = 8.2; this.camTo.set(p.x, 1.3, p.z); this.camAt.set(p.x + Math.sin(p.yaw + PI2 + a) * -d, 2.5, p.z + Math.cos(p.yaw + PI2 + a) * -d); this.cam.position.lerp(this.camAt, this.introT < 0.1 ? 1 : damp(dt, 3)); this.cam.lookAt(this.camTo); this.world!.update(dt, 0, this.cam.position, Math.atan2(this.camTo.x - this.cam.position.x, this.camTo.z - this.cam.position.z)); this.things!.update(dt);
  }
  /** Speaking moves the face a little. */
  private act_(who: Who, text: string) { if (who === 'dad') { this.car.family.dad.setFace(/!/.test(text) ? 'laugh' : 'wow'); window.setTimeout(() => this.car.family.dad.setFace(''), 900); } if (who === 'solomiia') { this.car.family.solomiia.setFace('giggle'); window.setTimeout(() => this.car.family.solomiia.setFace(''), 900); } }
  say(who: Who, text: string, s?: number) { const soft = this.drive.special === 'sleep'; this.ui.say(who, text, s, soft); this.audio.mumble(who, text, soft); this.act_(who, text); }
  private driving(dt: number) {
    const w = this.w!, i = this.input.read(), slow = this.hopT > 0; if (slow) this.hopT -= dt; w.clock = !slow; w.step(slow ? dt * 0.36 : dt, slow ? STILL : i); if ((i.dir || i.press) && !this.save.seen.includes('steer') && i.dir) { this.save.seen.push('steer'); this.store(); this.helpT = 1.2; }
    for (const e of w.events) this.event(e); if (this.mode !== 'drive') return; this.runSoon(dt); this.lines(dt); this.faces(dt); this.pose(slow ? dt * 0.36 : dt); this.world!.update(dt, w.s, this.cam.position); this.things!.update(slow ? dt * 0.36 : dt); this.gadgets(dt); this.audio.engine(w.v, w.rumbling, this.drive.id === 4); slow ? this.sideView(dt) : this.chase(dt); this.ui.drive(w);
    if (w.ready && w.job !== 'look' && !this.save.seen.includes('button') && this.helpT <= 0) { this.ui.helpButton(this.input.touch); this.helpT = 3; } if (i.press && !this.save.seen.includes('button') && w.events.some(e => e.type === 'job' && e.job !== 'look')) { this.save.seen.push('button'); this.store(); this.helpT = 0.01; }
    if (w.slowed > 0.8 && Math.random() < 0.5) this.dust(1);
  }
  private dust(n: number) { const p = this.w!.road.at(this.w!.s - 1.6, this.w!.x); this.fx.emit('puff', new V3(p.x, 0.25, p.z), n, { size: 0.22, up: 0.8, speed: 0.8, life: 0.7, spread: 1.5, grow: 1, color: LOOKS[this.drive.fabric].cloud }); }
  private event(e: Ev) {
    const w = this.w!, A = this.audio, f = this.car.family, sleep = this.drive.special === 'sleep', carAt = () => { const p = w.road.at(w.s, w.x); return new V3(p.x, 2.1, p.z); };
    if (e.type === 'hit') { A.bump(true); this.car.bump(e.kind === 'pothole' ? 1.4 : 1); this.dust(6); f.capybara.play('Bounce', { restart: true }); f.johnson.play('Squeak', { restart: true }); A.squeal(1.1); if (sleep) { const l = this.once.whisper.pick(WHISPER); if (l) this.say('dad', l, 1.6); } else if (Math.random() < 0.7) { const l = this.once.calm.pick(MOM.hit); if (l) this.mom(l); } else { const l = this.once.dad.pick(DAD_BUMP); if (l) this.say('dad', l); } }
    if (e.type === 'squeeze' && !sleep) { const l = this.once.calm.pick(MOM.squeeze); if (l) this.mom(l); }
    if (e.type === 'button') { this.combo = this.modeT - this.buttonsRow < 1.4 ? this.combo + 1 : 0; this.buttonsRow = this.modeT; A.button(this.combo); this.fx.emit('star', carAt().setY(1.7), 3, { color: 0xffd23f, size: 0.11, up: 2, fall: 3 }); }
    if (e.type === 'hop') { A.boing(); this.car.bump(0.8); f.solomiia.play('Cheer', { restart: true }); f.solomiia.setFace('giggle'); this.kidBusy = 1.6; if (e.big) { this.hopT = 1.5; if (!sleep) { f.mom.play('Panic'); f.mom.setFace('shocked'); this.momBusy = 1.8; } } }
    if (e.type === 'balloon') { A.catchIt(e.n); this.fx.emit('star', carAt().setY(2.9), 8, { color: [0xff7aa8, 0xffd23f, 0x4fb3e8], size: 0.13, up: 2, fall: 3 }); f.solomiia.play('Cheer', { restart: true }); f.solomiia.setFace('giggle'); this.kidBusy = 1.5; const l = e.n === w.C.balloon.goal ? 'Seven! We are light as a feather!' : this.once.jobs.pick(CAUGHT); if (l) this.say('solomiia', l, 1.8); }
    if (e.type === 'over') { A.whoosh(); if (e.block === 'cow') A.moo(); const l = this.once.dad.pick(OVER); if (l) this.say('dad', l); }
    if (e.type === 'coco') { A.squawk(); this.say('coco', e.dir < 0 ? 'LEFT! LEFT!' : 'RIGHT! RIGHT!', 2); this.nextLine = Math.max(this.nextLine, 5); }
    if (e.type === 'tricked') this.later(0.7, () => { A.laugh(1.7); this.ui.say('coco', 'HA HA HA!', 1.8); const l = this.once.sick.pick(TRICKED); if (l) this.later(1, () => this.say('dad', l)); });
    if (e.type === 'land') { A.bump(true); this.car.land(); this.dust(8); }
    if (e.type === 'sick') { this.car.treats.clear(); this.car.queasy(this.lap?.id); }
    if (e.type === 'puke') { this.car.release(false); const ew = !sleep && this.sickTurn++ % 2 === 0 ? this.once.sick.pick(Object.keys(SICK_LINES)) : null; this.later(0.35, () => { A.blurp(sleep); if (ew && !w.panic) this.say(SICK_LINES[ew], ew); }); }
    if (e.type === 'dodge') { A.good(); this.fx.emit('star', carAt().setY(1.9), 4, { color: 0xffb800, size: 0.12, up: 2, fall: 3 }); }
    if (e.type === 'snack') { this.car.treats.snack(); this.momBusy = Math.max(this.momBusy, 1.2); f.mom.play(this.drive.special === 'cake' ? 'Cake' : 'Sit'); f.mom.setFace('laugh'); this.later(1.1, () => A.munch()); const l = this.once.jobs.pick(SNACK); if (l) this.mom(l); }
    if (e.type === 'zap') { A.whoosh(); if (e.block === 'cow') A.moo(); const b = w.blocks.find(x => x.kind === e.block && x.state === 'clearing'), p = w.road.at(b?.s ?? w.s + 10); this.fx.emit('star', new V3(p.x, 1.2, p.z), 14, { color: [0xffd23f, 0xff7aa8], size: 0.2, up: 2.5, speed: 2.5, fall: 3, spread: 3 }); }
    if (e.type === 'lift') { A.boing(); this.car.bump(1.8); this.fx.emit('star', carAt().setY(0.4), 8, { color: 0xffd23f, size: 0.13, up: 1.5, spread: 2 }); }
    if (e.type === 'pop') { A.popGum(); this.car.bump(1); f.mom.setFace('laugh'); this.momBusy = 1.5; this.fx.emit('confetti', carAt().setY(1.6), 34, { color: [0xff8fc0, 0xffc4dd, 0xff6fae], size: 0.16, fall: 5, up: 2.6, speed: 3.4, life: 1.2, spread: 3 }); const l = this.once.dad.pick(POP); if (l) this.later(0.5, () => this.say(l === 'Do it again, Mom!' ? 'solomiia' : 'dad', l)); }
    if (e.type === 'panic') { A.scream(); if (sleep) { this.ui.say('mom', 'ARE WE THERE YET?!', 2); f.mom.play('Panic', { fade: 0.08 }); f.mom.setFace('shocked'); this.momBusy = 1.8; window.setTimeout(() => { if (this.mode === 'drive') { this.audio.lullaby(); this.ui.say('solomiia', '♪ hmm hmm hmm ♪', 2.4, true); f.mom.play('Sleep'); f.mom.setFace('asleep'); } }, 1900); } else { this.ui.say('mom', 'STOP THE CAR!', 1.6); this.stepOut(); } this.ui.quiet; }
    if (e.type === 'calm-again') { this.stepIn(); if (!sleep) this.say('mom', 'Better. Off we go!'); }
    if (e.type === 'job') this.job(e.job, e.block);
    if (e.type === 'wait') { A.horn(sleep ? undefined : this.hornKind()); if (e.block === 'cow') A.moo(); if (!sleep) { const l = this.once.calm.pick(MOM.animal); if (l && ['ducks', 'hedgehogs', 'cow'].includes(e.block)) this.mom(l); } }
    if (e.type === 'cleared') A.good();
    if (e.type === 'follow') this.say('dad', e.kind === 'haycart' ? 'Mmm, hay.' : 'Let me past, friend!');
    if (e.type === 'jar') { A.clank(); A.pling(); this.ui.toast(`${icon('no')}<span>${e.left}</span>`); this.say('solomiia', 'Got it!'); f.solomiia.play('Cheer', { restart: true }); this.kidBusy = 1.2; const p = carAt(), j = this.assets.mesh('jar'); j.position.copy(p); this.scene.add(j); const side = -Math.sign(w.lean) || 1, t0 = this.t, fly = () => { const k = (this.t - t0) / 0.9; if (k >= 1 || !this.w) { j.removeFromParent(); if (this.w) this.fx.emit('star', carAt(), 6, { color: 0xffd23f, up: 2, size: 0.12, fall: 3 }); return; } const q = carAt(), yaw = this.car.root.rotation.y, s = Math.sin(k * Math.PI) * 1.3 * side; j.position.set(q.x + Math.cos(yaw) * s, 2 + Math.sin(k * Math.PI) * 1.1 - k * 0.6, q.z - Math.sin(yaw) * s); j.rotation.z = k * 5; requestAnimationFrame(fly); }; fly(); }
    if (e.type === 'cake') { A.splat(); this.car.cake.set(e.tidy); f.mom.setFace('shocked'); this.momBusy = 1.2; const l = ['It is art now!', 'Johnson! Your nose!', 'It is a... leaning cake.'][3 - e.tidy - 1]; if (l) this.mom(l); }
    if (e.type === 'mouse') { A.squeal(1.6); this.car.guests.liza?.play('Idle'); }
    if (e.type === 'pounce') { A.squeal(0.7); this.car.guests.liza?.play('Pounce', { once: true, restart: true }); window.setTimeout(() => this.car.guests.liza?.play('Sleep'), 1300); }
    if (e.type === 'stop' || e.type === 'arrived') this.stepIn();
    if (e.type === 'stop') { this.mode = 'pull-in'; this.modeT = 0; this.ui.quiet(); this.ui.help(null); A.good(); this.dropGadget(); }
    if (e.type === 'late') { this.mode = 'late'; this.ui.hudOn(false); this.ui.quiet(); this.ui.help(null); this.dropGadget(); if (this.momOut) this.stepIn(); A.stopMusic(); A.late(); A.engine(-1, false); const l = LATE[this.drive.id]; this.ui.late(this.drive, l.who, l.text); A.mumble(l.who, l.text); }
    if (e.type === 'arrived') { this.ui.hudOn(false); this.ui.quiet(); this.ui.help(null); A.stopMusic(); A.win(); A.engine(-1, false); this.mode = 'late'; this.tidyEnd = w.cake; this.ui.wipe(() => this.arrived()); }
  }
  private mom(text: string) { this.say('mom', text); this.nextLine = 6; }
  private job(job: string, block?: BlockKind) {
    const A = this.audio, f = this.car.family, sleep = this.drive.special === 'sleep', p = this.w!.road.at(this.w!.s, this.w!.x), up = new V3(p.x, 2.3, p.z); this.kidBusy = 2;
    if (job === 'bag') { this.car.release(true); A.crinkle(); this.later(0.9, () => A.blurp(true)); this.kidBusy = 0; f.mom.setFace(''); this.momBusy = 2.4; f.mom.play(this.drive.special === 'cake' ? 'Cake' : 'Sit'); const l = this.once.jobs.pick(BAGGED); if (l) this.later(1, () => this.mom(l)); this.ui.toast(icon('bag') + icon('yes'), 1.2); }
    if (job === 'bubble') { this.car.well(); this.car.treats.clear(); if (this.lap) { this.car.seat(f[this.lap.id], this.lap.id); f[this.lap.id].play('Sit'); this.lap = null; } A.blowGum(); f.mom.play(this.drive.special === 'cake' ? 'Cake' : 'Sit'); f.mom.setFace('wow'); this.momBusy = 1.6; f.solomiia.play('Cheer', { restart: true }); f.solomiia.setFace('giggle'); this.later(0.7, () => f.dad.setFace('wow')); this.later(2, () => f.dad.setFace('')); this.ui.say('mom', this.once.jobs.pick(BUBBLE) ?? 'BUBBLE!', 2.4); this.nextLine = 9; }
    if (job === 'look') { A.look(); f.solomiia.play('Look'); f.solomiia.hold('hand', 'binoculars', 'hand_R'); this.binoculars(); }
    if (job === 'song') { sleep ? A.lullaby() : A.sing(); f.solomiia.play('Sing'); f.solomiia.setFace('giggle'); this.fx.emit('note', up, 6, { color: [0xffd23f, 0xff7aa8, 0x4fb3e8], size: 0.24, up: 1.6, dir: new V3(Math.sin(p.yaw) * 10, 0, Math.cos(p.yaw) * 10) }); if (!sleep) { f.mom.setFace('bliss'); this.momBusy = 2; const l = this.once.calm.pick(MOM.happy); if (l) window.setTimeout(() => this.mode === 'drive' && this.mom(l), 700); } }
    if (job === 'pig') { this.car.well(); A.squeal(); A.purr(); const id = this.w!.pigs.capybara ? 'johnson' : 'capybara'; f.solomiia.play('Gadget'); f.mom.setFace('bliss'); f.mom.play('Cuddle'); this.momBusy = 3.2; this.lap = { id: this.w!.pigs.capybara === false && this.w!.pigs.johnson ? 'capybara' : id, t: 3.2 }; const l = this.once.calm.pick(MOM.happy); if (l) window.setTimeout(() => this.mode === 'drive' && this.mom(l), 800); }
    if (job === 'cracker') { A.crinkle(); this.later(0.3, () => A.munch()); f.solomiia.play('Gadget'); this.say('solomiia', 'Cracker, Coco?', 1.6); this.later(1.2, () => { const l = this.once.sleep.pick(CRUNCH); if (l) this.say('coco', l); }); this.ui.toast(icon('cracker') + icon('yes'), 1.1); }
    if (job === 'feather') { A.look(); f.solomiia.play('Gadget'); this.car.guests.liza?.play('Idle'); window.setTimeout(() => this.car.guests.liza?.play('Sleep'), 2000); this.say('solomiia', 'Look, a feather!', 1.6); }
    if (job === 'gadget' && block) { f.solomiia.play('Gadget'); f.solomiia.setFace('triumph'); this.dropGadget(); const names: Record<BlockKind, string> = { ducks: 'g_pipe', cow: 'g_rod', hedgehogs: 'g_pipe', snowman: 'g_dryer', wool: 'g_needle' }; const o = this.assets.mesh(names[block]); o.visible = block !== 'hedgehogs'; this.car.body.add(o); this.gadget = { kind: block, o, t: 0 }; if (block === 'ducks') A.bubbles(); else if (block === 'snowman') A.dryer(); else A.whoosh(); if (block === 'cow') window.setTimeout(() => A.moo(), 500); }
  }
  /** Pea soup, not realism: round green and yellow blobs that fly out sideways and fall on the road. */
  private puke(at: THREE.Vector3, out: THREE.Vector3, dt: number) { const yaw = this.car.root.rotation.y, go = (this.w?.v ?? 0) * 0.75; if (Math.random() < dt * 38) this.fx.emit('drop', at, 1, { color: [0x9ccf3c, 0xc9d94a, 0x7fb834][Math.floor(Math.random() * 3)], size: 0.085, spread: 0.06, speed: 0.25, up: 0.5, fall: 7, life: 0.75, dir: out.clone().multiplyScalar(1.5).add(new V3(Math.sin(yaw) * go, 0, Math.cos(yaw) * go)) }); }
  private sickTurn = 0;
  private lap: { id: 'capybara' | 'johnson'; t: number } | null = null;
  private binoculars() { const s = this.car.family.solomiia; s.hold('hand', null); const b = this.assets.mesh('binoculars'); b.name = 'binoculars'; s.root.getObjectByName('own')?.removeFromParent(); b.name = 'own'; b.layers.enable(CABIN); b.castShadow = false; const head = s.bones.get('head'); if (!head) return; s.root.updateMatrixWorld(true); const h = head.getWorldPosition(new V3()); s.root.worldToLocal(h); b.position.set(h.x, h.y + 0.13, h.z + 0.21); s.root.add(b); const grip = (x: number) => ({ tool: null, at: [0, 0, 0] as [number, number, number], thing: b, grip: { point: [x, 0, 0.05] as [number, number, number], bar: [0, 0, 1] as [number, number, number], fingers: [-Math.sign(x), 0.2, 0] as [number, number, number] } }); s.reach = { L: grip(0.085), R: grip(-0.085) }; }
  private dropBinoculars() { const s = this.car.family.solomiia; s.reach = {}; s.root.getObjectByName('own')?.removeFromParent(); }
  private dropGadget() { this.gadget?.o.removeFromParent(); this.gadget = null; }
  /** The gadget reaches from the roof towards whoever blocks the road. */
  private gadgets(dt: number) {
    const g = this.gadget; if (!g) return; g.t += dt; const k = smooth(g.t / 0.35) * (1 - smooth(g.t, 1.5, 1.9)), o = g.o; o.scale.setScalar(Math.max(0.001, k)); o.position.set(0, 1.72, 0.3); o.rotation.set(0, 0, 0); if (g.kind === 'cow') o.rotation.x = Math.sin(g.t * 5) * 0.08; if (g.kind === 'wool') o.position.z = 0.3 + smooth(g.t, 0.3, 1) * 3.4; if (g.kind === 'snowman') o.rotation.y = Math.sin(g.t * 9) * 0.12;
    const tip = o.localToWorld(new V3(0, 0.25, 1.1)), yaw = this.car.root.rotation.y, f = new V3(Math.sin(yaw), 0, Math.cos(yaw)); if (g.kind === 'ducks' && Math.random() < dt * 26) this.fx.emit('bubble', tip, 1, { size: 0.2, up: 0.5, speed: 0.5, life: 1.5, dir: f.clone().multiplyScalar(5), color: [0xbfe6ff, 0xffd6ec] }); if (g.kind === 'snowman' && Math.random() < dt * 20) this.fx.emit('puff', tip, 1, { size: 0.12, up: 0.1, speed: 0.3, life: 0.7, dir: f.clone().multiplyScalar(9), color: 0xffe1c2, grow: 1.5 }); if (g.t > 1.9) this.dropGadget();
  }
  /** Something a little later, unless the drive is over by then. Counts game time, so a pause stops it too. */
  private soon: { t: number; w: DriveSim | null; then: () => void }[] = []; private later(t: number, then: () => void) { this.soon.push({ t, w: this.w, then }); }
  private runSoon(dt: number) { for (const x of this.soon) x.t -= dt; const due = this.soon.filter(x => x.t <= 0); this.soon = this.soon.filter(x => x.t > 0 && x.w === this.w); for (const x of due) if (x.w === this.w) x.then(); }
  private stepOut() { this.momOut = { t: 0 }; }
  private stepIn() { if (!this.momOut) return; this.momOut = null; const m = this.car.family.mom; this.car.seat(m, 'mom'); m.hold('hand', null); m.reach = {}; m.play('Sit', { fade: 0 }); m.setFace(''); m.root.traverse(o => { o.layers.enable(CABIN); }); }
  /** Mom beside the car: a paper bag, two star jumps, back in. Five seconds. */
  private momOutside(dt: number) {
    const o = this.momOut!; const m = this.car.family.mom, before = o.t; o.t += dt; if (before === 0) { this.scene.add(m.root); m.play('Breathe', { fade: 0.1 }); m.hold('hand', null); } const p = this.car.root.position, y = this.car.root.rotation.y, lx = -1.75, lz = -1.4; m.root.position.set(p.x + Math.cos(y) * lx + Math.sin(y) * lz, Math.abs(Math.sin(Math.min(1, o.t / 0.5) * Math.PI)) * 0.4, p.z - Math.sin(y) * lx + Math.cos(y) * lz); m.root.rotation.set(0, y + Math.PI * 0.86, 0);
    if (o.t < 2.6) { m.play('Breathe'); m.setFace(Math.sin(o.t * 5) > 0 ? 'blink' : ''); m.hold('bag', 'paper_bag', 'head', [0, -0.045, 0.19], [0, 0, 0], 0.9 + Math.sin(o.t * 5) * 0.2); const b = m.held('bag'); if (b) b.scale.setScalar(0.95 + Math.sin(o.t * 5) * 0.22); if (Math.floor(o.t * 1.6) !== Math.floor(before * 1.6)) this.audio.blow(); } else { m.hold('bag', null); m.play('Jump'); m.setFace('bliss'); if (Math.floor((o.t - 2.6) / 0.9) !== Math.floor((before - 2.6) / 0.9) && o.t < 4.6) this.audio.boing(); }
  }
  /** Small talk by place, Mom's worries by meter, and the honking. */
  private lines(dt: number) {
    const w = this.w!, L = this.drive.lines; this.nextLine -= dt; while (this.spoken < L.length && L[this.spoken].s <= w.s) { const l = L[this.spoken++]; if (l.who === 'goose') { this.audio.honk(0.7 + this.spoken * 0.03); this.goosePeek(l.s); } if (l.who === 'coco') { if (/HONK/.test(l.text)) this.audio.horn(this.hornKind()); if (/AAAH/.test(l.text)) this.audio.scream(); if (/Squeak/.test(l.text)) this.audio.squeal(1.2); if (/LAAA/.test(l.text)) this.audio.sing(); this.cocoTalks = 1.6; } this.say(l.who, l.text); if (/aah/.test(l.text)) { this.sneeze = 1.6; this.audio.sneeze(); } this.nextLine = Math.max(this.nextLine, 5); }
    if (this.nextLine < 0 && !w.panic) { this.nextLine = 8 + Math.random() * 4; if (this.drive.special === 'sleep') { const l = this.once.sleep.pick(ASLEEP); if (l) this.ui.say('mom', l, 2.4, true); return; } const m = w.meter, list = m > 78 ? MOM.panic : m > 50 ? MOM.worried : m > 22 ? MOM.careful : MOM.calm, l = this.once.calm.pick(list); if (l) this.mom(l); }
  }
  /** Drive 2: first a beak, then a neck, then the whole goose next to Solomiia. */
  private goosePeek(s: number) { const g = this.car.guest('goose', true)!; const k = s < 100 ? 0 : s < 300 ? 0.55 : 1; g.root.position.y = lerp(0.12, 0.58, k); if (k === 1) g.hold('cap', 'cap', 'head', [0, 0.05, 0.01], [0, 0, 0], 0.62), g.held('cap')?.layers.enable(CABIN); g.play('Honk', { once: true, restart: true }); window.setTimeout(() => { if (k < 1) g.root.visible = false; else g.play('Idle'); }, 1700); }
  private cocoTalks = 0;
  private faces(dt: number) {
    const co = this.car.guests.coco; if (co?.root.visible) { this.cocoTalks = Math.max(0, this.cocoTalks - dt); co.play(this.w!.quiet > 0 ? 'Eat' : this.w!.coco || this.cocoTalks ? 'Talk' : 'Idle'); }
    const w = this.w!, f = this.car.family, m = f.mom, sleep = this.drive.special === 'sleep', cake = this.drive.special === 'cake'; this.momBusy = Math.max(0, this.momBusy - dt); this.kidBusy = Math.max(0, this.kidBusy - dt); this.sneeze = Math.max(0, this.sneeze - dt);
    if (this.momOut) { this.momOutside(dt); m.update(0); } else if (!this.momBusy && !w.panic) {
      if (sleep) { m.play('Sleep'); m.setFace(w.meter > 70 ? 'worried' : 'asleep'); } else { const v = w.meter; m.play(cake ? 'Cake' : v > 78 ? 'Panic' : v > 35 ? 'Grip' : 'Sit', { fade: 0.3 }); m.setFace(v > 88 ? 'scream' : v > 62 ? 'shocked' : v > 30 ? 'worried' : ''); }
    }
    if (this.lap) { this.lap.t -= dt; const p = f[this.lap.id]; p.root.position.set(-0.40, 0.92, 0.36); p.play('Bounce'); if (this.lap.t <= 0) { this.car.seat(p, this.lap.id); p.play('Sit'); this.lap = null; } }
    if (!this.momOut) { const hand = this.car.treats.hand; m.reach = cake ? this.cakeHands : {}; if (hand) m.reach.L = hand; }
    m.glance = null;
    if (!this.kidBusy) { if (f.solomiia.clip !== 'Sit') { f.solomiia.play('Sit'); f.solomiia.setFace(''); this.dropBinoculars(); } }
    if (this.sneeze) { f.dad.play('Sneeze'); f.dad.setFace('sneeze'); } else if (f.dad.clip === 'Sneeze') { f.dad.play('Drive'); f.dad.setFace(''); } if (!w.slowed && f.capybara.clip === 'Bounce' && !this.lap) { f.capybara.play('Sit'); f.johnson.play('Sit'); }
  }
  private get cakeHands() { const c = this.car.cake.root, g = (x: number) => ({ tool: null, at: [0, 0, 0] as [number, number, number], thing: c, grip: { point: [x, 0.0, 0.02] as [number, number, number], bar: [0, 0, 1] as [number, number, number], fingers: [-Math.sign(x), 0, 0.35] as [number, number, number] } }); return { L: g(0.21), R: g(-0.21) }; }
  private pose(dt: number) { const w = this.w!; this.car.place(w.road.at(w.s, w.x)); this.car.update(dt, w.v, w.vx, w); const p = this.car.root.position; this.lights.at(p.x + Math.sin(this.car.root.rotation.y) * 9, p.z + Math.cos(this.car.root.rotation.y) * 9); }
  private flour(on: boolean) { if (on === this.floury) return; this.floury = on; for (const a of Object.values(this.car.family)) a.root.traverse(o => { if (o instanceof THREE.Mesh && 'emissive' in o.material) { const m = o.material as THREE.MeshStandardMaterial; m.emissive.set(on ? 0x6a6660 : 0); } }); }
  // ---- cameras
  private chaseGoal() { const w = this.w!, tall = this.cam.aspect < 1.5 ? 1.15 : 1, a = w.road.at(w.s - 9.3 * tall, w.x * 0.62), b = w.road.at(w.s + 15, w.x * 0.5); this.camAt.set(a.x, 4.9 * tall, a.z); this.camTo.set(b.x, 0.75, b.z); }
  private look = new V3();
  private snapCam() { this.chaseGoal(); this.cam.position.copy(this.camAt); this.look.copy(this.camTo); this.cam.lookAt(this.look); }
  private chase(dt: number) { this.chaseGoal(); const back = this.modeT < 1.6 ? 2.5 + this.modeT * 6 : 60; this.cam.position.lerp(this.camAt, damp(dt, back)); this.look.lerp(this.camTo, damp(dt, back)); this.cam.lookAt(this.look); if (this.modeT < 0.05) this.look.copy(this.camTo); }
  /** Big hop: from the side, in slow motion. */
  private sideView(dt: number) { const w = this.w!, p = w.road.at(w.s + 1), q = w.road.at(w.s, 6.8); this.camAt.set(q.x, 1.9, q.z); this.camTo.set(p.x, 1.5, p.z); this.cam.position.lerp(this.camAt, damp(dt, 7)); this.look.lerp(this.camTo, damp(dt, 9)); this.cam.lookAt(this.look); this.modeT = 0.06; }
  // ---- stops
  private pullIn(dt: number) {
    const w = this.w!, k = smooth(this.modeT / 1.7), p = w.road.at(w.s + 4.5 * k, lerp(w.x, 3.4, k)); this.car.place({ ...p, yaw: p.yaw - Math.sin(k * Math.PI) * 0.35 }); this.car.update(dt, 5 * (1 - k), 0, w); this.audio.engine(4 * (1 - k), false); const a = w.road.at(w.s - 6, -3.5), b = w.road.at(w.s + 5, 4.5); this.camAt.set(a.x, 9.5, a.z); this.camTo.set(b.x, 0.8, b.z); this.cam.position.lerp(this.camAt, damp(dt, 2.2)); this.look.lerp(this.camTo, damp(dt, 2.6)); this.cam.lookAt(this.look); this.world!.update(dt, w.s, this.cam.position); this.things!.update(dt);
    if (this.modeT > 1.9) { this.mode = 'late'; this.ui.wipe(() => this.openMini()); }
  }
  openMini() {
    const w = this.w; if (!w || w.status !== 'stop') return; this.car.well(); this.mini = makeMini(w.nextStop.mini); this.car.guest('goose', w.nextStop.mini !== 'goose' && !!this.car.guests.goose?.root.visible); if (w.nextStop.mini === 'goose' || w.nextStop.mini === 'stack' || w.nextStop.mini === 'fill') { this.car.family.solomiia.root.visible = false; this.car.family.dad.root.visible = false; } else this.car.family.solomiia.root.visible = false; if (['photo', 'tune'].includes(w.nextStop.mini)) this.car.guest('coco', false); if (w.nextStop.mini === 'wash') everybodyIn(this.stage); if (w.nextStop.mini === 'cake') this.car.family.mom.root.visible = false;
    this.show = show(this.stage, this.mini, this.drive.fabric); this.mode = 'mini'; this.modeT = 0; this.ended = 0; this.cakeT = 0; this.ui.hudOn(true, true); this.ui.mini(this.mini.id, 0); this.ui.helpMini(this.mini.id, this.input.touch); this.input.clear(); this.audio.engine(-1, false);
  }
  private playMini(dt: number) {
    const m = this.mini!, i = this.input.read(); if (this.modeT < 0.9) { this.show!.update(dt, STILL); this.stage.update(dt); return; } if (!this.cakeT) { this.show!.update(dt, STILL); this.stage.update(dt); if (i.dir || i.press || i.held || this.modeT > 4.5) { this.cakeT = 1; this.helpT = 1.4; m.step(dt, i); } return; }
    if (!m.done) m.step(dt, i); this.show!.update(dt, i); this.stage.update(dt); this.ui.mini(m.id, m.score); m.events.length = 0;
    if (m.done) { if (!this.ended) { this.show!.finish(); this.audio.win(); this.audio.cheer(); this.ui.help(null); this.ui.toast(`${button_()}<span>+${Math.round(m.score * 15)}</span>`, 2); this.stage.fx.emit('confetti', this.stage.cam.localToWorld(new V3(0, 1.2, -5)), 50, { color: [0xe8505a, 0xffd23f, 0x4fb3e8, 0x8fca66], size: 0.11, fall: 2.4, up: 1.4, speed: 2, life: 2.2, spread: 4 }); } this.ended += dt; if (this.ended > 2.4 && this.ended < 90) { this.ended = 100; const id = m.id, score = m.score; this.ui.wipe(() => this.backToRoad(id, score)); } }
  }
  private backToRoad(id: string, score: number) {
    const w = this.w; if (!w) return; w.leaveStop(score); this.stage.close(); this.show = null; this.mini = null; everybodyIn(this.stage); this.scene.add(this.car.root); this.car.sit(); if (this.drive.special === 'trust') this.car.guest('coco', true); if (id === 'goose') this.car.guest('goose', true); if (this.drive.special === 'tower') this.car.load('jars'); else this.car.load('bags'); if (this.drive.special === 'cake') this.car.cake.set(w.cake); if (id === 'trolley') this.flour(true); if (id === 'snow' && this.world?.snow) this.world.snow.o.visible = false;
    this.mode = 'drive'; this.modeT = 0; this.ui.hudOn(true); this.ui.driving(); this.ui.help(null); this.snapCam(); this.input.clear();
  }
  // ---- the end of a drive
  private arrived() { this.car.well(); this.stage.close(); this.flour(this.floury); const tell = this.tell; this.car.guest('coco', false); this.play(arrival(this.drive.id, this.stage, tell, this.tidyEnd), () => { const v = visit(this.drive.id, this.stage, tell, { stars: this.w!.stars().filter(Boolean).length, tidy: this.tidyEnd }); if (v) this.play(v, () => this.results()); else this.results(); }); }
  private tell = (who: Who | null, text: string) => this.ui.tell(who, text);
  play(s: Scene, after: () => void) { this.scn = s; this.after = after; this.mode = 'scene'; this.modeT = 0; this.ended = 0; this.ui.close(); this.ui.skip.hidden = false; this.audio.startMusic(this.drive.id); }
  private endScene() { const f = this.after; this.after = null; if (!f) return; this.ui.tell(null, ''); this.ui.skip.hidden = true; this.scn = this.scn && { ...this.scn, len: Infinity }; this.ui.wipe(() => { everybodyIn(this.stage); this.car.root.position.y = 0; f(); }); }
  private results() {
    const w = this.w!, st = w.stars(), first = this.drive.id === 4 && !this.save.finished, r = afterDrive(this.save, this.drive.id, st); this.save = r.save; this.store(); this.fresh = r.items;
    const end = () => { this.mode = 'results'; this.ui.tell(null, ''); this.ui.skip.hidden = true; this.audio.star(); this.ui.results(this.drive, st, { got: w.collected, total: w.total }, r.items, this.drive.id === DRIVES.length); };
    if (first) { this.flour(false); this.play(finale(this.stage, this.tell), () => { this.credits(end); }); } else end();
  }
  private credits(then: () => void) { this.mode = 'results'; this.ui.tell(null, 'Made for Solomiia'); this.audio.star(); window.setTimeout(() => { if (this.mode === 'results') then(); }, 3600); }
  // ---- drawing
  private get road() { return ['intro', 'drive', 'pull-in', 'late'].includes(this.mode) && !!this.w && !this.show; }
  draw() {
    const r = this.renderer; r.info.reset(); this.frameNo++; if (!this.road) { r.render(this.stage.scene, this.stage.cam); this.count(); return; }
    this.cam.updateMatrixWorld(); const behind = this.mode === 'drive' && !this.hopT; if (behind) this.car.hideFront(true, !!this.momOut); r.render(this.scene, this.cam); if (behind) this.car.hideFront(false, false); if (this.mode !== 'intro' && this.mode !== 'pull-in' && !this.hopT) {
      if (!this.phone || this.frameNo % 2) { const c = this.mirrorCam, b = this.car.body; b.updateWorldMatrix(true, false); c.position.set(0, 1.47, 1.28).applyMatrix4(b.matrixWorld); const to = new V3(0, 1.30, -0.4).applyMatrix4(b.matrixWorld); c.up.set(0, 1, 0); c.lookAt(to); c.updateMatrixWorld(); const auto = r.shadowMap.autoUpdate, fog = this.scene.fog; r.shadowMap.autoUpdate = false; this.scene.fog = null; r.setRenderTarget(this.rt); r.render(this.scene, c); r.setRenderTarget(null); r.shadowMap.autoUpdate = auto; this.scene.fog = fog; }
      r.autoClear = false; r.clearDepth(); r.render(this.mirrorScene, this.mirrorOrtho); r.autoClear = true;
    } this.count();
  }
  private count() { this.stats.calls = this.renderer.info.render.calls; this.stats.tris = this.renderer.info.render.triangles; }
}
const PI2 = Math.PI; import { button as button_ } from './icons';
