/* ---------- the camera ----------
   It stands behind whoever is being watched, a little to one side of them, and it is as solid as they are: it never leaves the room they are in, and it goes through a doorway after them.
     yaw pitch          where the look is. The player turns it, and walks by it. What is in the middle of the picture is what gets used, struck or shot at
     up back out lens   how high above the floor it turns, how far behind, how far to the side, and how wide it sees. They ease from one way of standing to the next
     arm sh             how far back and to the side it has really got, with the walls and the furniture where they are
   A close look at something (a bench, a face) takes over from it and hands back to it, and the one runs into the other. Story shots are not its business. */
const Cam = {
  S: {}, room: '', key: '', now: null, from: null, bt: 9, T: 0, close: 0,
  yaw: PI, pitch: -.08, goal: null, lookT: -9, up: 1.5, back: 1.74, out: .42, lens: 47, arm: 1.74, sh: .42, side: 0, sd: 1, sT: 0, py: 0, ly: 0, vx: 0, vy: 0, snap: 1, lost: 0, in_: null, tr: null, hit: null, at: null, wet: 0, fev: 0,
  LO: -.80, HI: .74, REST: -.08,
  fwd(y = this.yaw, p = this.pitch) { const c = Math.cos(p); return [Math.sin(y) * c, Math.sin(p), Math.cos(y) * c]; },

  /* ---------- where the lens may be ---------- */
  /* what there is in a room to keep clear of. A post is too thin to be pushed in front of: the arm swings past it */
  of(id) {
    const s = Stage.get(id), o = this.S[id]; if (o && o.s === s) return o; const R = s.R, big = [], thin = []; for (const b of s.solids.map(this.as)) (b[5] && b[5] < .22 || Math.max(b[2] - b[0], b[3] - b[1]) < .46 ? thin : big).push(b);
    const ways = DOORS[id].filter(d => d.k !== 'up' && d.k !== 'hatch').map(d => { const st = d.k === 'stair' || d.k === 'down', two = d.L.style === 'double' || d.L.style === 'glass'; return { d, deep: (st ? 2.02 : Math.max(1.5, (two ? d.w / 2 : NOLEAF(d.L) ? 1 : d.w) + .30)) - .24, half: Math.max(.06, d.w / 2 - .22), h: doorH(d.L) - .15, y: Stage.ht(s, d.ix, d.iz) }; });
    return this.S[id] = { s, W: s.W / 2 - .24, D: s.D / 2 - .24, top: R.out || R.open ? 40 : R.h - .18, big, thin, ways };
  },
  /* bars: a shot goes through them, and a lens does not. What is solid may say how high it is to a camera */
  as: b => b.cam ? [b[0], b[1], b[2], b[3], b.cam, b[5]] : b,
  /* a doorway is somewhere to stand if nothing hangs in it, if you are on your way through it, or if you are in it already */
  may(w) { return NOLEAF(w.d.L) || this.in_ === w.d.L || !!this.tr && this.tr.L === w.d.L && !!this.tr.p; },
  way(q, x, z) { for (const w of q.ways) { const d = w.d, s = (x - d.x) * d.n[0] + (z - d.z) * d.n[1]; if (s < .26 && s > -w.deep && Math.abs((x - d.x) * -d.n[1] + (z - d.z) * d.n[0]) < w.half && this.may(w)) return [w, s]; } return null; },
  /* floor and ceiling at this place, or nothing if it is not a place */
  span(q, x, z) {
    if (Math.abs(x) <= q.W && Math.abs(z) <= q.D) { const l = q.s.leaf; if (l && ((z < l) !== (this.pz < l) || Math.abs(z - l) < .2)) return null; return [Math.max(Stage.ht(q.s, x, z), this.wet - .12), q.top]; }
    const w = this.way(q, x, z); if (!w) return null; const k = Pass.step_(w[0].d, w[1]); return [w[0].y + k, w[0].y + w[0].h + Math.max(0, k)];
  },
  free(q, x, y, z) {
    const s = this.span(q, x, z); if (!s || y < s[0] + .22 || y > s[1]) return false; const m = .17;
    for (const L of [q.big, this.more]) for (const b of L) { if (y > b[4] + .12) continue; if (b[5] ? hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) < b[5] + m : x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m) return false; } return true;
  },
  /* is this inside of something, and not only close to it */
  sunk(q, x, y, z) { const m = .03; return [q.big, q.thin, this.more].some(L => L.some(b => y < b[4] + .1 && (b[5] ? hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) < b[5] + m : x > b[0] - m && x < b[2] + m && z > b[1] - m && z < b[3] + m))); },
  more: [],
  /* metres it may go from P along D, wanting L. If it starts inside of something it gets out of that first */
  cast(q, P, D, L) {
    const n = Math.max(1, Math.ceil(L / .07)), h = L / n, at = t => this.free(q, P[0] + D[0] * t, P[1] + D[1] * t, P[2] + D[2] * t); let i = 0; while (i <= n && !at(i * h)) i++; if (i > n) return 0;
    for (i++; i <= n; i++) if (!at(i * h)) { let a = (i - 1) * h, b = i * h; for (let k = 0; k < 6; k++) { const m = (a + b) / 2; if (at(m)) a = m; else b = m; } return a; } return L;
  },
  /* not in the middle of a post */
  clear(q, P, D, L) { const in_ = t => q.thin.some(b => { const x = P[0] + D[0] * t, y = P[1] + D[1] * t, z = P[2] + D[2] * t; return y < b[4] + .1 && (b[5] ? hyp(x - (b[0] + b[2]) / 2, z - (b[1] + b[3]) / 2) < b[5] + .18 : x > b[0] - .18 && x < b[2] + .18 && z > b[1] - .18 && z < b[3] + .18); }); if (!in_(L)) return L; let t = L; while (t > 0 && in_(t)) t -= .03; return Math.max(0, t); },

  /* ---------- turning it ---------- */
  look(x, y) { this.yaw = angDiff(0, this.yaw - x); this.pitch = clamp(this.pitch - (Opt.inv ? -y : y), this.LO, this.HI); this.lookT = G.time; this.goal = null; },
  /* is the picture the player's to turn? */
  mine() { const p = G && G.me; return !!p && G.mode === 'play' && !UI.cur && !UI.bagOn && !UI.pnOn && !Intro.L && (this.key === 'room' || !this.key) && !(p.tr && p.tr.p); },
  /* what the hand says: so far with a mouse or a finger, so fast with a stick, with keys, or at the edge of the picture */
  drive(dt) {
    let x = In.lx, y = In.ly; In.lx = In.ly = 0; const p = G && G.me, back = In.take('lback'), nx = !(UI.cur || UI.bagOn || UI.pnOn) && In.take('next'); if (!this.mine()) { this.goal = null; this.was = this.vx = this.vy = 0; return; }
    const held = p.st === 'held', aim = p.person && p.aim ? 1 : 0, grip = aim && Opt.assist && In.by !== 'mouse' && this.hit && !this.hit.no ? .5 : 1, go = In.by === 'pad' ? 24 : 11; /* a key is either down or not. The picture should not be */ for (const [v, r] of [['vx', In.rx], ['vy', In.ry]]) { this[v] = damp(this[v], r, Math.abs(r) < Math.abs(this[v]) ? 26 : go, dt); if (!r && Math.abs(this[v]) < .02) this[v] = 0; }
    x *= aim ? .66 : 1; y *= aim ? .66 : 1; x += (this.vx * (aim ? 1.5 : 3.1) * grip + In.ex * Math.abs(In.ex) * (aim ? 1.1 : 2.4)) * dt; y += (this.vy * (aim ? .95 : 1.9) * grip + In.ey * Math.abs(In.ey) * (aim ? .5 : 1)) * dt; if (held) { x *= .3; y *= .3; } if ((x || y) && !(this.goal && hyp(x, y) < .006)) this.look(x, y);
    if (back && !held) this.goal = { y: angDiff(0, this.yaw + PI), p: this.REST, v: 13, t: 0 }; if (nx) this.next();
    /* bringing a gun up with no mouse in the hand: it comes up at whoever is nearly in front of it already */
    if (aim && !this.was && Opt.assist && In.by !== 'mouse') { const f = this.nearly(.87); if (f) this.goal = { f: f.id, v: 11, t: 0, d: .42 }; } this.was = aim;
  },
  /* the ones that can be seen from here, and how far round to the right of the middle each of them is */
  seen(p) { const S_ = Stage.get(p.room), e = this.now ? this.now.e : [p.x, 0, p.z]; return G.foes.filter(f => f.room === p.room && !['dead', 'down', 'away'].includes(f.st) && dist2(p, f) < 14 && Stage.sight(S_, p.x, p.z, f.x, f.z)).map(f => ({ f, a: -angDiff(this.yaw, Math.atan2(f.x - e[0], f.z - e[2])), d: dist2(p, f) })); },
  nearly(m) { let b = null, s = 1e9; for (const o of this.seen(G.me)) if (Math.abs(o.a) < m) { const q = Math.abs(o.a) * 2.4 + o.d * .16; if (q < s) { s = q; b = o.f; } } return b; },
  /* the next one round to the right, and after the last of them the first */
  next() { const c = this.goal && this.goal.f, L = this.seen(G.me).filter(o => o.f.id !== c && !(this.hit && this.hit.f === o.f)); let b = null, s = 1e9; for (const o of L) { const a = o.a > .03 ? o.a : o.a + TAU; if (a < s) { s = a; b = o.f; } } if (b) { this.goal = { f: b.id, v: 11, t: 0, d: .6 }; Snd.play('ui', .4); } },
  steer(p, dt) {
    const T = this.tr, mine = p === G.me || G.me && G.me.fi && p.id === G.me.fi && !p.person, to = (y, v, a, w) => { this.yaw = angDiff(0, this.yaw + angDiff(this.yaw, y) * (1 - Math.exp(-v * dt))); if (a !== undefined) this.pitch = damp(this.pitch, a, w || v, dt); };
    if (T) { const d = doorOf(G.view, T.L); if (d && (T.p || Pass.s(p, d) < 1)) { const o = Math.atan2(-d.n[0], -d.n[1]), up = { stair: T.sw ? -.22 : .14, down: T.sw ? .02 : -.30, up: T.sw ? this.REST : .34, hatch: T.sw ? T.in ? -.04 : -.34 : -.52 }[d.k]; this.goal = null; to(T.sw ? o + PI : o, T.p ? 5.5 : 3, up ?? this.REST, 3.5); } return; }
    if (p.person && p.st === 'held' && p.by) { const h = Math.atan2(p.by.x - p.x, p.by.z - p.z); to(h + .34 * (this.side || 1), 6, p.by.ty === 'lurcher' ? -.26 : -.10, 4); return; }
    if (!mine) { to(p.yaw, 2.5, this.REST, 2); return; }
    const g = this.goal; if (g) { g.t += dt; let y = g.y, q = g.p; if (g.f !== undefined) { const f = G.foes.find(f => f.id === g.f && f.room === G.view && f.st !== 'dead'), e = this.now && this.now.e; if (!f || !e) { this.goal = null; return; } const m = Hit.mid(f), dx = m[0] - e[0], dz = m[2] - e[2]; y = Math.atan2(dx, dz); q = Math.atan2(m[1] - e[1], hyp(dx, dz)); } const r = angDiff(this.yaw, y), k = g.v * dt * (g.f !== undefined ? .9 : .32 + .5 * Math.sin(clamp(Math.abs(r) / PI, 0, 1) * PI)); this.yaw = angDiff(0, this.yaw + (g.f !== undefined ? r * (1 - Math.exp(-g.v * dt)) : clamp(r, -k, k))); this.pitch = clamp(damp(this.pitch, q, g.v * .8, dt), this.LO, this.HI); this.lookT = G.time; if (Math.abs(r) < .012 && g.t > .1 || g.t > (g.d || .7)) this.goal = null; return; }
    /* with no mouse it comes round behind you by itself as you walk, once you have left it alone for a moment */
    if (Opt.follow && In.by !== 'mouse' && !p.aim && p.sp > .5 && G.time - this.lookT > 1 && (!p.person || ['free', 'down', 'duck'].includes(p.st))) { const r = angDiff(this.yaw, p.yaw), k = clamp(p.sp / 3, .35, 1); this.yaw = angDiff(0, this.yaw + Math.sin(r) * 1.25 * k * dt); this.pitch = damp(this.pitch, this.REST, .7 * k, dt); }
  },

  /* ---------- where it is ---------- */
  /* somebody has come into a room, or the one being watched has changed. Through a door the look keeps its bearing on the way you are going */
  enter(p) {
    const T = p.person && p.tr, b = T && doorOf(G.view, T.L), a = b && doorOf(b.to, T.L), was = this.room; this.room = G.view; this.in_ = null; this.goal = null; this.hit = null;
    if (b && a && was === b.to) { this.yaw = angDiff(0, this.yaw + Math.atan2(b.n[0], b.n[1]) - Math.atan2(-a.n[0], -a.n[1])); this.py = p.y || 0; if (b.k === 'hatch') this.pitch = -.34; else if (b.k === 'up') this.pitch = .16; } else { this.yaw = p.yaw || 0; this.pitch = this.REST; this.snap = 1; G.black = Math.max(G.black || 0, .9); } this.key = '';
  },
  live(p, dt, time) {
    const id = G.view, q = this.of(id), per = p.person, st = per ? p.st : '', k = p.rig && p.rig.s || 1, sn = this.snap; this.snap = 0; this.tr = per && p.tr || null; this.more = (Script.blocks(id) || []).map(this.as); if (likeRoom(id) === 'w_pool') this.more = []; this.pz = p.z; const ls = Game.lastSc; this.wet = ls && ls.room === id && ls.reflY || 0;
    /* how it stands for what is going on */
    const d = this.tr && doorOf(id, this.tr.L), lad = d && (d.k === 'up' || d.k === 'hatch'), run = smooth(1.9, 3, p.sp || 0); let up = (1.49 - .17 * (p.crp || 0)) * k, back = 1.72 + .22 * run - .10 * (p.crp || 0), out = .42, lens = 47 + 3 * run, v = 6;
    /* with one of them close in front it stands further out to the side, so as to see past you */ if (per && !p.aim && p.st === 'free') { let n = 0; for (const f of G.foes) if (f.room === id && ['chase', 'wind', 'strike', 'stagger'].includes(f.st)) { const g = dist2(p, f) - FOE[f.ty].r; if (g < 2.6 && Math.abs(angDiff(this.yaw, Math.atan2(f.x - p.x, f.z - p.z))) < 1) n = Math.max(n, smooth(2.6, 1.1, g)); } out += .19 * n; back += .14 * n; }
    if (per && p.aim) { up = 1.52 * k; back = 1.06; out = .43; lens = 38; v = 10; } else if (st === 'down') { up = .98; back = 1.55; out = .48; v = 4; } else if (st === 'hide') { up = 1.04; back = 1.35; out = .28; v = 5; } else if (st === 'held') { back = 1.28; out = .50; lens = 45; v = 7; } else if (lad) { back = 1.6; out = .24; } else if (!per) back = 1.9;
    for (const [n, x] of [['up', up], ['back', back], ['out', out], ['lens', lens]]) this[n] = sn ? x : damp(this[n], x, v, dt); const py = d && d.k === 'hatch' ? Math.max(p.y, Stage.ht(q.s, d.ix, d.iz)) : p.y || 0; this.py = sn ? py : damp(this.py, py, d && d.k === 'hatch' ? 30 : 12, dt);
    this.steer(p, dt); const F = this.fwd(), R = [-Math.cos(this.yaw), 0, Math.sin(this.yaw)], sp = this.span(q, p.x, p.z) || [p.y || 0, q.top], P = [p.x, clamp(this.py + this.up, sp[0] + .24, Math.max(sp[0] + .25, sp[1] - .03)), p.z];
    /* over the shoulder there is room at. It changes over only when it has to, and not while a gun is up */
    const pref = Opt.left ? -1 : 1, rm = { 1: this.cast(q, P, R, .64), [-1]: this.cast(q, P, [-R[0], 0, -R[2]], .64) }; if (!this.side || sn) { this.side = this.sd = rm[pref] < .2 && rm[-pref] > .34 ? -pref : pref; this.sT = 0; }
    const want = this.side === pref ? rm[pref] < .2 && rm[-pref] > .36 ? -pref : pref : rm[pref] > .41 || rm[-pref] < .15 ? pref : -pref; if (want !== this.side && !(per && p.aim)) { if ((this.sT += dt) > .22) { this.side = want; this.sT = 0; } } else this.sT = 0; this.sd = damp(this.sd, this.side, 7, dt);
    /* between two things it would sooner come in behind you than come up close. When something does get in the way it goes in quickly and comes out slowly, and either way it travels: for the tenth of a second that takes it may be inside of something, where there is nothing to be seen of it */
    const O = clamp(this.sd * this.out, -rm[-1], rm[1]), B = [-F[0], -F[1], -F[2]]; let o = O, L = 0, bs = -9, bi = 0; for (const i of [1, .7, .4, .1]) { const x = O * i, A = [P[0] + R[0] * x, P[1], P[2] + R[2] * x], l = this.clear(q, A, B, this.cast(q, A, B, this.back)), s = l / this.back - (1 - i) * .36 + (i === this.sl ? .07 : 0); if (s > bs) { bs = s; L = l; o = x; bi = i; } if (i === 1 && l > this.back * .97) break; } this.sl = bi;
    const ease = (a, b, t) => damp(a, b, b < a ? 17 : t, dt), arm0 = this.arm; this.sh = sn ? o : Math.sign(o) * ease(Math.sign(o) === Math.sign(this.sh) ? Math.abs(this.sh) : 0, Math.abs(o), 7); this.arm = sn ? L : ease(this.arm, L, per && p.aim ? 9 : 4.5);
    /* on its way through the edge of something it does not dawdle */
    if (!sn && this.sunk(q, P[0] + R[0] * this.sh + B[0] * this.arm, P[1] + B[1] * this.arm, P[2] + R[2] * this.sh + B[2] * this.arm)) { this.arm = damp(this.arm, L, 12, dt); this.sh = damp(this.sh, o, 12, dt); }
    /* and never more than half a metre from one picture to the next */ if (!sn) this.arm = Math.max(this.arm, arm0 - 30 * dt);
    const e = [P[0] + R[0] * this.sh + B[0] * this.arm, P[1] + B[1] * this.arm, P[2] + R[2] * this.sh + B[2] * this.arm], w = this.way(q, e[0], e[2]);
    /* but never of the walls, the floor or the ceiling */
    { const X = q.W + .11, Z = q.D + .11, in_ = (v, a, b) => v < a && v > a - .24 ? a : v > b && v < b + .24 ? b : v; if (!w) { e[0] = in_(e[0], -X, X); e[2] = in_(e[2], -Z, Z); } const h = this.span(q, e[0], e[2]), y = h ? clamp(e[1], h[0] + .1, h[1] + .1) - e[1] : 0; this.ly = sn ? y : damp(this.ly, y, y ? 22 : 6, dt); e[1] += this.ly; }
    this.in_ = w && w[1] < .2 ? w[0].d.L : null;
    /* a hand holds it, and that hand is attached to somebody */
    let yw = 0, pt = 0, rl = 0; if (Opt.shake) { const s = per && p.mhp ? 1 + 1.6 * smooth(.45, .1, p.hp / p.mhp) + (p.aim ? -.35 : 0) : 1, f = per ? smooth(55, 98, p.fever) : 0, b = smooth(.3, 3, p.sp || 0), h = p.ph || 0, x = Fx.shake; yw = (Math.sin(time * .61) * .0026 + Math.sin(time * 1.37 + 2) * .0014) * s + Math.sin(h) * .0022 * b + Math.sin(time * .9) * .011 * f; pt = (Math.sin(time * .83 + 1) * .0022 + Math.sin(time * 1.9) * .0012) * s + Math.cos(h * 2) * .0021 * b; rl = Math.sin(time * .5) * 1.3 * f + Math.sin(h) * .12 * b; e[1] += Math.cos(h * 2) * .0085 * b; if (x > .01) { const n = (a, c) => Math.sin(time * a + c) * .6 + Math.sin(time * a * 1.73 + c * 2.1) * .4; yw += n(47, 0) * x * .022; pt += n(53, 1.3) * x * .020; rl += n(41, 2.2) * x * 1.1; } if (st === 'held') { yw += Math.sin(time * 19) * .010; pt += Math.sin(time * 23 + 1) * .008; rl += Math.sin(time * 15) * .8; } }
    const G_ = this.fwd(this.yaw + yw, this.pitch + pt); this.e = e; this.f = F; return { e, t: e.map((x, i) => x + G_[i] * 10), f: this.lens, r: rl };
  },
  /* the picture for this moment: over the shoulder, or something looked at from close by, and never a jump from one to the other unless it is through the dark */
  frame(sc, dt, time, p, C, key) {
    if (this.room !== G.view) this.enter(p); const A = this.live(p, dt, time), near = C ? { e: C.p.map((v, i) => v + Math.sin(time * (.31 + i * .11)) * .008), t: C.t.map((v, i) => v + Math.sin(time * (.43 + i * .13) + 2) * .008), f: C.f, r: C.r || 0 } : null, B = near || A, k = C ? key : 'room';
    if (k !== this.key) { const far = !this.now || !this.key || C && C.room || Math.hypot(...B.e.map((v, i) => v - this.now.e[i])) > 8; if (far && this.key) G.black = Math.max(G.black, .95); this.from = far ? null : this.now; this.T = .62; this.bt = 0; this.key = k; }
    this.bt += dt; const u = this.from ? clamp(this.bt / this.T, 0, 1) : 1, s = u * u * (3 - 2 * u), m = (a, b) => a.map((v, i) => lerp(v, b[i], s)), N = this.now = u < 1 ? { e: m(this.from.e, B.e), t: this.ahead(this.from, B, s), f: lerp(this.from.f, B.f, s), r: lerp(this.from.r, B.r, s) } : B; const out = C ? 1 - s : s; this.close = 1 - out;
    /* while it is looking at that, the shoulder it will come back to gets behind you */
    if (C && u >= 1) { this.yaw = p.yaw; this.pitch = this.REST - .06; this.snap = 1; }
    sc.room = G.view; sc.eye = N.e.slice(); sc.target = N.t.slice(); sc.fov = N.f * PI / 180; sc.roll = N.r * PI / 180; if (C && s > .5) sc.dof = [Math.hypot(...sc.eye.map((v, i) => v - sc.target[i])), .75 * (s - .5) * 2]; if (out > .02) sc.see = [p.x, (p.y || 0) + (p.st === 'down' ? .35 : 1.18), p.z, .30 * out];
    if (!C && u >= 1) this.pick(p); else { this.hit = null; this.at = null; }
  },
  /* from one look to another by the way a head would turn, not by where the two of them happen to be looking */
  ahead(a, b, s) { const d = o => { const v = o.t.map((x, i) => x - o.e[i]), l = Math.hypot(...v) || 1; return [Math.atan2(v[0], v[2]), Math.asin(clamp(v[1] / l, -1, 1)), l]; }, A = d(a), B = d(b), F = this.fwd(A[0] + angDiff(A[0], B[0]) * s, lerp(A[1], B[1], s)), l = lerp(A[2], B[2], s); return a.e.map((v, i) => lerp(v, b.e[i], s) + F[i] * l); },
  /* what is in the middle of the picture */
  pick(p) {
    const e = this.e, F = this.f, s = Stage.get(G.view), w = Stage.ray(s, e[0], e[1], e[2], F[0], F[1], F[2]), as = In.by === 'mouse' ? .004 : .011, c = Math.max(.35, this.arm + .1); let b = null;
    for (const f of G.foes) { if (f.room !== G.view || f.st === 'dead' || f.gone || f.tmp) continue; const h = Hit.ray(f, e, F, as); if (h && h.t > c && h.t < w + .4 && (!b || h.t < b.t)) b = h; }
    this.hit = b; this.far = b ? b.t : Math.max(w, c + .2); this.at = e.map((v, i) => v + F[i] * this.far); if (b) { const P = this.at; b.no = !Stage.sight(s, p.x, p.z, lerp(P[0], b.f.x, .5), lerp(P[2], b.f.z, .5)) || Stage.apart(p, b.f); }
  },
  /* how far somebody has to thin out so as not to fill the picture: 1 is gone */
  fade(e, o) { const h = o.st === 'down' || o.st === 'dead' || o.ty === 'lurcher' ? .75 : 1.72 * (o.rig && o.rig.s || 1), y = o.y || 0, dy = e[1] < y ? y - e[1] : e[1] > y + h ? e[1] - y - h : 0; const k = 1 - smooth(.29, .58, Math.hypot(e[0] - o.x, e[2] - o.z, dy)); return k > .78 ? 1 : k < .1 ? 0 : k; },
  /* is this wall between us and the room? Only a story shot or a close look is ever taken from behind one. Then there is nothing to be drawn on it */
  behind(e, id, sd) { const [W, D] = ROOMS[id].size; return sd === 'N' ? e[2] < -D / 2 + .12 : sd === 'S' ? e[2] > D / 2 - .12 : sd === 'W' ? e[0] < -W / 2 + .12 : e[0] > W / 2 - .12; }
};

