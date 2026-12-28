// =====================================================
// Áudio: efeitos e música chiptune gerados por código
// =====================================================
const rep = (s, n) => (s + ' ').repeat(n);

const SONGS = {
  title: {
    bpm: 92,
    tracks: [
      { wave: 'triangle', vol: 0.55, notes: 'A2 - - - - - - - - - - - - - - - F2 - - - - - - - - - - - - - - - C3 - - - - - - - - - - - - - - - G2 - - - - - - - - - - - - - - -' },
      { wave: 'square', vol: 0.10, notes: 'A4 . C5 . E5 . C5 . A4 . C5 . E5 . D5 . F4 . A4 . C5 . A4 . F4 . A4 . C5 . E5 . G4 . C5 . E5 . C5 . G4 . C5 . E5 . G5 . G4 . B4 . D5 . B4 . G4 . B4 . D5 . B4 .' },
    ],
    drums: 'k.......s.......',
  },
  level: {
    bpm: 128,
    tracks: [
      { wave: 'triangle', vol: 0.6, notes: rep('E2 . E3 .', 4) + rep('C2 . C3 .', 4) + rep('D2 . D3 .', 4) + rep('B1 . B2 .', 4) },
      { wave: 'square', vol: 0.09, notes: 'E4 - - G4 - - B4 - A4 - G4 - F#4 - G4 - E4 - - G4 - - C5 - B4 - A4 - G4 - - - D4 - - F#4 - - A4 - D5 - C5 - B4 - A4 - B4 - - - - - - - D#4 - F#4 - B4 - - -' },
    ],
    drums: 'k.h.s.h.k.k.s.h.',
  },
  boss: {
    bpm: 150,
    tracks: [
      { wave: 'sawtooth', vol: 0.22, notes: rep('C2 C3', 8) + rep('G#1 G#2', 4) + rep('A#1 A#2', 3) + 'B1 B2' },
      { wave: 'square', vol: 0.09, notes: 'C5 - - D#5 - - G5 - F5 - D#5 - D5 - D#5 - C5 - - D#5 - - G#5 - G5 - F5 - D#5 - D5 -' },
    ],
    drums: 'k.hsk.hsk.hsk.hs',
  },
  final: {
    bpm: 162,
    tracks: [
      { wave: 'sawtooth', vol: 0.22, notes: rep('A1 A2', 8) + rep('F1 F2', 8) + rep('G1 G2', 8) + rep('E1 E2', 4) + rep('G#1 G#2', 4) },
      { wave: 'square', vol: 0.09, notes: 'A4 - C5 - E5 - A5 - G5 - E5 - C5 - D5 - F4 - A4 - C5 - F5 - E5 - C5 - A4 - C5 - G4 - B4 - D5 - G5 - F5 - D5 - B4 - D5 - E5 - - - G#4 - - - B4 - - - E5 - - -' },
    ],
    drums: 'k.hsk.hskkhsk.hs',
  },
  victory: {
    bpm: 116,
    tracks: [
      { wave: 'triangle', vol: 0.6, notes: 'C3 - - - - - - - G2 - - - - - - - A2 - - - - - - - F2 - - - G2 - - -' },
      { wave: 'square', vol: 0.10, notes: 'C5 E5 G5 C6 - - G5 - A5 - G5 - E5 - - - G5 - F5 - E5 - D5 - C5 - D5 - E5 - G5 -' },
    ],
    drums: 'k...s...k.k.s...',
  },
};

