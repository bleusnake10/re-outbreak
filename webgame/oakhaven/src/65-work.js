/* ---------- the bench: things you work with your hands, from close by ----------
   A post with  bench: id  brings you up to a real thing in the room. Its pieces turn, or slide, or come away in your hand and fit somewhere else, and everybody in the
   room can see them do it. Nothing on it has to be read, typed or remembered, and one pair of hands is always enough.
   BENCH[id] = {
     at: [x, y, z, yaw, pitch] or a function of V, the middle of it, looking out at you. x runs to your right, y up, z towards you
     size: [w, h]   what has to be in the picture          n: its name          h: what it wants, in one line
     make(rng, hard) -> L     how it is laid out tonight. The same on every machine, so it never has to be sent
     first(L) -> [ints]       how it stands to begin with        parts(L, s, F, V) -> [piece]
     go(L, s, a, b, person)   piece a has been turned or pushed b steps, or put in place b. Says 1 when something moved. Only the host asks
     won(L, s), done(person), next(L, s) -> [a, b]   the move a partner would make }
   piece = { id, m: mesh, p: [x, y, z], r: [rx, ry, rz], k: turn | slide | item | hole | push, hit, q: [x, y] (a long piece reaches this far each way),
     v: where it stands now, st: radians a step, ax: [x, y] and c: length of a step along it, fits(item), o: how it is drawn, rate }                                   */