/* ---------- what a straight line meets ---------- */
/* how far it goes from here before a wall, the floor, the ceiling or something solid stops it */
Stage.ray = function (s, x, y, z, dx, dy, dz, L = 30) {
  let t = L; const W = s.W / 2, D = s.D / 2, R = s.R, hit = v => { if (v > .02 && v < t) t = v; }; if (dx) hit(((dx > 0 ? W : -W) - x) / dx); if (dz) hit(((dz > 0 ? D : -D) - z) / dz); if (dy > 0 && !(R.out || R.open)) hit((R.h - y) / dy); if (s.leaf && dz) hit((s.leaf - z) / dz);
  for (const b of s.solids) { let a = 0, c = t; for (const [o, d, l, h] of [[x, dx, b[0], b[2]], [y, dy, -9, b[4]], [z, dz, b[1], b[3]]]) { if (Math.abs(d) < 1e-7) { if (o < l || o > h) { a = 1; c = 0; break; } continue; } const p = (l - o) / d, q = (h - o) / d; a = Math.max(a, Math.min(p, q)); c = Math.min(c, Math.max(p, q)); } if (a < c && a > .02) t = a; }
  if (!R.ht) { if (dy < 0) hit(-y / dy); return t; } for (let a = 0; a < t; a += .22) { const q = Math.min(t, a + .22); if (y + dy * q < this.ht(s, x + dx * q, z + dz * q)) { let l = a, h = q; for (let i = 0; i < 6; i++) { const m = (l + h) / 2; if (y + dy * m < this.ht(s, x + dx * m, z + dz * m)) h = m; else l = m; } return l; } } return t;
};
/* where there is something of them to hit: a line with a thickness, and what it is part of (0 body, 1 head, 2 legs, 3 somewhere it should have kept covered) */
const Hit = {
  PART: ['body', 'head', 'legs', 'heart'],
  shape(f) {
    const r = f.rig, W = r && r.W, low = f.st === 'down' || f.crawl, D = FOE[f.ty], s = r && r.s || D.sc || 1; if (D.shape) return D.shape(f);
    const ok = W && hyp(W[0][12] - f.x, W[0][14] - f.z) < 1.5 * s && W[0][15]; if (!ok) { const y = f.y || 0, a = Math.sin(f.yaw), b = Math.cos(f.yaw); if (f.ty === 'lurcher') return [[[f.x - a * .3, y + .5, f.z - b * .3], [f.x + a * .3, y + .52, f.z + b * .3], .17, 0], [[f.x + a * .5, y + .6, f.z + b * .5], [f.x + a * .62, y + .6, f.z + b * .62], .12, 1]]; if (low) return [[[f.x - a * .5, y + .15, f.z - b * .5], [f.x + a * .3, y + .18, f.z + b * .3], .22, 0], [[f.x + a * .6, y + .2, f.z + b * .6], [f.x + a * .6, y + .2, f.z + b * .6], .15, 1]]; return [[[f.x, y + .95 * s, f.z], [f.x, y + 1.38 * s, f.z], .21 * s, 0], [[f.x, y + 1.62 * s, f.z], [f.x, y + 1.66 * s, f.z], .13 * s, 1], [[f.x, y + .1, f.z], [f.x, y + .8 * s, f.z], .16 * s, 2]]; }
    const J_ = (j, x = 0, y = 0, z = 0) => r.joint(j, x, y, z); if (f.ty === 'lurcher') return [[J_(1), J_(2), .155, 0], [J_(1), J_(4), .10, 0], [J_(5), J_(5, 0, 0, .13), .085, 1], ...[10, 14, 18, 22].map(b => [J_(b), J_(b + 3), .05, 2])];
    const o = [[J_(J.hips), J_(J.neck), .185 * s, 0], [J_(J.head, 0, .07, .01), J_(J.head, 0, .11, .01), .132 * s, 1]]; for (const [a, b, c] of [[J.tL, J.sL, J.ftL], [J.tR, J.sR, J.ftR]]) o.push([J_(a), J_(b), .10 * s, 2], [J_(b), J_(c), .08 * s, 2]); for (const [a, b, c] of [[J.aL, J.fL, J.hL], [J.aR, J.fR, J.hR]]) o.push([J_(a), J_(b), .075 * s, -1], [J_(b), J_(c), .065 * s, -1]); if (f.torn) { const c = J_(J.chest, .022, .012, .13); o.push([c, c, .115 * s, 3]); } return o;
  },
  /* a place on them: the middle of that part */
  at(f, k) { const b = this.shape(f).find(q => q[3] === k) || this.shape(f)[0]; return b[0].map((v, i) => lerp(v, b[1][i], k ? .5 : .72)); },
  mid(f) { const S = this.shape(f), b = S.find(q => q[3] === 3) || S[0]; return b[0].map((v, i) => lerp(v, b[1][i], .62)); },
  /* the best of what this line goes through. as: how much wider they are for every metre off */
  ray(f, e, F, as = 0) {
    const R_ = { 3: 5, 1: 4, 0: 3, 2: 2, [-1]: 1 }; if (!FOE[f.ty].shape) { const dx = f.x - e[0], dz = f.z - e[2], t = dx * F[0] + dz * F[2], l = F[0] * F[0] + F[2] * F[2] || 1e-6, k = clamp(t / l, 0, 40); if (hyp(dx - F[0] * k, dz - F[2] * k) > 1.5 * (f.rig && f.rig.s || 1)) return null; } let b = null;
    for (const [p, q, r, k] of this.shape(f)) { const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], w = [e[0] - p[0], e[1] - p[1], e[2] - p[2]], B = F[0] * u[0] + F[1] * u[1] + F[2] * u[2], C = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], D = F[0] * w[0] + F[1] * w[1] + F[2] * w[2], E = u[0] * w[0] + u[1] * w[1] + u[2] * w[2], n = C - B * B, s = n < 1e-7 ? 0 : clamp((E - B * D) / n, 0, 1), t = B * s - D; if (t < 0) continue; const d = Math.hypot(w[0] + F[0] * t - u[0] * s, w[1] + F[1] * t - u[1] * s, w[2] + F[2] * t - u[2] * s), m = r + as * t; if (d < m && (!b || R_[k] > R_[b.k])) b = { f, t: Math.max(.05, t - r * .6), k, d }; }
    if (b) b.part = Math.max(0, b.k); return b;
  }
};