const NOTE_IDX = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
function noteFreq(n) {
  const m = /^([A-G]#?)(\d)$/.exec(n);
  if (!m) return null;
  const midi = 12 * (parseInt(m[2]) + 1) + NOTE_IDX[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}
function parseTrack(str) {
  const toks = str.trim().split(/\s+/);
  const out = new Array(toks.length).fill(null);
  for (let i = 0; i < toks.length; i++) {
    const f = noteFreq(toks[i]);
    if (f) {
      let len = 1;
      while (toks[i + len] === '-') len++;
      out[i] = { f, len };
    }
  }
  return out;
}

const Sound = {
  ctx: null, master: null, sfx: null, mus: null, muted: false,
  seq: null, timer: null, curSong: null, pendingMusic: null,

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.6;
    this.master.connect(this.ctx.destination);
    this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.5; this.sfx.connect(this.master);
    this.mus = this.ctx.createGain(); this.mus.gain.value = 0.28; this.mus.connect(this.master);
    const len = this.ctx.sampleRate;
    const b = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    if (this.pendingMusic) { const p = this.pendingMusic; this.pendingMusic = null; this.playMusic(p); }
  },
  suspend() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); },
  resume() { if (this.ctx && this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); },
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.6;
  },
  toneAt(f, t, dur, type = 'square', vol = 0.3, slide = 0, dest) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || this.sfx);
    o.start(t); o.stop(t + dur + 0.02);
  },
  tone(f, dur, type, vol, slide = 0, when = 0) {
    if (!this.ctx) return;
    this.toneAt(f, this.ctx.currentTime + when, dur, type, vol, slide);
  },
  noiseAt(t, dur, vol = 0.3, freq = 2000, ftype = 'lowpass', dest) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = ftype; f.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, ftype = 'lowpass', when = 0) {
    if (!this.ctx) return;
    this.noiseAt(this.ctx.currentTime + when, dur, vol, freq, ftype);
  },

  play(n) {
    if (this.onPlay) this.onPlay(n); // multijogador: o anfitrião repassa os sons
    if (!this.ctx || this.muted) return;
    switch (n) {
      case 'arrow': this.noise(0.08, 0.15, 4000, 'highpass'); this.tone(500, 0.07, 'triangle', 0.15, 400); break;
      case 'slash': this.noise(0.12, 0.25, 2500, 'bandpass'); this.tone(320, 0.08, 'sawtooth', 0.06, -150); break;
      case 'thrust': this.tone(180, 0.12, 'sawtooth', 0.1, 420); this.noise(0.08, 0.12, 3000, 'highpass'); break;
      case 'bonk': this.tone(170, 0.12, 'square', 0.18, -80); this.tone(620, 0.3, 'triangle', 0.15, -40); break;
      case 'emp': this.tone(1300, 0.12, 'sine', 0.18, -1000); break;
      case 'block': this.tone(900, 0.06, 'square', 0.12, 300); this.tone(1400, 0.08, 'triangle', 0.1, 0, 0.04); break;
      case 'alarm': this.tone(880, 0.12, 'square', 0.1); this.tone(660, 0.12, 'square', 0.1, 0, 0.13); this.tone(880, 0.12, 'square', 0.1, 0, 0.26); break;
      case 'zap': this.tone(1600, 0.15, 'sawtooth', 0.06, -1200); this.noise(0.1, 0.1, 5000, 'highpass'); break;
      case 'whip': this.noise(0.05, 0.12, 2000, 'bandpass'); this.noise(0.04, 0.3, 5000, 'highpass', 0.08); this.tone(1800, 0.03, 'square', 0.08, -1200, 0.08); break;
      case 'hit': this.noise(0.06, 0.2, 1500); this.tone(160, 0.06, 'square', 0.08, -60); break;
      case 'edie': this.noise(0.28, 0.3, 900); this.tone(320, 0.22, 'square', 0.1, -260); break;
      case 'hurt': this.tone(240, 0.22, 'sawtooth', 0.22, -160); this.noise(0.1, 0.2, 1200); break;
      case 'pickup': this.tone(660, 0.08, 'square', 0.13); this.tone(880, 0.08, 'square', 0.13, 0, 0.07); this.tone(1320, 0.14, 'square', 0.13, 0, 0.14); break;
      case 'heal': this.tone(523, 0.1, 'triangle', 0.25); this.tone(784, 0.18, 'triangle', 0.25, 0, 0.09); break;
      case 'dash': this.noise(0.14, 0.18, 2500, 'highpass'); break;
      case 'special': this.tone(200, 0.5, 'sawtooth', 0.14, 700); this.tone(400, 0.5, 'square', 0.08, 900); this.noise(0.4, 0.15, 3000, 'bandpass'); break;
      case 'explode': this.noise(0.5, 0.45, 700); this.tone(110, 0.4, 'square', 0.18, -70); break;
      case 'bigexplode': this.noise(1.2, 0.55, 500); this.tone(80, 1.0, 'sawtooth', 0.25, -50); break;
      case 'gate': [0, 0.1, 0.2, 0.3].forEach((w, i) => this.tone(330 * Math.pow(1.26, i), 0.15, 'square', 0.12, 0, w)); break;
      case 'select': this.tone(440, 0.05, 'square', 0.1); break;
      case 'confirm': this.tone(660, 0.06, 'square', 0.12); this.tone(990, 0.12, 'square', 0.12, 0, 0.06); break;
      case 'blip': this.tone(900 + Math.random() * 200, 0.025, 'square', 0.035); break;
      case 'bossroar': this.tone(90, 1.2, 'sawtooth', 0.3, -50); this.noise(1.0, 0.25, 400); break;
      case 'eshoot': this.tone(520, 0.08, 'square', 0.06, -250); break;
      case 'warn': this.tone(880, 0.08, 'square', 0.08); this.tone(880, 0.08, 'square', 0.08, 0, 0.12); break;
      case 'suck': this.noise(2.5, 0.12, 600, 'bandpass'); this.tone(100, 2.5, 'sawtooth', 0.05, 60); break;
      case 'laser': this.tone(140, 0.6, 'sawtooth', 0.12, 60); break;
      case 'win': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'square', 0.12, 0, i * 0.12)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.2, 0, i * 0.2)); break;
    }
  },

  playMusic(name) {
    if (!this.ctx) { this.pendingMusic = name; return; }
    if (this.curSong === name) return;
    this.stopMusic();
    const s = SONGS[name];
    if (!s) return;
    this.curSong = name;
    this.seq = { song: s, step: 0, next: this.ctx.currentTime + 0.1, parsed: s.tracks.map((t) => parseTrack(t.notes)) };
    this.timer = setInterval(() => this.schedule(), 25);
  },
  stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null; this.seq = null; this.curSong = null;
  },
  schedule() {
    if (!this.seq || !this.ctx) return;
    const sd = 60 / this.seq.song.bpm / 4;
    while (this.seq.next < this.ctx.currentTime + 0.12) {
      this.playStep(this.seq.step, this.seq.next, sd);
      this.seq.next += sd;
      this.seq.step++;
    }
  },
  playStep(i, t, sd) {
    const s = this.seq.song;
    s.tracks.forEach((tr, k) => {
      const notes = this.seq.parsed[k];
      const n = notes[i % notes.length];
      if (n) this.toneAt(n.f, t, sd * n.len * 0.95, tr.wave, tr.vol, 0, this.mus);
    });
    const d = s.drums[i % s.drums.length];
    if (d === 'k') this.toneAt(150, t, 0.14, 'sine', 0.7, -110, this.mus);
    else if (d === 's') this.noiseAt(t, 0.1, 0.35, 1800, 'highpass', this.mus);
    else if (d === 'h') this.noiseAt(t, 0.03, 0.15, 7000, 'highpass', this.mus);
  },
};
