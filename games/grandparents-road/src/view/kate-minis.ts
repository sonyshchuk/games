import * as THREE from 'three';
import type { Oops, Photo, Pump, Tune, Wash } from '../sim/mini';
import { PI, V } from './direct';
import { damp, lerp, smooth } from './gfx';
import type { Show } from './minis';
import type { Stage } from './stage';
import { BALLOONS } from './things';

const CONFETTI = [0xe8505a, 0xffd23f, 0x4fb3e8, 0x8fca66];
/** A round badge with a sign on it. */
const badge = (color: string, draw: (c: CanvasRenderingContext2D) => void) => (c: CanvasRenderingContext2D) => { c.fillStyle = '#fffaec'; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = color; c.beginPath(); c.arc(64, 64, 50, 0, 7); c.fill(); c.strokeStyle = c.fillStyle = '#fff'; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round'; c.beginPath(); draw(c); c.stroke(); };
const LEFT = (c: CanvasRenderingContext2D) => { c.moveTo(76, 38); c.lineTo(50, 64); c.lineTo(76, 90); }, RIGHT = (c: CanvasRenderingContext2D) => { c.moveTo(52, 38); c.lineTo(78, 64); c.lineTo(52, 90); }, UP = (c: CanvasRenderingContext2D) => { c.moveTo(38, 76); c.lineTo(64, 50); c.lineTo(90, 76); }, DOT = (c: CanvasRenderingContext2D) => { c.arc(64, 64, 14, 0, 7); }, EYES = (c: CanvasRenderingContext2D) => { c.moveTo(45, 46); c.lineTo(45, 52); c.moveTo(83, 46); c.lineTo(83, 52); c.moveTo(38, 74); c.quadraticCurveTo(64, 104, 90, 74); };
/** An instant photo: everybody smiles, or it is a funny one. */
const card = (ok: boolean) => (c: CanvasRenderingContext2D) => { c.fillStyle = '#fff'; c.fillRect(8, 2, 112, 124); c.fillStyle = ok ? '#9fd8ee' : '#ffc6a0'; c.fillRect(16, 10, 96, 86); for (const [x, y, r, f] of [[36, 62, 15, '#3d2115'], [62, 56, 16, '#33241d'], [90, 62, 14, '#6b3d1f']] as const) { c.fillStyle = f; c.beginPath(); c.arc(x, y - 4, r + 3, 0, 7); c.fill(); c.fillStyle = '#ffd2b0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#3a2016'; c.lineWidth = 3; c.beginPath(); c.arc(x, y + 2, 7, 0.3, 2.8); if (!ok) { c.moveTo(x - 8, y - 6); c.lineTo(x - 2, y - 3); c.moveTo(x + 8, y - 6); c.lineTo(x + 2, y - 3); } c.stroke(); } if (!ok) { c.fillStyle = '#5fbf5a'; c.beginPath(); c.arc(62, 32, 11, 0, 7); c.fill(); c.fillStyle = '#4a4458'; c.fillRect(58, 33, 8, 9); } };

/** The car rolls through the brushes. Seen from Dad's side: his window goes up and down. */
export function wash(S: Stage, m: Wash): Show {
  S.prop('f_wash', 0, 0, -6.4, 0); const car = S.bring(0, 0, -PI / 2), dad = car.family.dad; car.fly(0); car.load('none'); S.prop('wash_arch', 3.7, 0, -0.2, PI / 2, 0.9); S.prop('wash_arch', -5.4, 0, -0.2, PI / 2, 0.9);
  const pane = new THREE.Group(), glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.46, 1.02), new THREE.MeshPhongMaterial({ color: 0x9fe0ff, transparent: true, opacity: 0.62, shininess: 140 })), edge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.04), new THREE.MeshLambertMaterial({ color: 0xffffff })); edge.position.y = 0.23; pane.add(glass, edge); pane.rotation.z = 0.24; car.body.add(pane);
  const tools = m.things.map((t, i) => S.prop(t.kind === 'brush' ? 'wash_brush' : 'wash_spray', -99, 0, 0, t.kind === 'hose' ? PI / 2 : 0, t.kind === 'brush' ? 0.95 : 1)), go = S.sprite(badge('#46b46a', UP), 0.9, -0.2, 2.55, 0.6); let up = 0, foam = 0; S.look([-0.7, 1.35, 0], [0, 0.17, 1], 8.2, 3.9, true);
  return {
    update(dt) {
      up = lerp(up, m.shut > 0 ? 1 : 0, damp(dt, 16)); pane.position.set(0.86 - up * 0.06, 0.80 + up * 0.46, 0.18); pane.visible = up > 0.05; let near = false;
      m.things.forEach((t, i) => { const to = m.to(t), o = tools[i]; o.visible = to < 4 && to > -3; o.position.set(-0.2 - to * 2.4, 0, t.kind === 'brush' ? 1.62 : 1.75); if (t.kind === 'brush') o.rotation.y += dt * 9; if (to > 0.08 && to < 0.92 && !t.state) near = true; if (o.visible && Math.abs(to) < 1.6 && Math.random() < dt * 26) S.fx.emit(t.kind === 'brush' ? 'bubble' : 'puff', V(o.position.x, 0.6 + Math.random() * 1.6, 1.35), 1, { size: t.kind === 'brush' ? 0.13 : 0.10, up: 0.4, speed: 0.7, life: 0.9, spread: 0.4, color: t.kind === 'brush' ? 0xffffff : 0xbfe9ff, fall: t.kind === 'brush' ? 0 : 3 }); });
      go.visible = near && !m.shut; go.scale.setScalar(0.9 + Math.sin(S.t * 16) * 0.1);
      for (const e of m.events) { if (e === 'shut') S.audio.whoosh(); if (e === 'dry') { S.audio.brush(); S.audio.good(); S.fx.emit('star', V(-0.2, 1.9, 1.3), 7, { color: 0xffd23f, up: 2, size: 0.14, fall: 3 }); dad.setFace('laugh'); foam = Math.min(foam, 0); } if (e === 'foam') { S.audio.foam(); foam = 2.3; dad.hold('beard', 'foam_beard', 'head', [0, 0.175, 0.02], [0, 0, 0], 1.3); dad.setFace('wow'); car.bump(0.8); S.fx.emit('puff', V(-0.2, 1.4, 1.1), 12, { size: 0.16, up: 0.9, speed: 1, life: 1, spread: 0.6 }); } }
      if (foam > 0 && (foam -= dt) <= 0) { dad.hold('beard', null); dad.setFace(''); } car.update(dt, 0.4, 0, null);
    },
    finish() { pane.removeFromParent(); go.visible = false; dad.hold('beard', null); dad.setFace('laugh'); S.fx.emit('star', V(0, 2, 1), 16, { color: 0xffffff, up: 1.4, size: 0.12, spread: 3 }); S.look([0, 1.3, 0], [0, 0.17, 1], 7.6, 4.0); },
  };
}
/** Solomiia pumps; the balloon should fill the green ring. */
export function balloon(S: Stage, m: Pump): Show {
  S.prop('f_fair', -1.2, 0, -7.2, 0); const K = 0.64, pump = S.prop('air_pump', 0, 0, 0, 0, K), handle = S.prop('pump_handle', 0, 1, 0, 0, K), kid = S.actor('solomiia', 0, -0.42, 0, 'Idle'), mom = S.actor('mom', 3.0, -0.5, -0.45, 'Idle'), dad = S.actor('dad', -2.5, -0.9, 0.5, 'Idle'); void pump; void dad;
  const grip = (x: number) => ({ tool: null, at: [0, 0, 0] as [number, number, number], thing: handle, grip: { point: [x, 0.07, 0] as [number, number, number], bar: [1, 0, 0] as [number, number, number], fingers: [0, -0.45, 1] as [number, number, number] } }); kid.reach = { L: grip(0.2), R: grip(-0.2) };
  const NX = 0.86 * K, NY = 0.97 * K, BIG = 2.15, ball = S.tinted('balloon', NX, NY, 0, 0, 0.1, BALLOONS[0]), ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.13, 12, 48), new THREE.MeshBasicMaterial({ color: 0x46b46a, transparent: true, opacity: 0.7 })), tied: THREE.Object3D[] = []; S.set.add(ring); S.look([0.3, 1.45, 0], [0, 0.14, 1], 7.4, 3.7, true); let stroke = 0, puff = 0, seen = 0, away = 0;
  return {
    update(dt) {
      stroke += m.pumping ? dt * 9 : 0; handle.position.y = (1.06 + 0.17 * (1 + Math.cos(stroke))) * K; const g = m.goals[Math.min(m.round, 3)], k = Math.max(0.12, m.size * BIG); if (m.round !== seen) { seen = m.round; away = 0; (ball.material as THREE.MeshLambertMaterial).color.set(BALLOONS[seen % 7]); ball.rotation.set(0, 0, 0); mom.setFace(''); mom.play('Idle'); }
      ring.visible = !m.last && !m.done; ring.position.set(NX, NY + g * BIG * 0.52, 0.02); ring.scale.set(g * BIG * 0.345, g * BIG * 0.49, g * BIG * 0.345); const ok = Math.abs(m.size - g) <= m.tol; (ring.material as THREE.MeshBasicMaterial).color.set(ok ? 0xffd23f : 0x46b46a); (ring.material as THREE.MeshBasicMaterial).opacity = ok ? 0.95 : 0.6;
      if (m.pumping && !m.pause && (puff -= dt) <= 0) { puff = 0.17; S.audio.puff(m.size); } const wob = m.pumping ? Math.sin(S.t * 30) * 0.02 : 0;
      if (m.last === 'whizz') { away += dt; const a = Math.min(1, away / 1.7), w = a * a * (3 - 2 * a), r = Math.sin(a * PI) * 2.0; ball.scale.setScalar(k * (1 - a * 0.62)); ball.position.set(lerp(NX, 3.0, w) + Math.sin(away * 9) * r, lerp(NY, 1.62, w) + Math.abs(Math.cos(away * 7)) * r * 0.6, Math.cos(away * 9) * r * 0.45 + (a >= 1 ? -0.5 : 0)); ball.rotation.set(0, 0, a < 1 ? away * 13 : 0); if (a >= 1) { ball.scale.set(0.5, 0.16, 0.5); if (mom.face !== 'shocked') { mom.setFace('shocked'); S.audio.boing(); kid.setFace('giggle'); } } }
      else if (m.last) { away += dt; const a = smooth(away / 1.2), i = tied.length - 1; ball.visible = false; const o = tied[i]; if (o) o.position.set(lerp(NX, -4.0 + i * 0.75, a), lerp(NY, 2.3 + (i % 2) * 0.35, a), lerp(0, -0.7, a)); }
      else { ball.visible = true; ball.position.set(NX, NY, 0); ball.scale.set(k * (1 + wob), k * (1 - wob), k * (1 + wob)); }
      for (const e of m.events) { if (e === 'whizz') { S.audio.whizz(); mom.setFace('wow'); } if (e === 'tied' || e === 'small') { const o = S.tinted('balloon', NX, NY, 0, 0, Math.max(0.35, k * 0.55), BALLOONS[m.round % 7]); S.prop('balloon_string', 0, 0, 0, 0, 1, o); tied.push(o); if (e === 'tied') { S.audio.good(); kid.setFace('giggle'); mom.setFace('laugh'); S.fx.emit('star', V(NX, NY + 1, 0.5), 9, { color: 0xffd23f, up: 2.2, size: 0.16, fall: 3 }); } else S.audio.soso(); } }
      tied.forEach((o, i) => { o.rotation.z = Math.sin(S.t * 1.6 + i) * 0.08; });
    },
    finish() { ball.visible = ring.visible = false; kid.reach = {}; kid.play('Dance'); kid.setFace('giggle'); mom.play('Laugh'); mom.setFace('laugh'); },
  };
}
/** Mom, Dad, Solomiia, two pigs and a parrot try to look at the camera at the same time. */
export function photo(S: Stage, m: Photo): Show {
  S.prop('f_skyline', 0, 0, -30, 0, 0.8); S.prop('f_photo', 0, 0, -0.9, 0, 0.72); const trio = [S.actor('mom', -1.2, -1.75, 0.1, 'Idle'), S.actor('dad', 0, -1.95, 0, 'Idle'), S.actor('solomiia', 1.2, -1.6, -0.1, 'Idle')], TOP = [1.70, 1.84, 1.52]; trio[2].root.position.y = 0.42; S.prop('stool', 1.2, 0, -1.6, 0, 0.44);
  const pigs = [S.actor('capybara', -0.42, -0.75, 0.1, 'Idle'), S.actor('johnson', 0.42, -0.75, -0.1, 'Idle')]; for (const p of pigs) p.root.position.y = 0.6; const co = S.actor('coco', 2.7, -0.85, -0.3, 'Idle'); S.prop('photo_camera', 3.3, 0, 1.3, -0.5 + PI, 1.05);
  const yes = S.sprite(badge('#46b46a', EYES), 0.7, 0, 2.62, -0.4), hem = S.lights.hemi, base = hem.intensity, cards: THREE.Sprite[] = []; let flash = 0; yes.visible = false; S.look([0, 1.6, -0.9], [0, 0.06, 1], 6.4, 3.5, true);
  const pose = (who: Oops[]) => { trio.forEach((a, i) => { const k = who[i]; a.setFace(k === 'blink' ? 'blink' : k === 'sneeze' ? 'sneeze' : k === 'coco' ? 'shocked' : ''); a.glance = k === 'away' ? [i < 2 ? -1.3 : 1.3, -0.15] : k === 'coco' ? [0, -0.5] : null; if (k === 'sneeze') { S.audio.sneeze(); S.fx.emit('puff', V(a.root.position.x, TOP[i] - 0.25, -1.4), 5, { size: 0.09, up: 0.2, speed: 0.6, life: 0.7 }); } }); const c = who.indexOf('coco'); if (c >= 0) { co.root.position.set(trio[c].root.position.x, TOP[c] + trio[c].root.position.y * 0 - 0.02, trio[c].root.position.z); co.play('Flap'); S.audio.squawk(); } else { co.root.position.set(0, 0.46, -0.85); co.play('Idle'); } };
  pose(m.who);
  return {
    update(dt) {
      yes.visible = m.ready && !m.pause; yes.scale.setScalar(1 + Math.sin(S.t * 12) * 0.12); flash = Math.max(0, flash - dt * 3.2); hem.intensity = base + flash * 7;
      for (const e of m.events) { if (e === 'silly' || e === 'ready') pose(m.who); if (e === 'ready') { S.audio.look(); for (const p of pigs) p.play('Bounce'); } if (e === 'silly') for (const p of pigs) p.play('Idle'); if (e === 'cheese' || e === 'oops') { S.audio.snap(); flash = 1; const ok = e === 'cheese', s = S.sprite(card(ok), 0.62, -1.1 + cards.length * 0.55, 0.42, 0.5 + cards.length * 0.02); s.material.rotation = (cards.length % 2 ? -1 : 1) * 0.12; cards.push(s); if (ok) { S.audio.good(); S.fx.emit('confetti', V(0, 3.4, 0), 18, { color: CONFETTI, size: 0.1, up: 1, fall: 2.4, spread: 3 }); } else { S.audio.laugh(1.1); for (const a of trio) a.setFace(a.id === 'solomiia' ? 'giggle' : 'laugh'); } } }
    },
    finish() { yes.visible = false; hem.intensity = base; pose(['ok', 'ok', 'ok']); for (const a of trio) a.setFace(a.id === 'solomiia' ? 'giggle' : 'laugh'); trio[1].play('Cheer'); trio[0].play('Wave'); trio[2].play('Dance'); co.play('Dance'); },
  };
}
/** Drum, horn and bell: the arrows and the button. Coco sings it back, nearly right. */
export function tune(S: Stage, m: Tune): Show {
  S.prop('f_band', 0, 0, -7.6, 0); S.prop('band_stage', 0, 0, -0.4); const Y = 0.40, names = ['drum', 'toy_horn', 'bell'], base = [1.15, 1.2, 1.25], tools = names.map((n, i) => S.prop(n, (i - 1) * 1.5, Y + 0.40 * base[i], 0.1, 0, base[i])), signs = [LEFT, DOT, RIGHT].map((d, i) => S.sprite(badge(['#e2503f', '#f0a81c', '#4fb3e8'][i], d), 0.56, (i - 1) * 1.5, 0.36, 1.45)), light = S.prop('spot', 0, -5, 0.1, 0, 2.1), arrow = S.tinted('marker', 0, 3.1, 0.1, 0, 0.62, 0xffd23f);
  const kid = S.actor('solomiia', 0, -0.95, 0, 'Idle'), dad = S.actor('dad', -3.0, -1.1, 0.5, 'Idle'), mom = S.actor('mom', -3.75, -0.5, 0.65, 'Idle'), co = S.actor('coco', 3.5, 0.1, -0.35, 'Idle'); kid.root.position.y = Y + 0.62; S.prop('stool', 0, Y, -0.95, 0, 0.64); S.prop('perch', 3.5, 0, 0.1, 0, 1.05); co.root.position.y = 1.53; co.root.scale.setScalar(1.7); arrow.visible = false; S.look([0, 1.45, 0], [0, 0.14, 1], 8.8, 4.2, true); const beat = [0, 0, 0]; let sing = 0;
  const hit = (n: number) => { beat[n + 1] = 1; S.fx.emit('note', V(n * 1.5, 2.0, 0.4), 2, { color: [0xe2503f, 0xffc93c, 0x4fb3e8][n + 1], size: 0.22, up: 1.7 }); };
  return {
    update(dt) {
      beat.forEach((b, i) => { beat[i] = Math.max(0, b - dt * 3.2); const k = base[i] * (1 + Math.sin(beat[i] * PI) * 0.26); tools[i].scale.set(k, k, k); signs[i].scale.setScalar(0.56 + beat[i] * 0.26); }); const on = beat.findIndex(b => b > 0.15); light.position.set(on < 0 ? 0 : (on - 1) * 1.5, on < 0 ? -5 : Y + 0.03, 0.1);
      const mine = m.phase === 'play' && !m.done; for (const s of signs) s.material.opacity = mine ? 1 : 0.55; arrow.visible = mine && m.hint; arrow.position.set((m.song[m.at] ?? 0) * 1.5, 2.85 + Math.sin(S.t * 6) * 0.12, 0.1); arrow.rotation.y = Math.sin(S.t * 2) * 0.4;
      kid.glance = m.phase === 'sing' ? [1.0, 0] : null; if (sing > 0 && (sing -= dt) <= 0) { co.play('Idle'); kid.setFace(''); mom.setFace(''); dad.setFace(''); }
      for (const e of m.events) { const n = Number(e.replace(/^[a-z]+/, '')); if (e.startsWith('show') || e.startsWith('hit')) { hit(n); S.audio.play(n); kid.glance = [n * 0.6, 0.1]; } if (e.startsWith('sing')) { S.audio.play(n, m.at % 2 ? 1.6 : -1.3); co.play('Dance'); sing = 1.1; kid.setFace('giggle'); mom.setFace('laugh'); dad.setFace('laugh'); S.fx.emit('note', V(3.2, 2.4, 0.4), 2, { color: 0x5fbf5a, size: 0.24, up: 1.7 }); } if (e === 'your-turn') S.audio.look(); if (e === 'bravo') { S.audio.good(); S.fx.emit('star', V(0, 2.2, 0.6), 9, { color: 0xffd23f, up: 2.2, size: 0.15, fall: 3 }); } if (e === 'oops') { S.audio.soso(); co.play('Talk'); sing = 0.7; } }
    },
    finish() { arrow.visible = false; kid.glance = null; kid.play('Dance'); kid.setFace('giggle'); co.play('Flap'); dad.play('Cheer'); mom.play('Laugh'); },
  };
}
