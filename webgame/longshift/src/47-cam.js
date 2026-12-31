/* ---------- the camera ----------
   One compass for the whole building. Every room is looked at the same way round, or nearly: a room's h says which way (nought is north, 90 is east), and going through a door
   never turns the picture round on you. In a room there are no cuts: the camera stands off at the end of an arm, comes along with you a little behind, and turns to keep you.
   It may stand outside a wall, which is then not there. Whatever comes between it and you is thinned out.
     view: { h heading, up how far it looks down (degrees), d how far off, f lens (degrees), kl kd how much of your way it goes along with (across, and in depth),
             y the highest it may stand, x0 z0 x1 z1 how far it may go each way (as a rule a little outside the walls), mx mz the middle it hangs from, at: [[x0, z0, x1, z1, soft, { h, up, d, f .. }], ..] parts of the room looked at another way }  */
const Cam = {
  S: {}, room: '', key: '', now: null, yaw: PI, e: null, t: null, bt: 9, T: 0, from: null, st: 0, lx: 0, lz: 0, px: 0, pz: 0, foe: 0,
  of(id) { if (this.S[id]) return this.S[id]; const R = ROOMS[id], W = R.size[0], D = R.size[1], m = Math.min(W, D); return this.S[id] = { h: 0, up: 25, d: clamp(4.7 + (m - 5) * .22, 4.7, 7), f: 47, kl: .72, kd: .82, y: R.out ? 9 : Math.max(2.5, R.h - .18), mx: 0, mz: 0, min: 2.8, ...this.box(R, W / 2, D / 2), ...R.view }; },
  /* it may back out through a wall that is behind it, but it keeps clear of a wall it is looking along */
  box(R, W, D) { const v = R.view || {}, hs = [v.h || 0, ...(v.at || []).map(a => a[5].h ?? v.h ?? 0)], b = (nx, nz) => hs.some(h => Math.sin(h * PI / 180) * nx - Math.cos(h * PI / 180) * nz > .4) ? 1.6 : -1; return { x0: -W - b(1, 0), x1: W + b(-1, 0), z0: -D - b(0, 1), z1: D + b(0, -1) }; },
  /* a spring with no bounce in it */
  sp(s, g, T, dt) { const w = 2 / T, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = s.x - g, q = (s.v + w * c) * dt; s.v = (s.v - w * q) * e; s.x = g + (c + q) * e; },
  /* where it would like to be, to look at somebody standing at x, z on a floor of height y */
  want(id, x, z, y, o = {}) {
    const b = this.of(id); let v = b, B = null, bw = 0; if (b.at) { v = { ...b }; for (const [x0, z0, x1, z1, m, q] of b.at) { const w = smooth(-m, 0, Math.min(x - x0, x1 - x, z - z0, z1 - z)); if (w > 0) for (const k in q) if (k === 'y' || k === 'x0' || k === 'x1' || k === 'z0' || k === 'z1') { B = q; bw = w; } else v[k] = lerp(v[k], q[k], w); } }
    const a = PI - v.h * PI / 180, fx = Math.sin(a), fz = Math.cos(a), up = v.up * PI / 180, d = v.d * (1 - .15 * (o.aim || 0)), dh = d * Math.cos(up), dx = x - v.mx, dz = z - v.mz, l = (dx * -fz + dz * fx) * v.kl, k = (dx * fx + dz * fz) * v.kd, c = y + 1.05;
    const put = v => { let ex = clamp(v.mx - fz * l + fx * k - fx * dh, v.x0, v.x1), ez = clamp(v.mz + fx * l + fz * k - fz * dh, v.z0, v.z1), q = (x - ex) * fx + (z - ez) * fz; if (q < v.min) { ex -= fx * (v.min - q); ez -= fz * (v.min - q); } q = hyp(x - ex, z - ez);
      /* it comes down as it comes in, so that it never looks at the top of your head */ return [ex, Math.min(c + q * Math.tan(up + .10 * clamp(1 - q / dh, 0, 1)), v.y), ez]; };
    let e = put(v); if (B) { const E = put({ ...v, ...B }); e = e.map((x, i) => lerp(x, E[i], bw)); }
    /* you, a little low in the picture, with more of the room than the wall behind you */
    const tx = lerp(x, v.mx, .07) + fx * .45 + (o.ax || 0), tz = lerp(z, v.mz, .07) + fz * .45 + (o.az || 0); return { e, t: [tx, c + .02, tz], f: v.f - 3 * (o.aim || 0), a };
  },
  /* somebody has come into a room, or the one being watched has changed */
  enter(p, dark) { this.room = G.view; this.e = null; this.st = 1; this.key = ''; this.px = p.x; this.pz = p.z; this.lx = this.lz = this.foe = 0; const w = this.want(G.view, p.x, p.z, p.y || 0); this.yaw = w.a; if (!dark) G.black = Math.max(G.black || 0, .85); },
  live(p, dt) {
    const F = G.view, go = p.person && p.aim ? 1 : 0; this.am = damp(this.am || 0, go, 5, dt); const vx = dt > 0 ? (p.x - this.px) / dt : 0, vz = dt > 0 ? (p.z - this.pz) / dt : 0; this.px = p.x; this.pz = p.z; const m = hyp(vx, vz), s = m > 6 ? 0 : Math.min(1, .85 / Math.max(.85, m * .32)) * .32; this.lx = damp(this.lx, vx * s + Math.sin(p.yaw || 0) * go * 1.1, 3, dt); this.lz = damp(this.lz, vz * s + Math.cos(p.yaw || 0) * go * 1.1, 3, dt);
    /* something coming: give it a share of the picture */
    let f = null, fd = 6; for (const q of G.foes) if (q.room === F && q !== p && !['dead', 'down', 'slump', 'seat', 'idle', 'away'].includes(q.st) && !q.sleep) { const d = dist2(q, p); if (d < fd) { fd = d; f = q; } } this.fw = damp(this.fw || 0, f ? smooth(6, 3, fd) * .24 : 0, 2, dt); if (f) { this.gx = damp(this.gx ?? f.x, f.x, 4, dt); this.gz = damp(this.gz ?? f.z, f.z, 4, dt); } const k = this.fw, ax = this.lx + ((this.gx ?? p.x) - p.x) * k, az = this.lz + ((this.gz ?? p.z) - p.z) * k;
    const w = this.want(F, p.x, p.z, Math.max(-1.5, p.st === 'down' ? (p.y || 0) - .35 : p.y || 0), { aim: this.am, ax, az }), g = [...w.e, ...w.t, w.f]; if (!this.e) { this.e = g.map(x => ({ x, v: 0 })); } else g.forEach((x, i) => this.sp(this.e[i], x, i < 3 ? .46 : i < 6 ? .26 : .5, dt));
    /* the picture settles as the dark lifts */
    if ((G.black || 0) < .9) this.st = damp(this.st, 0, 2.4, dt); const E = this.e.map(s => s.x), q = this.st * .55, dx = E[3] - E[0], dz = E[5] - E[2], l = hyp(dx, dz) || 1; this.yaw = Math.atan2(dx, dz); return { e: [E[0] - dx / l * q, E[1] + q * .25, E[2] - dz / l * q], t: E.slice(3, 6), f: E[6], r: 0 };
  },
  /* the picture for this moment: the room, or something looked at from close by, and never a jump from one to the other unless it is through the dark */
  frame(sc, dt, time, p, C, key) {
    if (this.room !== G.view) this.enter(p); const A = this.live(p, dt), near = C ? { e: C.p.map((v, i) => v + Math.sin(time * (.31 + i * .11)) * .008), t: C.t.map((v, i) => v + Math.sin(time * (.43 + i * .13) + 2) * .008), f: C.f, r: C.r || 0 } : null, B = near || A, k = C ? key : 'room';
    if (k !== this.key) { const far = !this.now || !this.key || C && C.room || Math.hypot(...B.e.map((v, i) => v - this.now.e[i])) > 8; if (far && this.key) G.black = Math.max(G.black, .95); this.from = far ? null : this.now; this.T = .62; this.bt = 0; this.key = k; }
    this.bt += dt; const u = this.from ? clamp(this.bt / this.T, 0, 1) : 1, s = u * u * (3 - 2 * u), m = (a, b) => a.map((v, i) => lerp(v, b[i], s)), N = this.now = u < 1 ? { e: m(this.from.e, B.e), t: m(this.from.t, B.t), f: lerp(this.from.f, B.f, s), r: lerp(this.from.r, B.r, s) } : B; const out = C ? 1 - s : s; this.close = 1 - out;
    sc.eye = N.e.slice(); sc.target = N.t.slice(); sc.fov = N.f * PI / 180; sc.roll = N.r * PI / 180; if (C && s > .5) sc.dof = [Math.hypot(...sc.eye.map((v, i) => v - sc.target[i])), .75 * (s - .5) * 2]; if (out > .02) sc.see = [p.x, (p.y || 0) + (p.st === 'down' ? .35 : 1.18), p.z, .66 * out];
    if (!C) { const q = Opt.shake ? Fx.shake : 0; for (let i = 0; i < 3; i++) sc.target[i] += Math.sin(time * (.5 + i * .17) + i * 2) * .010 + (q > .02 ? rr(-1, 1) * q * .07 : 0); }
  },
  /* is this wall between us and the room? Then there is nothing to be drawn on it */
  behind(e, id, sd) { const [W, D] = ROOMS[id].size; return sd === 'N' ? e[2] < -D / 2 + .12 : sd === 'S' ? e[2] > D / 2 - .12 : sd === 'W' ? e[0] < -W / 2 + .12 : e[0] > W / 2 - .12; }
};