const BENCH = {}, hash_ = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const Bench = {
  C: {}, A: {}, sel: null, hand: null, grip: null, hov: null, px: 0, py: 0, on: null, hot: 0,
  /* ---------- how it is laid out, and how it stands ---------- */
  lay(id) { const k = `${id} ${G.v.sd || 0} ${G.diff}`, c = this.C[id]; if (c && c.k === k) return c.L; const L = BENCH[id].make ? BENCH[id].make(mulberry((G.v.sd || 0) ^ hash_(id)), DF().set) : {}; this.C[id] = { k, L, s0: BENCH[id].first ? BENCH[id].first(L) : [] }; return L; },
  st(id) { const q = G.v.bn && G.v.bn[id]; if (q) return q; this.lay(id); return this.C[id].s0; },
  own(id) { const N = G.v.bn || (G.v.bn = {}); return N[id] || (N[id] = this.st(id).slice()); },
  parts(id) { return BENCH[id].parts(this.lay(id), this.st(id), G.flags, G.v); },
  won(id) { const B = BENCH[id]; return !!(B.won && B.won(this.lay(id), this.st(id))); },
  at(id) { const a = BENCH[id].at; return typeof a === 'function' ? a(G.v) : a; },
  frame(id) { const a = this.at(id); return M4.trs(a[0], a[1], a[2], -(a[4] || 0), a[3] || 0, 0); },
  /* where you look at it from, and the lamp that somebody has always left on */
  cam(id) {
    const sf = Math.ceil(clamp(this.sf || .19, .10, .44) * 25) / 25, as = Math.round(innerWidth / innerHeight * 20) / 20, B = BENCH[id], a = this.at(id), k = `${a.join()} ${sf} ${as}`; if (B.c_ && B.c_.k === k) return B.c_; /* it has to stand clear of the strip along the bottom, whatever the window */ const M = this.frame(id), f = B.f || 38, [w, h] = B.size, t = Math.tan(f * PI / 360), H = Math.max(h * 1.05 / (.975 - sf), w * 1.06 / as), far = H / (2 * t), d = Math.min(far, B.dmax || 99), v = B.eye || [.10, .10], q = (x, y, z) => Array.from(M4.pt(M, x, y, z)), [mx, my] = B.mid || [0, 0], dy = my - H * (sf - .025) / 2, e = q(mx + d * v[0], dy + d * v[1], d), lt = (x, y, z, r, c, m) => { const p = q(x, y, z); return { x: p[0], y: p[1], z: p[2], r, h: 0, c: c.map(v => v * m) }; }, s = Math.max(w, h), g = B.lit || 1;
    return B.c_ = { k, p: e, t: q(mx, dy, 0), /* no further back than the wall behind: a wider eye, then */ f: d < far ? Math.min(92, Math.atan(H / (2 * d)) * 360 / PI) : f, r: 0, l: [lt(-s * .55, s * .62, s * .85, s * 2.6 + .5, [1, .80, .56], .72 * g), lt(s * .75, s * .05, s * 1.15, s * 2.4 + .5, [.52, .62, .78], .30 * g)] };
  },
  /* ---------- what it looks like to everybody ---------- */
  draw(r, sc, add, dt) {
    const all = Post.all(), me = this.on; for (const pid in all) {
      const P = all[pid], id = P.bench; if (!id || P.room !== r || (P.show ? !P.show(G.flags, G.v) : false)) continue; const B = BENCH[id], M = this.frame(id), A = this.A[id] || (this.A[id] = {}), mine = me === id && G.me.st === 'man', E = mine ? (this.E = {}) : null;
      for (const q of this.parts(id)) {
        if (!q.m) { if (mine && q.k) E[q.id] = q; continue; } const p = q.p, R = q.r || [0, 0, 0]; let a = A[q.id]; if (!a) a = A[q.id] = { p: p.slice(), r: R.slice(), g: 0 }; let T = p, X = 0, Z = 0; if (mine) { E[q.id] = q; const g = this.grip; if (this.hand === q.id && this.pt && !q.stay) T = [this.pt[0], this.pt[1], .062 * (B.lift || 1)]; if (g && g.id === q.id) { if (q.k === 'turn') Z = -clamp(g.want - q.v, -.5, .5) * (q.st || PI / 2); if (q.k === 'slide') X = clamp(g.want - q.v, -.42, .42) * q.c; } }
        const k = this.hand === q.id && mine ? 26 : q.rate || 13, d = Math.hypot(T[0] - a.p[0], T[1] - a.p[1]), lift = q.k === 'item' && !(mine && this.hand === q.id) ? Math.min(.05, d * .5) : 0; a.p[0] = damp(a.p[0], T[0] + X * (q.ax ? q.ax[0] : 0), k, dt); a.p[1] = damp(a.p[1], T[1] + X * (q.ax ? q.ax[1] : 0), k, dt); a.p[2] = damp(a.p[2], T[2] + lift, k, dt); for (let i = 0; i < 3; i++) a.r[i] = damp(a.r[i], R[i] + (i === 2 ? Z : 0), k, dt); q.now = a;
        const hot = mine && (this.sel === q.id || this.hand === q.id); a.g = damp(a.g, hot ? 1 : 0, 14, dt); const o = { ...q.o }; if (a.g > .02) { const w = a.g * (q.bright || 1) * (this.hand === q.id ? .8 : 1); o.char = 1; o.tint = [.26 * w, .19 * w, .09 * w, .9]; } const m = M4.mul(M, M4.trs(a.p[0], a.p[1], a.p[2], a.r[0], a.r[1], a.r[2], q.sc || 1)); add(q.m, m, o); if (q.also) for (const x of q.also) Array.isArray(x) ? add(x[0], M4.mul(m, x[1]), x[2] === 1 ? o : x[2]) : add(x, m);
      }
      if (B.extra) B.extra(sc, add, M, this.lay(id), this.st(id), G.flags, G.v, A);
    }
  },
  /* which of its views this is: the eye goes over from one to the next */
  cut(stn) { const P = Post.def(stn), B = P && P.bench && BENCH[P.bench]; return B && B.cut ? B.cut() + this.at(P.bench)[0] : ''; },
  /* the person with their face up to it is not drawn: these are their eyes */
  hides(a) { return !!this.on && a === G.me && Cam.close > .35; },
  /* ---------- finding things with a pointer ---------- */
  screen(p) { const V_ = R3sc && R3sc.VP; if (!V_) return null; const w = V_[3] * p[0] + V_[7] * p[1] + V_[11] * p[2] + V_[15]; if (w <= .01) return null; return [(V_[0] * p[0] + V_[4] * p[1] + V_[8] * p[2] + V_[12]) / w * .5 * innerWidth + innerWidth / 2, innerHeight / 2 - (V_[1] * p[0] + V_[5] * p[1] + V_[9] * p[2] + V_[13]) / w * .5 * innerHeight, w]; },
  /* where the pointer is on the face of the thing */
  plane(x, y, z = 0) { const S_ = R3sc; if (!S_ || !S_.VP || !this.on) return null; const I = M4.inv(S_.VP), nx = x / innerWidth * 2 - 1, ny = 1 - y / innerHeight * 2, u = w => { const q = [0, 1, 2, 3].map(i => I[i] * nx + I[4 + i] * ny + I[8 + i] * w + I[12 + i]); return q.slice(0, 3).map(v => v / q[3]); }, F = M4.inv(this.frame(this.on)), a = M4.pt(F, ...u(-1)), b = M4.pt(F, ...u(.9)), t = (z - a[2]) / (b[2] - a[2] || 1e-6); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; },
  can(q) { if (!q.k || q.off) return false; if (this.hand !== null) { const h = this.E && this.E[this.hand]; return q.k === 'hole' && (!q.fits || q.fits(this.hand)) || h && q.k === 'item' && q.id !== this.hand && q.in !== undefined && !!this.E[q.in] && (!this.E[q.in].fits || this.E[q.in].fits(this.hand)); } return q.k !== 'hole'; },
  under(x, y) {
    const M = this.on && this.frame(this.on); if (!M || !this.E) return null; let b = null, bd = 1.25; for (const k in this.E) { const q = this.E[k]; if (!this.can(q)) continue; const p = q.p, e = q.q || [0, 0], a = this.screen(M4.pt(M, p[0] - e[0], p[1] - e[1], p[2])), c = this.screen(M4.pt(M, p[0] + e[0], p[1] + e[1], p[2])), m = this.screen(M4.pt(M, p[0] - e[0] + (q.hit || .05), p[1] - e[1], p[2])); if (!a || !c || !m) continue;
      const dx = c[0] - a[0], dy = c[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((x - a[0]) * dx + (y - a[1]) * dy) / L2, 0, 1) : 0, d = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t), r = Math.max(In.touch ? 24 : 12, Math.hypot(m[0] - a[0], m[1] - a[1])), s = d / r - (q.pri || 0); if (s < bd) { bd = s; b = q.id; } } return b;
  },
  /* ---------- hands ---------- */
  send(a, b) { this.wait = performance.now(); Do('bn', a, b); },
  /* what the holder of a piece can do with it */
  put(h) { const it = this.hand, q = this.E[h]; if (it === null || !q) return; const to = q.k === 'item' ? q.in : h; this.hand = null; this.grip = null; this.sel = it; if (to === (this.E[it] || {}).in) return Snd.play('ui', .5); this.send(it, to); },
  back() { if (this.hand === null) return false; this.sel = this.hand; this.hand = null; this.grip = null; Snd.play('ui', .5); return true; },
  lift(id) { this.hand = id; this.sel = id; const q = this.E[id]; this.pt = q ? [q.p[0], q.p[1] + .02] : [0, 0]; Snd.play('pick', .7); },
  use(id, n = 1) { const q = this.E && this.E[id]; if (!q || !this.can(q)) return Snd.play('locked', .3); if (this.hand !== null) return this.put(id); if (q.k === 'item') return this.lift(id); this.send(id, n); },
  down(e) {
    this.px = e.clientX; this.py = e.clientY; this.ptr = 1; const id = this.under(e.clientX, e.clientY), b = e.button || 0; this.mb = performance.now(); if (b === 2 && this.hand !== null) return this.back(); if (id === null) { if (this.hand !== null && b === 0) this.back(); return; } this.sel = id; const q = this.E[id]; if (this.hand !== null) return this.put(id); if (b === 2) { if (q.k === 'turn' || q.k === 'slide') this.use(id, -1); return; } if (b) return;
    const at = this.plane(e.clientX, e.clientY, q.p[2]); if (q.k === 'item') { this.lift(id); this.pt = at; this.grip = { id, item: 1, x: e.clientX, y: e.clientY, t: this.mb }; return; } if (q.k === 'push') { this.use(id, 1); this.grip = q.drag ? { id, draw: 1, x: e.clientX, y: e.clientY, t: this.mb } : null; return; } if (at) this.grip = { id, x: e.clientX, y: e.clientY, t: this.mb, at, v0: q.v || 0, want: q.v || 0, acc: 0, an: Math.atan2(at[1] - q.p[1], at[0] - q.p[0]), far: 0 };
  },
  move(e) {
    this.px = e.clientX; this.py = e.clientY; this.ptr = 1; const g = this.grip; if (g && Math.hypot(e.clientX - g.x, e.clientY - g.y) > (In.touch ? 10 : 5)) g.far = 1; if (this.hand !== null) { this.pt = this.plane(e.clientX, e.clientY, .06) || this.pt; const h = this.under(e.clientX, e.clientY); this.sel = h === null ? this.hand : h; return; }
    if (g && g.draw) { const h = this.under(e.clientX, e.clientY), q = h !== null && this.E[h]; if (q && q.k === 'push' && q.drag && h !== g.id) { g.id = h; this.sel = h; this.use(h, 1); } return; }
    if (!g) { const h = this.under(e.clientX, e.clientY); if (h !== null) this.sel = h; this.hov = h; return; } const q = this.E && this.E[g.id], at = q && this.plane(e.clientX, e.clientY, q.p[2]); if (!at || !g.far) return;
    if (q.k === 'turn') { const an = Math.atan2(at[1] - q.p[1], at[0] - q.p[0]); if (Math.hypot(at[0] - q.p[0], at[1] - q.p[1]) > (q.hit || .05) * .22) g.acc -= angDiff(g.an, an); g.an = an; g.want = g.v0 + g.acc / (q.st || PI / 2); } else if (q.k === 'slide') g.want = g.v0 + ((at[0] - g.at[0]) * q.ax[0] + (at[1] - g.at[1]) * q.ax[1]) / q.c;
  },
  up(e) {
    const g = this.grip; this.grip = null; if (!g || g.draw) return; if (g.item) { if (!g.far && performance.now() - g.t < 450) return; const h = this.under(e.clientX, e.clientY); if (h !== null && h !== this.hand) return this.put(h); if (g.far) this.back(); return; } if (!g.far && !g.rep) this.use(g.id, 1);
  },
  wheel(e) { const q = this.E && this.E[this.under(e.clientX, e.clientY) ?? this.sel]; if (q && this.hand === null && (q.k === 'turn' || q.k === 'slide')) { this.sel = q.id; this.send(q.id, e.deltaY > 0 ? 1 : -1); } },
  /* the next thing that way */
  step(d) {
    if (!this.E) return; const L = Object.values(this.E).filter(q => this.can(q)); if (!L.length) return; const o = this.hand !== null ? { p: this.pt } : this.E[this.sel]; if (!o) { this.sel = L[0].id; return; } const from = this.hand !== null && this.sel !== this.hand && this.E[this.sel] ? this.E[this.sel] : o, f = from.kp || from.p; let b = null, bd = 1e9; for (const q of L) { if (q === from) continue; const g = q.kp || q.p, x = (g[0] - f[0]) * d[0] + (g[1] - f[1]) * d[1], y = Math.abs((g[0] - f[0]) * d[1]) + Math.abs((g[1] - f[1]) * d[0]); if (x < .004) continue; const s = x + y * 2.1; if (s < bd) { bd = s; b = q; } }
    if (b) { this.sel = b.id; if (this.hand !== null) this.pt = [b.p[0], b.p[1] + .015]; Snd.play('ui', .5); }
  },
  keys(P) {
    const now = performance.now(), T = n => In.take(n), out = () => { if (!this.back()) Do('let'); }; if (T('bag') || T('back')) return out(); if (T('atk') && now - (this.mb || 0) > 260) return out(); const w = this.view_, alt = w && w.o || []; for (let i = 0; i < 10; i++) if (T('n' + i)) { const o = alt[(i + 9) % 10]; if (o) UI.pnGo(alt.indexOf(o)); } if (!this.E) return; const B = BENCH[P.bench]; if (B.hold) { const d = (In.k.right || In.k.lright || In.mx > .5 ? 1 : 0) - (In.k.left || In.k.lleft || In.mx < -.5 ? 1 : 0) || (T('right') ? 1 : T('left') ? -1 : 0); T('left'); T('right'); if (d) { this.ptr = 0; if (now > (this.hp || 0)) { this.hp = now + 85; this.send(...B.hold(d)); } } if (T('act') && B.fire) { this.ptr = 0; this.send(...B.fire); } return; } const q = this.E[this.sel], g = this.gk && q && q.k === 'slide' && this.gk === q.id;
    for (const [k, d] of [['left', [-1, 0]], ['right', [1, 0]], ['up', [0, 1]], ['down', [0, -1]]]) if (T(k)) { this.ptr = 0; if (g) { const v = d[0] * q.ax[0] + d[1] * q.ax[1]; if (Math.abs(v) > .5) this.send(q.id, v > 0 ? 1 : -1); else Snd.play('locked', .25); } else this.step(d); }
    if (T('act')) { this.ptr = 0; this.rp = now + 330; if (q && q.k === 'slide') { this.gk = g ? 0 : q.id; Snd.play('pick', .5); } else if (q || this.hand !== null) this.use(this.sel, 1); } if (T('spc') || T('reload')) { this.ptr = 0; this.rp = now + 330; if (!this.back() && q && q.k === 'turn') this.use(this.sel, -1); }
    /* held down, a dial goes on turning */
    const h = (In.k.act || In.hA ? 1 : 0) - (In.k.spc || In.k.reload || In.hX ? 1 : 0); if (h && q && q.k === 'turn' && q.fine && now > (this.rp || 0) && this.hand === null) { this.rp = now + 62; this.send(q.id, h); }
  },
  /* every frame, for whoever is at one */
  tick() {
    const P = UI.pnOn && Post.def(G.me.stn), id = P && P.bench || null; if (id !== this.on) { this.on = id; this.sf = 0; this.sel = this.hand = this.grip = this.hov = this.gk = null; this.E = null; this.pt = null; $('cv').style.cursor = ''; } if (!id) return; const now = performance.now(), g = this.grip, q = g && this.E && this.E[g.id];
    if (this.E && (this.sel === null || !this.E[this.sel])) { const L = Object.values(this.E).filter(q => this.can(q)); this.sel = L.length ? (L.find(q => q.main) || L[0]).id : null; } if (this.hand !== null && this.E && !this.E[this.hand]) this.hand = null;
    if (q && !g.item && !g.draw) { const d = g.want - (q.v || 0), n = Math.round(d); if (g.far && Math.abs(d) > .56 && n && (q.v !== g.lv || now - (g.ls || 0) > 260) && now - (g.ls || 0) > 34) { g.lv = q.v; g.ls = now; g.sent = 1; this.send(g.id, n); } if (!g.far && q.fine && now - g.t > 340 && now - (g.ls || 0) > 70) { g.ls = now; g.rep = 1; this.send(g.id, 1); } } $('cv').style.cursor = this.hand !== null || g ? 'grabbing' : this.hov !== null ? 'grab' : '';
  },
  /* what is written under it: a name, one line, and which keys */
  view(P, w) { const H = BENCH[P.bench].how; if (H) { w.k = In.touch ? H.t : In.gp ? H.p : H.k; this.view_ = w; return w; } const K = new Set(this.E ? Object.values(this.E).filter(q => q.k && !q.off).map(q => q.k) : []), t = K.has('turn'), s = K.has('slide'), i = K.has('item'), h = K.has('push'), pad = In.gp, L = []; if (In.touch) { if (i) L.push('Drag a piece to where it goes.'); if (t) L.push('Drag round to turn, or tap.'); if (s) L.push('Slide with a finger.'); if (h) L.push('Draw your finger over them, or tap.'); } else if (pad) { L.push('Stick: choose.'); if (i) L.push('A: pick up, put in.'); if (t) L.push('A: turn, X: turn back.'); if (s) L.push('A: take hold, then push.'); if (h) L.push('A: do it.'); } else { if (i) L.push('Drag a piece to where it goes.'); if (t) L.push('Drag round to turn, or click.'); if (s) L.push('Drag to slide.'); if (h) L.push('Click, or draw across them.'); L.push(`Or arrows and E${t ? ', Q to turn back' : ''}.`); } w.k = L.join(' '); this.view_ = w; return w; },
  /* a partner, or a tired reader's own hands */
  auto(a, dt, T = 1.5) { a.bnT = (a.bnT ?? .6) - dt; if (a.bnT > 0) return; a.bnT = T; const P = Post.def(a.stn), id = P && P.bench, B = BENCH[id], m = B && B.next && B.next(this.lay(id), this.st(id), a); if (m) Cmd.bn(a, m[0], m[1]); return m; },
  init() {
    const cv = $('cv'), on = f => e => { if (!this.on || UI.cur) return; f.call(this, e); }; cv.addEventListener('pointerdown', on(e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } this.pid = e.pointerId; Snd.start(); this.down(e); e.preventDefault(); })); cv.addEventListener('pointermove', on(this.move)); cv.addEventListener('pointerup', on(this.up)); cv.addEventListener('pointercancel', on(() => { this.grip = null; this.back(); })); cv.addEventListener('wheel', on(this.wheel), { passive: true });
  }
};
Object.assign(Cmd, {
  bn(p, a, b) {
    const P = p.st === 'man' && Post.def(p.stn), id = P && P.bench, B = BENCH[id]; if (!B || !(typeof a === 'string' || typeof a === 'number') || !(typeof b === 'string' || Number.isInteger(b)) || typeof b === 'number' && Math.abs(b) > 48) return; if (Bench.won(id)) return; const L = Bench.lay(id), s = Bench.own(id), r = B.go(L, s, a, b, p); if (!r) { if (!(p.nsT > G.t)) { p.nsT = G.t + .25; sfx('locked', p, .4); } return; } if (r !== 2) p.busyT = G.t; if (B.won && B.won(L, s) && B.done) B.done(p);
  }
});
/* a post for it: stand here, look at that */
const benchPost = (id, o) => { const P = { panel: 'bench', bench: id, order: 1, ai: (a, dt) => Bench.auto(a, dt, 3.4), view: (F, V, p) => { const B = BENCH[id], s = B.say ? B.say(F, V, p) : null; return Bench.view(P, { t: val_(B.n, V), b: s || B.h, o: P.alt ? P.alt(F, V, p).filter(Boolean) : [] }); }, hand(p, k) { if (P.use) P.use(p, k); }, ...o }; Object.defineProperty(P, 'cam', { get: () => Bench.cam(id), enumerable: true }); return P; };
