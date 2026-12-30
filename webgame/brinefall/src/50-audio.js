/* ---------- sound: everything is synthesised ---------- */
const Snd = {
  ac: null, vol: { master: .8, music: .7, fx: 1 }, beds: {}, room: null, lastStep: 0,
  start() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { const a = this.ac = new C(); this.out = a.createDynamicsCompressor(); this.out.threshold.value = -14; this.out.ratio.value = 5; this.mg = a.createGain(); this.out.connect(this.mg); this.mg.connect(a.destination);
      this.fx = a.createGain(); this.fx.connect(this.out); this.mu = a.createGain(); this.mu.connect(this.out);
      const n = a.sampleRate * 2, b = this.nb = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const L = a.sampleRate * 2.2, ir = a.createBuffer(2, L, a.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / L, 3.2); }
      this.rv = a.createConvolver(); this.rv.buffer = ir; this.rg = a.createGain(); this.rg.gain.value = .3; this.rv.connect(this.rg); this.rg.connect(this.out);
      this.bed('rain', 900, .6, 'highpass', 0); this.bed('wind', 300, 3, 'bandpass', 0); this.bed('hum', 90, 6, 'bandpass', 0); this.bed('water', 420, .8, 'lowpass', 0); this.music(); this.apply(); } catch (e) { this.ac = null; }
  },
  apply() { if (!this.ac) return; this.mg.gain.value = this.vol.master; this.mu.gain.value = this.vol.music; this.fx.gain.value = this.vol.fx; },
  bed(k, f, q, ty) { const a = this.ac, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; s.loop = true; fl.type = ty; fl.frequency.value = f; fl.Q.value = q; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.fx); s.start(); this.beds[k] = { g, fl }; },
  mix(m) { if (!this.ac) return; for (const k in this.beds) this.beds[k].g.gain.setTargetAtTime(m[k] || 0, this.ac.currentTime, .35); },
  env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); },
  noise(v, d, f0, f1, q = 1, ty = 'bandpass', dl = 0, wet = .3) { const a = this.ac; if (!a) return; const t = a.currentTime + dl, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.nb; s.loop = true; fl.type = ty; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); this.env(g, t, .004, v, d); s.connect(fl); fl.connect(g); g.connect(this.fx); if (wet) { const w = a.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rv); } s.start(t, Math.random()); s.stop(t + d + .1); },
  tone(v, d, f0, f1, ty = 'sine', dl = 0, wet = .2, at = .004, out) { const a = this.ac; if (!a) return; const t = a.currentTime + dl, o = a.createOscillator(), g = a.createGain(); o.type = ty; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(15, f1), t + d); this.env(g, t, at, v, d); o.connect(g); g.connect(out || this.fx); if (wet) { const w = a.createGain(); w.gain.value = wet; g.connect(w); w.connect(this.rv); } o.start(t); o.stop(t + d + at + .1); },
  /* a wet, two-formant voice for the Drowned */
  moan(v = .16, base = 90, d = 1.3) { const a = this.ac; if (!a) return; const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), w = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * rr(.9, 1.1), t); o.frequency.linearRampToValueAtTime(base * rr(1.05, 1.35), t + d * .4); o.frequency.linearRampToValueAtTime(base * .72, t + d); const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = rr(17, 26); lg.gain.value = base * .16; l.connect(lg); lg.connect(o.frequency); this.env(g, t, d * .25, v, d * .8); for (const [f, q, k] of [[rr(380, 520), 7, 1], [rr(850, 1150), 9, .5]]) { const b = a.createBiquadFilter(), bg = a.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * .7, t + d); b.Q.value = q; bg.gain.value = k * 3; o.connect(b); b.connect(bg); bg.connect(g); } g.connect(this.fx); w.gain.value = .6; g.connect(w); w.connect(this.rv); o.start(t); l.start(t); o.stop(t + d * 1.2); l.stop(t + d * 1.2); },
  play(k, v = 1) {
    if (!this.ac || v <= .01) return; const N = (...x) => { x[0] *= v; this.noise(...x); }, T = (...x) => { x[0] *= v; this.tone(...x); };
    switch (k) {
      case 'step': N(.10, .07, rr(160, 240), 80, 1, 'lowpass', 0, .1); N(.03, .04, 2200, 900, .8, 'bandpass', .01, .05); break; case 'splash': N(.13, .22, 900, 300, .7, 'bandpass', 0, .3); break;
      case 'shot': N(.95, .22, 3200, 240, .5, 'lowpass', 0, .5); T(.5, .12, 190, 50, 'triangle'); N(.2, .5, 700, 120, .5, 'lowpass', .03, .8); break;
      case 'line': N(1, .4, 1800, 90, .5, 'lowpass', 0, .7); T(.7, .25, 120, 32, 'triangle'); T(.09, .3, 1900, 700, 'sawtooth', .05); break;
      case 'flare': N(.5, .9, 2600, 900, .8, 'bandpass', 0, .5); T(.2, .5, 700, 1500, 'sine'); break; case 'dry': N(.18, .04, 2600, 1500, 3); break;
      case 'reload': N(.2, .05, 1900, 900, 4); N(.22, .05, 1200, 700, 4, 'bandpass', .35); N(.25, .06, 2600, 900, 4, 'bandpass', .8); break;
      case 'swing': N(.16, .2, 500, 1500, 1.2); break; case 'hit': N(.5, .12, 620, 120, .8, 'lowpass'); T(.35, .1, 130, 55, 'triangle'); N(.12, .15, 3400, 1500, 2, 'bandpass', .01); break;
      case 'crack': N(.4, .16, 3800, 1200, 2.4); for (let i = 0; i < 5; i++) N(.16, .05, rr(2400, 5200), 1500, 5, 'bandpass', .03 + i * rr(.03, .06)); T(.3, .14, 160, 50, 'triangle'); break;
      case 'shove': N(.25, .12, 380, 140, .8, 'lowpass'); break; case 'hurt': T(.16, .22, 260, 150, 'sawtooth'); N(.3, .12, 480, 150, .8, 'lowpass'); break;
      case 'grab': N(.35, .3, 420, 170, .8, 'lowpass'); this.moan(.22 * v, 120, .8); break; case 'moan': this.moan(.13 * v, rr(70, 105), rr(1, 1.9)); break; case 'roar': this.moan(.5 * v, 42, 2.2); N(.3, 1.3, 220, 60, 1, 'lowpass', 0, .8); break;
      case 'skit': for (let i = 0; i < 5; i++) N(.06, .025, rr(2200, 4200), 1800, 6, 'bandpass', i * .035, .15); break; case 'slam': N(.9, .4, 260, 40, .7, 'lowpass', 0, .7); T(.8, .35, 80, 26, 'sine'); break;
      case 'door': N(.2, .06, 1400, 700, 4); T(.05, .5, 190, 260, 'sawtooth', .06, .5); N(.35, .14, 240, 90, 1, 'lowpass', .55, .5); break; case 'shutter': for (let i = 0; i < 9; i++) N(.16, .07, 900 + i * 40, 500, 3, 'bandpass', i * .09, .5); break;
      case 'locked': N(.24, .05, 900, 500, 4); N(.24, .05, 800, 450, 4, 'bandpass', .12); break; case 'bang': N(.7, .28, 210, 50, .8, 'lowpass', 0, .8); T(.4, .2, 85, 40, 'sine'); N(.1, .3, 3000, 1500, 3, 'bandpass', .02, .5); break;
      case 'glass': for (let i = 0; i < 14; i++) T(.07, rr(.1, .4), rr(1800, 6200), rr(1500, 5000), 'sine', i * rr(.01, .05), .5); N(.7, .5, 5200, 1500, .6, 'highpass', 0, .6); break;
      case 'pick': T(.10, .09, 620, 640, 'triangle'); T(.10, .16, 930, 940, 'triangle', .07); break; case 'use': N(.13, .2, 2600, 900, 1); T(.08, .3, 420, 640, 'sine', .08); break; case 'ui': N(.09, .03, 1600, 900, 5, 'bandpass', 0, 0); break; case 'no': T(.12, .13, 170, 120, 'square', 0, 0); break;
      case 'power': T(.3, 1.4, 38, 100, 'sawtooth', 0, .5, .2); N(.4, .1, 1200, 300, 2); for (let i = 0; i < 4; i++) N(.12, .04, 4200, 2000, 5, 'bandpass', .3 + i * rr(.1, .3)); break;
      case 'valve': T(.09, .3, rr(420, 560), rr(500, 760), 'sawtooth', 0, .6, .05); N(.1, .3, 1300, 900, 6); break; case 'steam': N(.7, 1.8, 5200, 2400, .5, 'highpass', 0, .5); break; case 'drain': N(.5, 3.5, 500, 140, .8, 'lowpass', 0, .7); T(.3, 3, 50, 34, 'sine', 0, .4, .4); break;
      case 'thunder': N(.55, 2.8, 170, 40, .6, 'lowpass', rr(.2, 1.1), .9); break; case 'horn': for (const f of [98, 147, 196]) T(.13, 2.6, f, f * .985, 'sawtooth', 0, .9, .15); break; case 'heart': T(.32, .12, 62, 40, 'sine', 0, 0); T(.24, .14, 54, 36, 'sine', .17, 0); break;
      case 'keypad': T(.07, .07, 1180, 1180, 'square', 0, .1); break; case 'fall': N(.45, .2, 210, 60, .8, 'lowpass', 0, .3); break; case 'spin': T(.07, 3.4, 120, 620, 'triangle', 0, .3, .6); break;
      case 'good': [392, 494, 587, 784].forEach((f, i) => T(.09, .5, f, f, 'triangle', i * .09, .6)); break; case 'bad': [220, 208, 175].forEach((f, i) => T(.12, .9, f, f * .97, 'triangle', i * .28, .8)); break;
    }
  },
  /* score: a slow two-voice drone and a sparse bell line in D dorian, leaned on by tension */
  music() {
    const a = this.ac; this.tn = 0; this.drone = []; for (const [f, v] of [[36.7, .20], [73.4, .10], [110, .05], [146.8, .03]]) { const o = a.createOscillator(), g = a.createGain(), l = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = rr(-7, 7); l.type = 'lowpass'; l.frequency.value = 180; g.gain.value = 0; o.connect(l); l.connect(g); g.connect(this.mu); o.start(); this.drone.push({ o, g, l, v }); }
    this.next = a.currentTime + 2; this.step = 0;
  },
  tick(mode, tension) {
    if (!this.ac) return; const t = this.ac.currentTime; this.tn = tension; this.drone.forEach((d, i) => { d.g.gain.setTargetAtTime(d.v * (mode === 'calm' ? .28 : mode === 'title' ? .6 : .45 + tension * .75), t, .8); d.l.frequency.setTargetAtTime(mode === 'calm' ? 150 : 170 + tension * 620, t, .8); });
    if (t < this.next) return; const sc = [293.7, 329.6, 349.2, 440, 493.9, 523.3, 587.3, 659.3], calm = [0, 3, 6, 4, 2, 3, 1, 0, 3, 5, 6, 4], s = this.step++;
    if (mode === 'calm') { const f = sc[calm[s % 12]]; this.tone(.075, 2.8, f, f, 'triangle', 0, .8, .01, this.mu); if (s % 3 === 0) this.tone(.06, 4, f / 2, f / 2, 'sine', 0, .6, .05, this.mu); this.next = t + (s % 4 === 3 ? 1.7 : .85); }
    else if (mode === 'title') { const f = sc[[0, 4, 3, 2, 0, 1, 6, 4][s % 8]]; this.tone(.06, 4.5, f, f, 'sine', 0, 1, .02, this.mu); this.next = t + 2.3; }
    else if (tension > .55) { this.tone(.17, .22, 55, 44, 'triangle', 0, .2, .004, this.mu); if (s % 4 === 2) this.tone(.045, .5, 311, 293, 'sawtooth', 0, .8, .05, this.mu); this.next = t + lerp(.62, .36, tension); }
    else { if (Math.random() < .5) { const f = sc[Math.random() * 5 | 0] / 2; this.tone(.05, 5, f, f * .99, 'sine', 0, 1, .4, this.mu); } this.next = t + rr(3, 6); }
  }
};
