/** Every sound is made here from oscillators and noise. Nothing plays before the first tap or key. */
type Note = [midi: number, beats: number];
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** Four cheerful bars: chord roots with a plucky tune on top (0 = rest). */
const TUNE: Note[][] = [
  [[72, .5], [76, .5], [79, .5], [76, .5], [81, 1], [79, 1]], [[77, .5], [76, .5], [74, .5], [76, .5], [72, 1], [0, 1]],
  [[69, .5], [72, .5], [77, .5], [72, .5], [81, .5], [79, .5], [77, 1]], [[79, .5], [77, .5], [76, .5], [74, .5], [71, .5], [74, .5], [79, 1]],
  [[72, .5], [0, .5], [72, .5], [76, .5], [79, .5], [84, .5], [79, 1]], [[81, .5], [79, .5], [77, .5], [76, .5], [74, 1], [0, 1]],
  [[77, .5], [81, .5], [84, .5], [81, .5], [79, .5], [76, .5], [72, 1]], [[74, .5], [76, .5], [77, .5], [79, .5], [72, 1.5], [0, .5]],
];
const CHORDS = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50], [48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]];
const KEY = [0, 0, 2, -3, 4, -1, 5], TEMPO = [104, 132, 124, 128, 138, 134, 126];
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
  /** song 0 is the menu, 1-6 the levels */
  startMusic(song: number) { if (this.playing && this.song === song) return; this.song = song; this.bar = 0; this.playing = true; if (this.c) this.nextBar = Math.max(this.c.currentTime + 0.05, 0); }
  stopMusic() { this.playing = false; }
  /** Muffles the music in slow motion and while paused. */
  hold(on: boolean) { if (on === this.held || !this.c) return; this.held = on; this.filter.frequency.setTargetAtTime(on ? 420 : 9000, this.c.currentTime, 0.06); }
  /** Call every frame: schedules the next bar shortly before it is due. */
  update() {
    const c = this.c; if (!c || c.state !== 'running' || !this.playing) return; if (this.nextBar < c.currentTime) this.nextBar = c.currentTime + 0.02; if (this.nextBar - c.currentTime > 0.25) return;
    const beat = 60 / TEMPO[this.song], k = KEY[this.song], i = this.bar % 8, t0 = this.nextBar; let t = t0;
    for (const [n, b] of TUNE[i]) { if (n) this.pluck(hz(n + k), t, b * beat * 0.9, 0.34, this.song % 2 ? 'triangle' : 'square'); t += b * beat; }
    CHORDS[i].forEach((n, q) => { for (const at of [1, 3]) this.pluck(hz(n + 12 + k), t0 + at * beat, beat * 0.35, 0.13 + q * 0.01, 'triangle'); });
    for (const [at, n] of [[0, 0], [1.5, 2], [2, 0], [3, 1]]) this.pluck(hz(CHORDS[i][n] - 12 + k), t0 + at * beat, beat * 0.55, 0.5, 'triangle');
    if (this.song) for (let q = 0; q < 8; q++) this.hiss(t0 + q * beat / 2, 0.035, q % 2 ? 0.07 : 0.03, 7000, this.music); for (const q of [1, 3]) this.hiss(t0 + q * beat, 0.09, 0.09, 1800, this.music);
    this.bar++; this.nextBar += beat * 4;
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
  /** Mom's boots: quiet far away, thumping when she is right behind. */
  clomp(distance: number, pan: number) { const v = Math.min(0.75, 1.5 / (1 + (distance / 3.2) ** 2)); if (v < 0.03) return; this.tone(150, 52, 0.12, v, 'sine', 0, pan); this.air(0.04, v * 0.35, 900, 'lowpass'); }
  squeak(p = 1) { for (let i = 0; i < 2; i++) this.tone(900 * p, 1750 * p, 0.1, 0.11, 'sine', i * 0.13); }
  plop() { this.tone(420, 70, 0.28, 0.6); this.tone(120, 48, 0.35, 0.5, 'triangle', 0.12); this.air(0.3, 0.3, 500, 'lowpass', 120, 0.05); }
  pellets() { for (let i = 0; i < 12; i++) this.tone(520 + Math.random() * 260, 210, 0.06, 0.3, 'sine', i * 0.055); }
  scrub(distance: number) { this.air(0.16, 0.22 / (1 + distance / 5), 2400, 'bandpass', 1300); }
  gasp() { this.air(0.35, 0.3, 700, 'bandpass', 2600); this.tone(330, 620, 0.3, 0.14, 'triangle'); }
  crunch() { for (let i = 0; i < 4; i++) this.air(0.06, 0.4, 1500 + Math.random() * 1500, 'bandpass', undefined, i * 0.11); this.tone(600, 900, 0.1, 0.16, 'triangle'); }
  pick() { [76, 81, 88].forEach((n, i) => this.tone(hz(n), hz(n), 0.24, 0.24, 'triangle', i * 0.07)); }
  boost() { this.air(0.6, 0.25, 400, 'bandpass', 3200); this.tone(300, 1100, 0.45, 0.2, 'triangle'); }
  slip(gum: boolean) { if (gum) for (let i = 0; i < 3; i++) this.tone(240, 130, 0.13, 0.3, 'sawtooth', i * 0.16); else { this.air(0.35, 0.4, 900, 'bandpass', 300); this.tone(900, 260, 0.35, 0.2); } }
  duck() { this.tone(520, 880, 0.09, 0.32, 'square'); this.tone(880, 430, 0.14, 0.28, 'square', 0.1); }
  phone() { for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) this.tone(i % 2 ? 1180 : 940, i % 2 ? 1180 : 940, 0.05, 0.15, 'square', r * 0.8 + i * 0.05); }
  applause(big = true) { const n = big ? 70 : 24; for (let i = 0; i < n; i++) this.air(0.035, 0.10 + Math.random() * 0.12, 1200 + Math.random() * 1600, 'bandpass', undefined, Math.random() * (big ? 2.4 : 0.9)); }
  shutter() { [84, 91].forEach((n, i) => this.tone(hz(n), hz(n), 0.09, 0.2, 'sine', i * 0.1)); }
  bell() { for (let i = 0; i < 14; i++) this.tone(i % 2 ? 1180 : 1480, i % 2 ? 1180 : 1480, 0.08, 0.16, 'square', i * 0.075); }
  five() { this.air(0.06, 0.4, 1900, 'highpass'); this.tone(620, 940, 0.12, 0.2, 'triangle', 0.05); }
  chat() { for (let i = 0; i < 9; i++) this.tone(300 + Math.random() * 240, 260 + Math.random() * 240, 0.09, 0.14, 'triangle', i * 0.12); }
  star() { [72, 76, 79, 84, 88].forEach((n, i) => { this.tone(hz(n), hz(n), 0.4, 0.26, 'triangle', i * 0.09); this.tone(hz(n + 12), hz(n + 12), 0.25, 0.08, 'sine', i * 0.09); }); }
  near() { this.air(0.5, 0.35, 3000, 'bandpass', 200); for (let i = 0; i < 6; i++) this.tone(75, 45, 0.16, 0.6, 'sine', i * 0.32); }
  phew() { this.air(0.5, 0.22, 1800, 'bandpass', 500); this.tone(520, 780, 0.2, 0.2, 'triangle'); }
  caught() { [67, 66, 65, 60].forEach((n, i) => this.tone(hz(n), hz(n - (i === 3 ? 3 : 0.4)), i === 3 ? 0.8 : 0.24, 0.24, 'sawtooth', i * 0.24)); }
  win() { [72, 72, 72, 76, 79, 84].forEach((n, i) => this.tone(hz(n), hz(n), i === 5 ? 0.8 : 0.16, 0.26, 'square', [0, 0.13, 0.26, 0.39, 0.55, 0.74][i])); }
  laugh(p = 1) { for (let i = 0; i < 6; i++) this.tone((640 - i * 35) * p, (480 - i * 30) * p, 0.09, 0.16, 'triangle', i * 0.12); }
  splash() { this.air(0.5, 0.4, 1800, 'bandpass', 400); this.tone(500, 160, 0.2, 0.2); }
  tumble() { for (let i = 0; i < 16; i++) this.tone(180 + Math.random() * 420, 110, 0.08, 0.26, i % 3 ? 'triangle' : 'square', i * 0.09 + Math.random() * 0.05); }
  bite() { this.tone(170, 70, 0.7, 0.4, 'sawtooth'); this.air(0.5, 0.45, 1100, 'bandpass', 500, 0.05); }
  honk() { this.tone(330, 300, 0.22, 0.22, 'sawtooth'); }
  click() { this.tone(720, 980, 0.06, 0.18, 'triangle'); }
}
