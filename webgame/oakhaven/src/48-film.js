/* ---------- the picture house's pictures ----------
   What is up on the screen of the Regent, frame by frame, and how much light it throws into the hall */
const CUTS = {
  feature: ['wall', 'face', 'boat', 'window', 'door', 'face', 'lamp', 'two', 'window', 'alone', 'wall', 'two', 'door', 'boat', 'face'],
  last: ['dead', 'window', 'alone', 'dead', 'door', 'two', 'dead', 'face'],
  trailer: ['card0', 'run', 'card1', 'scream', 'run', 'card2', 'scream'],
  board: ['trench', 'rows', 'lens', 'trench', 'hand', 'rows', 'trench', 'hand', 'lens']
};
/* shot by daylight, and printed down so the sky does not burn out */
const DAY_ = { trench: 1, rows: 1, hand: 1, lens: 1 };
const Film = {
  len: k => { const q = REELS[k]; return k.startsWith('card') ? 2.1 : (q[4] ? q[2] * 2 - 2 : q[2]) / q[3]; },
  /* which can is in the gate: it is only The Lantern Keeper until somebody threads something else */
  can(V) { const f = V && V.film, c = f && f.used && f.used[f.used.length - 1]; if (!f || !c) return ['feature', G.time || 0]; const k = c === 'board' ? 3 : (V.cans || []).indexOf(c); return k === 3 ? ['board', Math.max(0, 210 - f.t)] : k === 2 ? ['trailer', Math.max(0, 45 - f.t)] : k === 1 ? ['last', G.time] : ['feature', G.time]; },
  /* the frame that is up now, the one after it, and how far between them */
  now(time) {
    if (this.o && this.o.t === time) return this.o; const [k, at] = this.can(G && G.v), L = CUTS[k], T = this.T || (this.T = {}), all = T[k] || (T[k] = L.reduce((s, n) => s + this.len(n), 0)); let t = at % all, i = 0; while (i < L.length - 1 && t >= this.len(L[i])) t -= this.len(L[i++]);
    const [s, o, n, fps, pp, lum] = REELS[L[i]], f = t * fps, w = n < 2 ? 0 : pp ? (j => { j %= 2 * n - 2; return j < n ? j : 2 * n - 2 - j; }) : j => Math.min(n - 1, j), a = w ? w(Math.floor(f)) : 0, b = w ? w(Math.floor(f) + 1) : 0, m = fps < 8 ? f % 1 : 0, l = q => (parseInt(lum[q], 36) / 35) ** 2; return this.o = { t: time, s, a: o + a, b: o + b, m: m + (DAY_[L[i]] ? 2 : 0), l: lerp(l(a), l(b), m), k };
  },
  /* the light it gives, dark scenes and bright ones, with the shutter in it */
  shut(time) { const h = Math.sin(Math.floor(time * 18) * 91.7) * 43758.5; return .93 + .07 * (h - Math.floor(h)); },
  light(time) { const o = this.now(time); this.lv = this.lk === o.k + o.s + (o.a >> 5) ? damp(this.lv, o.l, 9, 1 / 40) : o.l; this.lk = o.k + o.s + (o.a >> 5); return (.62 + 1.30 * Math.min(.55, this.lv)) * this.shut(time); },
  sheet: (s, back) => mesh('film' + s + (back ? 'b' : ''), () => { const b = new MB(), z = back ? 2.885 : -9.53, x = back ? 5 : -5, st = S(0xffffff, P.film, .95, { e: back ? .22 : .55 }); b.rect([x, back ? 1.6 : 1.7, z], [-2 * x, 0, 0], [0, 5.2, 0], [0, 0, back ? -1 : 1], st, back ? [1, 0, 0, 1] : [0, 0, 1, 1]); b.parts = [{ o: 0, n: b.i.length, a: 'film' + s, k: 'film', hc: [0, 0, 0], g: 0 }]; return b; }),
  keep: () => G && SCN[G.scn] && SCN[G.scn].film ? ['film0', 'film1'] : [],
  /* uGrow in the shader: 0 the picture, 1 the picture with the dot in the corner, 2 to 3 the film burning, 3 to 4 white and fading */
  show(r, sc, F, V, time) {
    const f = V && V.film, on = F.film ? 1 : 0, back = likeRoom(r) === 'r_stage'; if (on) { this.was = time; this.loop = f && f.loop; this.pw = 1; } else if (this.was === undefined) return; const gone = time - this.was, o = on ? this.now(time) : this.o; if (!o || !on && (gone > (this.loop ? 3 : 1.4) || gone < 0 || !(F.proj && F.power))) return;
    if (!People.tx('film' + o.s)) { People.image('film' + o.s); return; } const c = f && !f.loop && f.t > 0 ? f.t : 99, dot = [[20, 19.6], [19.1, 18.7], [8, 7.6], [7.1, 6.7]].some(([p, q]) => c <= p && c > q) ? 1 : 0;
    sc.items.push({ mesh: this.sheet(o.s, back), tint: [o.a, o.b, o.m, 0], grow: on ? dot : this.loop ? 2 + Math.min(.99, gone / 3) : 3 + Math.min(.99, gone / 1.4), noShadow: 1 });
    if (o.s === 0 && !this.asked) { this.asked = 1; People.image('film1'); }
  }
};
