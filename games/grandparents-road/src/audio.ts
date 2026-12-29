/** Every sound is made here from oscillators and noise. Nothing plays before the first tap or key. */
type Note = [midi: number, beats: number];
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** One tune per drive (0 = menu). Eight bars each: chord roots with a plucky tune on top (0 = rest). Drive 4 is a lullaby in three. */
const A: Note[][] = [
  [[79, .5], [76, .5], [72, .5], [76, .5], [79, 1], [84, 1]], [[83, .5], [79, .5], [76, .5], [79, .5], [83, 1.5], [0, .5]], [[81, .5], [77, .5], [72, .5], [77, .5], [81, 1], [84, 1]], [[79, .5], [81, .5], [79, .5], [77, .5], [74, 1.5], [0, .5]],
  [[76, .75], [77, .25], [79, 1], [76, .5], [72, .5], [74, 1]], [[76, .5], [79, .5], [83, .5], [79, .5], [76, 1], [0, 1]], [[77, .5], [76, .5], [74, .5], [77, .5], [81, 1], [79, 1]], [[74, .5], [76, .5], [77, .5], [71, .5], [72, 1.5], [0, .5]],
];
const B: Note[][] = [
  [[72, .5], [72, .5], [76, .5], [72, .5], [79, 1], [76, 1]], [[74, .5], [74, .5], [77, .5], [74, .5], [81, 1], [77, 1]], [[79, .5], [78, .5], [79, .5], [76, .5], [72, 1], [0, 1]], [[74, .5], [71, .5], [74, .5], [77, .5], [79, 1], [0, 1]],
  [[84, .5], [83, .5], [84, .5], [79, .5], [76, 1], [79, 1]], [[81, .5], [77, .5], [74, .5], [77, .5], [81, 1], [0, 1]], [[79, .5], [77, .5], [76, .5], [74, .5], [72, .5], [76, .5], [79, 1]], [[77, .5], [74, .5], [71, .5], [74, .5], [72, 1.5], [0, .5]],
];
const W: Note[][] = [
  [[84, .5], [79, .5], [76, .5], [79, .5], [84, .5], [86, .5], [88, 1]], [[81, .5], [76, .5], [72, .5], [76, .5], [81, 1], [0, 1]], [[77, .5], [81, .5], [84, .5], [81, .5], [77, 1], [76, 1]], [[79, .5], [83, .5], [86, .5], [83, .5], [79, 1], [0, 1]],
  [[88, .5], [86, .5], [84, .5], [79, .5], [76, .5], [79, .5], [84, 1]], [[81, .5], [83, .5], [84, .5], [81, .5], [76, 1], [0, 1]], [[77, .5], [79, .5], [81, .5], [84, .5], [86, 1], [84, 1]], [[83, .5], [81, .5], [79, .5], [74, .5], [72, 1.5], [0, .5]],
];
const N: Note[][] = [[[79, 1.5], [76, .5], [72, 1]], [[81, 1.5], [79, .5], [76, 1]], [[77, 1], [76, 1], [74, 1]], [[79, 2.5], [0, .5]], [[84, 1.5], [79, .5], [76, 1]], [[81, 1.5], [77, .5], [74, 1]], [[76, 1], [74, 1], [71, 1]], [[72, 2.5], [0, .5]]];
/** Drive 5 bounces, drive 6 is a parrot's march that keeps repeating itself. */
const F: Note[][] = [
  [[72, .5], [79, .5], [0, .5], [79, .5], [84, 1], [79, 1]], [[77, .5], [81, .5], [0, .5], [81, .5], [84, 1], [81, 1]], [[79, .5], [83, .5], [0, .5], [83, .5], [86, 1], [83, 1]], [[84, .5], [83, .5], [81, .5], [79, .5], [76, 1], [0, 1]],
  [[72, .5], [79, .5], [0, .5], [79, .5], [84, .5], [86, .5], [88, 1]], [[81, .5], [84, .5], [0, .5], [84, .5], [81, 1], [77, 1]], [[79, .5], [77, .5], [74, .5], [77, .5], [79, 1], [83, 1]], [[84, 1], [79, .5], [76, .5], [72, 1.5], [0, .5]],
];
const P: Note[][] = [
  [[76, .5], [77, .5], [79, 1], [76, .5], [77, .5], [79, 1]], [[81, .5], [79, .5], [77, 1], [81, .5], [79, .5], [77, 1]], [[74, .5], [76, .5], [77, 1], [74, .5], [76, .5], [77, 1]], [[79, .5], [77, .5], [76, .5], [74, .5], [72, 1], [0, 1]],
  [[84, .5], [83, .5], [84, 1], [84, .5], [83, .5], [84, 1]], [[81, .5], [84, .5], [81, .5], [77, .5], [81, 1], [0, 1]], [[79, .5], [79, .5], [83, .5], [79, .5], [77, .5], [74, .5], [71, 1]], [[72, .5], [76, .5], [79, .5], [76, .5], [72, 1.5], [0, .5]],
];
const SONGS: { tune: Note[][]; key: number; tempo: number; beats: number; chords: number[][] }[] = [];
const CH = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50], [48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]], CB = [[48, 52, 55], [50, 53, 57], [48, 52, 55], [43, 47, 50], [48, 52, 55], [50, 53, 57], [48, 52, 55], [43, 47, 50]], CF = [[48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55], [48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]], CP = [[48, 52, 55], [41, 45, 48], [50, 53, 57], [43, 47, 50], [48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]], CN = [[48, 52, 55], [41, 45, 48], [50, 53, 57], [48, 52, 55], [48, 52, 55], [41, 45, 48], [43, 47, 50], [48, 52, 55]];
SONGS.push({ tune: A, key: -3, tempo: 96, beats: 4, chords: CH }, { tune: A, key: 0, tempo: 118, beats: 4, chords: CH }, { tune: B, key: 2, tempo: 116, beats: 4, chords: CB }, { tune: W, key: -2, tempo: 112, beats: 4, chords: CH }, { tune: N, key: -5, tempo: 84, beats: 3, chords: CN }, { tune: F, key: 1, tempo: 120, beats: 4, chords: CF }, { tune: P, key: -1, tempo: 114, beats: 4, chords: CP });
export class Audio {
  private c: AudioContext | null = null; private master!: GainNode; private music!: GainNode; private filter!: BiquadFilterNode; private noise!: AudioBuffer;
  private muted = false; private bar = 0; private nextBar = 0; private song = 0; private playing = false; private held = false; level = 0;
  get state() { return this.c?.state ?? 'none'; }
  /** Call from a tap or key handler. */
  unlock() {
    if (!this.c) {
      this.c = new AudioContext({ latencyHint: 'interactive' }); const c = this.c;
      this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 0.8; const squash = c.createDynamicsCompressor(); this.master.connect(squash).connect(c.destination);
      this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 9000; this.music = c.createGain(); this.music.gain.value = 0.32; this.music.connect(this.filter).connect(this.master);
      this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.nextBar = c.currentTime + 0.1;
    }
    if (!document.hidden && this.c.state !== 'running') void this.c.resume();
  }
  hidden(h: boolean) { if (!this.c) return; if (h) void this.c.suspend(); else { void this.c.resume(); this.nextBar = Math.max(this.nextBar, this.c.currentTime + 0.05); } }
  setMuted(m: boolean) { this.muted = m; if (this.c) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.c.currentTime, 0.02); }
  /** song 0 is the menu, 1-6 the drives */
  startMusic(song: number) { if (this.playing && this.song === song) return; this.song = song; this.bar = 0; this.playing = true; if (this.c) this.nextBar = Math.max(this.c.currentTime + 0.05, 0); }
  stopMusic() { this.playing = false; }
  /** Muffles the music in slow motion and while paused. */
  hold(on: boolean) { if (on === this.held || !this.c) return; this.held = on; this.filter.frequency.setTargetAtTime(on ? 420 : 9000, this.c.currentTime, 0.06); }
  /** Call every frame: schedules the next bar shortly before it is due. */
  update() {
    const c = this.c; if (!c || c.state !== 'running' || !this.playing) return; if (this.nextBar < c.currentTime) this.nextBar = c.currentTime + 0.02; if (this.nextBar - c.currentTime > 0.25) return;
    const S = SONGS[this.song], soft = S.beats === 3, beat = 60 / S.tempo, i = this.bar % 8, t0 = this.nextBar; let t = t0;
    for (const [n, b] of S.tune[i]) { if (n) this.pluck(hz(n + S.key), t, b * beat * (soft ? 1.3 : 0.9), soft ? 0.24 : 0.32, soft ? 'sine' : 'triangle'); t += b * beat; }
    S.chords[i].forEach((n, q) => { for (const at of soft ? [1, 2] : [1, 3]) this.pluck(hz(n + 12 + S.key), t0 + at * beat, beat * (soft ? 0.8 : 0.35), soft ? 0.07 : 0.12 + q * 0.01, 'triangle'); });
    for (const [at, n] of soft ? [[0, 0]] : [[0, 0], [1.5, 2], [2, 0], [3, 1]]) this.pluck(hz(S.chords[i][n] - 12 + S.key), t0 + at * beat, beat * (soft ? 1.6 : 0.55), soft ? 0.28 : 0.46, 'triangle');
    if (this.song && !soft) { for (let q = 0; q < 8; q++) this.hiss(t0 + q * beat / 2, 0.035, q % 2 ? 0.06 : 0.025, 7000, this.music); for (const q of [1, 3]) this.hiss(t0 + q * beat, 0.09, 0.08, 1800, this.music); }
    this.bar++; this.nextBar += beat * S.beats;
  }
  private pluck(f: number, t: number, len: number, vol: number, type: OscillatorType) {
    const c = this.c!, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; const v = type === 'square' ? vol * 0.35 : vol; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + len + 0.05); o.connect(g).connect(this.music); o.start(t); o.stop(t + len + 0.08);
  }
  private hiss(t: number, len: number, vol: number, freq: number, out: AudioNode = this.master, type: BiquadFilterType = 'highpass', to?: number) {
    const c = this.c!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); if (to) f.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
  }
  /** A tone that slides from f0 to f1. */
  private tone(f0: number, f1: number, len: number, vol: number, type: OscillatorType = 'sine', delay = 0, pan = 0) {
    const c = this.c; if (!c || c.state !== 'running') return; const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, pan)); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, len / 4)); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g).connect(p).connect(this.master); o.start(t); o.stop(t + len + 0.02);
  }
  private air(len: number, vol: number, freq: number, type: BiquadFilterType = 'bandpass', to?: number, delay = 0) { if (this.c?.state === 'running') this.hiss(this.c.currentTime + delay, len, vol, freq, this.master, type, to); }
  private motor: { o: OscillatorNode; o2: OscillatorNode; g: GainNode; f: BiquadFilterNode; rub: AudioBufferSourceNode; rg: GainNode } | null = null;
  /** The car: engine hum by speed, and the stitched edge of the road. Call every frame. */
  engine(v: number, rumble: boolean, quiet = false) {
    const c = this.c; if (!c || c.state !== 'running') return;
    if (!this.motor) { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), rub = c.createBufferSource(), rg = c.createGain(), rf = c.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = rg.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(this.master); rub.buffer = this.noise; rub.loop = true; rf.type = 'lowpass'; rf.frequency.value = 160; rub.connect(rf).connect(rg).connect(this.master); o.start(); o2.start(); rub.start(); this.motor = { o, o2, g, f, rub, rg }; }
    const m = this.motor, t = c.currentTime, k = v / 12, q = quiet ? 0.45 : 1; m.o.frequency.setTargetAtTime(44 + k * 42, t, 0.1); m.o2.frequency.setTargetAtTime(88 + k * 85, t, 0.1); m.f.frequency.setTargetAtTime(160 + k * 220, t, 0.1); m.g.gain.setTargetAtTime(v < 0 ? 0 : (0.045 + k * 0.05) * q, t, 0.08); m.rg.gain.setTargetAtTime(rumble ? 0.55 * q : 0, t, 0.04);
  }
  /** Comic mumbling instead of speech: one short syllable per few letters. */
  mumble(who: string, text: string, soft = false) {
    const V: Record<string, [number, OscillatorType]> = { mom: [330, 'triangle'], dad: [140, 'sawtooth'], solomiia: [470, 'triangle'], vira: [290, 'triangle'], volodia: [115, 'sawtooth'], nadiia: [310, 'triangle'], ihor: [155, 'sawtooth'], goose: [300, 'sawtooth'], kate: [355, 'triangle'], coco: [640, 'square'] }, [f, type] = V[who] ?? V.mom; if (who === 'goose') return this.honk(); if (who === 'coco') { const n = Math.min(7, Math.max(2, Math.round(text.length / 4))); for (let i = 0; i < n; i++) this.tone(520 + Math.random() * 260, 900 + Math.random() * 300, 0.07, 0.055, 'square', i * 0.12); return; }
    const n = Math.min(9, Math.max(2, Math.round(text.length / 4))), v = (type === 'sawtooth' ? 0.07 : 0.13) * (soft ? 0.4 : 1), up = /[?!]$/.test(text) ? 1.25 : 0.9; for (let i = 0; i < n; i++) { const p = f * (0.9 + Math.random() * 0.25) * (i === n - 1 ? up : 1); this.tone(p, p * (0.92 + Math.random() * 0.2), 0.085, v, type, i * 0.105); }
  }
  bump(big: boolean) { this.tone(130, 55, 0.18, 0.55); this.air(0.08, 0.3, 700, 'lowpass'); if (big) this.tone(240, 420, 0.22, 0.16, 'triangle', 0.06); }
  boing() { this.tone(170, 520, 0.3, 0.3, 'triangle'); this.tone(520, 260, 0.35, 0.16, 'triangle', 0.3); }
  button(n: number) { const s = [72, 74, 76, 79, 81, 84, 86, 88][n % 8]; this.tone(hz(s), hz(s), 0.18, 0.18, 'triangle'); this.tone(hz(s + 12), hz(s + 12), 0.1, 0.06); }
  scream() { this.tone(520, 1050, 0.25, 0.16, 'triangle'); this.tone(1050, 820, 0.6, 0.15, 'triangle', 0.25); for (let i = 0; i < 5; i++) this.tone(900, 980, 0.08, 0.08, 'sine', 0.3 + i * 0.1); }
  sing() { [76, 79, 84, 81, 79, 76, 79].forEach((n, i) => this.tone(hz(n), hz(n) * 1.006, 0.24, 0.2, 'sine', i * 0.19)); }
  lullaby() { [79, 76, 79, 76, 72, 74, 72].forEach((n, i) => this.tone(hz(n - 5), hz(n - 5), 0.34, 0.12, 'sine', i * 0.26)); }
  squeal(p = 1) { for (let i = 0; i < 3; i++) this.tone(900 * p, 1900 * p, 0.11, 0.12, 'sine', i * 0.15); }
  purr() { for (let i = 0; i < 14; i++) this.air(0.045, 0.14, 180, 'lowpass', undefined, i * 0.065); }
  look() { this.tone(hz(84), hz(91), 0.16, 0.15, 'sine'); this.tone(hz(91), hz(96), 0.2, 0.12, 'sine', 0.13); }
  bubbles() { for (let i = 0; i < 12; i++) this.tone(500 + Math.random() * 700, 1100 + Math.random() * 700, 0.07, 0.11, 'sine', i * 0.09); }
  moo() { this.tone(190, 150, 0.75, 0.24, 'sawtooth'); this.tone(150, 175, 0.3, 0.14, 'sawtooth', 0.7); }
  dryer() { this.air(1.3, 0.24, 1100, 'bandpass', 1500); this.tone(210, 240, 1.3, 0.05, 'sawtooth'); }
  whoosh() { this.air(0.45, 0.25, 500, 'bandpass', 2400); }
  phone() { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) this.tone(i % 2 ? 1180 : 940, i % 2 ? 1180 : 940, 0.05, 0.12, 'square', r * 0.8 + i * 0.05); }
  honk(p = 1) { this.tone(310 * p, 280 * p, 0.17, 0.2, 'sawtooth'); this.tone(620 * p, 540 * p, 0.17, 0.07, 'square'); this.tone(290 * p, 250 * p, 0.2, 0.18, 'sawtooth', 0.2); }
  /** The car's horn: the ordinary one or one from the garage. */
  horn(kind?: string) { if (kind === 'horn-duck') { for (const d of [0, 0.22]) { this.tone(560, 900, 0.08, 0.3, 'square', d); this.tone(900, 430, 0.12, 0.26, 'square', d + 0.09); } } else if (kind === 'horn-cow') this.moo(); else if (kind === 'horn-parrot') this.squawk(); else if (kind === 'horn-opera') [72, 76, 79, 84].forEach((n, i) => { for (const w of [0.995, 1.006]) this.tone(hz(n) * w, hz(n) * w, i === 3 ? 1.1 : 0.2, 0.11, 'sawtooth', i * 0.17); }); else { this.tone(415, 415, 0.32, 0.14, 'square'); this.tone(523, 523, 0.32, 0.12, 'square'); } }
  /** Coco. */
  squawk() { for (const d of [0, 0.2]) { this.tone(700, 1350, 0.09, 0.13, 'sawtooth', d); this.tone(1350, 620, 0.13, 0.12, 'sawtooth', d + 0.08); } }
  /** A balloon: caught, filled, tied, let go. */
  catchIt(n: number) { this.tone(300 + n * 45, 900 + n * 60, 0.13, 0.22, 'sine'); this.tone(hz(76 + n), hz(76 + n), 0.22, 0.16, 'triangle', 0.1); }
  puff(k: number) { this.air(0.13, 0.16, 500 + k * 900, 'bandpass', 900 + k * 1200); }
  whizz() { for (let i = 0; i < 9; i++) this.tone(420 - i * 22 + (i % 2) * 130, 330 - i * 20 + (i % 2) * 130, 0.16, 0.13, 'sawtooth', i * 0.15); }
  brush() { this.air(0.5, 0.2, 1700, 'bandpass', 700); } snap() { this.air(0.05, 0.35, 3200, 'highpass'); this.tone(1500, 700, 0.06, 0.16, 'square', 0.05); }
  /** The three instruments: -1 drum, 0 horn, 1 bell. `off` makes Coco sing out of tune. */
  play(n: number, off = 0) { const d = Math.pow(2, off / 12); if (off) { const f = hz([67, 72, 79][n + 1]) * d; this.tone(f, f * 1.05, 0.2, 0.09, 'square'); return; } if (n < 0) { this.tone(190, 70, 0.22, 0.6); this.air(0.06, 0.25, 900, 'lowpass'); } else if (n) { this.tone(hz(91), hz(91), 0.7, 0.2); this.tone(hz(98), hz(98), 0.4, 0.07); } else { this.tone(hz(72), hz(72), 0.26, 0.15, 'sawtooth'); this.tone(hz(76), hz(76), 0.26, 0.08, 'sawtooth'); } }
  pour(k: number) { this.tone(220 + k * 520, 240 + k * 540, 0.07, 0.13, 'sine'); }
  foam() { this.air(0.9, 0.35, 2600, 'highpass'); this.boing(); }
  good() { [79, 84, 88].forEach((n, i) => this.tone(hz(n), hz(n), 0.22, 0.2, 'triangle', i * 0.07)); }
  soso() { this.tone(hz(72), hz(69), 0.22, 0.16, 'triangle'); }
  splat() { this.air(0.18, 0.4, 900, 'lowpass', 200); this.tone(260, 90, 0.2, 0.3); }
  /** A small, silly "blurp". */
  blurp(soft = false) { const v = soft ? 0.35 : 1; for (let i = 0; i < 5; i++) this.tone(300 - i * 22, 130 + (i % 2) * 90, 0.15, 0.2 * v, 'triangle', i * 0.2); this.air(0.9, 0.16 * v, 600, 'lowpass', 260); }
  /** Mom sees something. */
  blip() { this.tone(hz(83), hz(83), 0.09, 0.14, 'triangle'); this.tone(hz(88), hz(88), 0.12, 0.14, 'triangle', 0.1); }
  crinkle() { for (let i = 0; i < 7; i++) this.air(0.05, 0.2, 2500 + (i % 3) * 700, 'bandpass', undefined, i * 0.06); }
  munch() { for (let i = 0; i < 4; i++) { this.air(0.09, 0.24, 1300, 'bandpass', 700, i * 0.32); this.tone(170, 120, 0.08, 0.12, 'triangle', i * 0.32); } }
  /** The gum: blown up, and gone. */
  blowGum() { for (let i = 0; i < 5; i++) this.tone(210 + i * 70, 300 + i * 95, 0.16, 0.13, 'sine', i * 0.13); this.air(0.7, 0.12, 500, 'bandpass', 1500); this.tone(420, 980, 0.3, 0.2, 'triangle', 0.65); }
  popGum() { this.air(0.09, 0.6, 2200, 'bandpass', 500); this.tone(900, 130, 0.12, 0.35, 'square'); this.tone(300, 520, 0.18, 0.14, 'sine', 0.12); }
  clank() { for (let i = 0; i < 5; i++) this.tone(900 + Math.random() * 900, 700, 0.09, 0.12, 'triangle', i * 0.05); }
  pling() { [96, 91].forEach((n, i) => this.tone(hz(n), hz(n), 0.4, 0.16, 'sine', i * 0.1)); }
  note(i: number) { const n = [79, 76, 79, 76, 72, 74, 76, 77, 74, 72][i % 10]; this.tone(hz(n), hz(n), 0.5, 0.24, 'triangle'); this.tone(hz(n - 12), hz(n - 12), 0.6, 0.12); }
  toy() { this.tone(1000, 2100, 0.09, 0.16, 'square'); this.tone(2100, 1200, 0.1, 0.12, 'square', 0.1); }
  woof() { for (const d of [0, 0.18]) this.tone(230, 120, 0.11, 0.2, 'sawtooth', d); }
  bell() { for (let i = 0; i < 6; i++) this.tone(hz(i % 2 ? 84 : 79), hz(i % 2 ? 84 : 79), 0.3, 0.1, 'triangle', i * 0.3); }
  sizzle() { this.air(1.6, 0.12, 5200, 'highpass'); }
  blow() { this.air(0.7, 0.3, 1500, 'bandpass', 500); }
  cheer() { for (let i = 0; i < 60; i++) this.air(0.035, 0.08 + Math.random() * 0.1, 1200 + Math.random() * 1600, 'bandpass', undefined, Math.random() * 1.8); for (const d of [0, 0.12, 0.25]) this.tone(420 + d * 500, 760 + d * 500, 0.35, 0.1, 'triangle', d); }
  star() { [72, 76, 79, 84, 88].forEach((n, i) => { this.tone(hz(n), hz(n), 0.4, 0.24, 'triangle', i * 0.09); this.tone(hz(n + 12), hz(n + 12), 0.25, 0.08, 'sine', i * 0.09); }); }
  late() { [67, 65, 64, 60].forEach((n, i) => this.tone(hz(n), hz(n - (i === 3 ? 2 : 0)), i === 3 ? 0.7 : 0.22, 0.17, 'triangle', i * 0.22)); }
  win() { [72, 72, 72, 76, 79, 84].forEach((n, i) => this.tone(hz(n), hz(n), i === 5 ? 0.8 : 0.16, 0.24, 'square', [0, 0.13, 0.26, 0.39, 0.55, 0.74][i])); }
  laugh(p = 1) { for (let i = 0; i < 6; i++) this.tone((640 - i * 35) * p, (480 - i * 30) * p, 0.09, 0.15, 'triangle', i * 0.12); }
  tick() { this.tone(1200, 900, 0.05, 0.12, 'square'); }
  sneeze() { this.air(0.5, 0.12, 900, 'bandpass', 2400); }
  click() { this.tone(720, 980, 0.06, 0.18, 'triangle'); }
}
