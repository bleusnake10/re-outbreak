/* ---------- the fixed camera ----------
   For those who want it as it used to be. Every room has places along its walls, and the picture is taken from one of them. It turns its head after you, and does not come with you.
   It stays until you are too far from it, too near, or behind something, and then it is somewhere else. A gun coming up brings it to your shoulder: somebody has to aim the thing.
     fix        is it standing still now     cy   which way the picture looks     hd   which way you face, for those who turn first and walk after
     off        what a cut left between the picture and the keys. As long as the same key stays down, forward is where it was */
{
  const live_ = Cam.live, frame_ = Cam.frame, drive_ = Cam.drive, enter_ = Cam.enter, mine_ = Cam.mine, pick_ = Cam.pick;
  Object.assign(Cam, {
    fix: 0, cy: 0, hd: null, stn: null, off: 0, rfa: null, hidT: 0, stT: 9, py_: 0, pp_: 0, L_: {},
    free_() { const p = G && G.me; return !!p && G.mode === 'play' && !UI.cur && !UI.bagOn && !UI.pnOn && !Intro.L && !Choice.on(); },
    mine() { return !this.fix && mine_.call(this); },
    /* the places: the corners, and along every wall about every four metres. A room can have its own, where that would be behind a tree or a banister: [x, z, how high] */
    perches(id) {
      const q = this.of(id); if (this.L_[id] && this.L_[id].s === q.s) return this.L_[id].L; if (q.s.R.perch) { this.L_[id] = { s: q.s, L: q.s.R.perch }; return q.s.R.perch; } const [w, d] = q.s.R.size, W = w / 2 - .42, D = d / 2 - .42, L = [[-W, -D], [W, -D], [-W, D], [W, D]], nx = Math.round(w / 4.2), nz = Math.round(d / 4.2);
      for (let i = 1; i < nx; i++) for (const s of [-D, D]) L.push([-W + 2 * W * i / nx, s]); for (let i = 1; i < nz; i++) for (const s of [-W, W]) L.push([s, -D + 2 * D * i / nz]); this.L_[id] = { s: q.s, L }; return L;
    },
    /* from there, how well can they be seen? Nothing at all if it is no place to be */
    worth(q, x, z, p, now, hi) {
      const R = q.s.R, fl = Math.max(Stage.ht(q.s, x, z), p.y || 0), y = Math.min(fl + (hi || (R.out || R.open || R.h > 5 ? 3.3 : 2.78)), q.top - .16), W = q.s.W / 2 - .45, D = q.s.D / 2 - .45, X = clamp(p.x, -W, W), Z = clamp(p.z, -D, D), d = hyp(X - x, Z - z); if (d < .9 || !this.free(q, x, y, z)) return null;
      let v = 0; for (const h of [1.55, .85]) { const a = [X - x, (p.y || 0) + h - y, Z - z], l = Math.hypot(...a) || 1; if (Stage.ray(q.s, x, y, z, a[0] / l, a[1] / l, a[2] / l, l) > l - .32) v++; }
      const go = ((X - x) * Math.sin(p.yaw || 0) + (Z - z) * Math.cos(p.yaw || 0)) / d; return { x, y, z, d, v, hi, s: (v === 2 ? 0 : v ? -1.6 : -5) - Math.abs(d - 4.7) * (d < 4.7 ? .30 : .15) + .34 * go + (now ? .5 : 0) };
    },
    still(p, dt, time) {
      const id = G.view, q = this.of(id), sn = this.snap; this.snap = 0; this.more = Script.blocks(id) || []; this.pz = p.z; this.wet = 0; this.tr = null; this.stT += dt; const tr = p.person && p.tr;
      /* where they will be in a moment, if they go on like this */ const sp = (p.sp || 0) > .4 && !tr ? Math.min(1.5, p.sp * .55) : 0, ah = sp ? { ...p, x: p.x + Math.sin(p.yaw || 0) * sp, z: p.z + Math.cos(p.yaw || 0) * sp } : null, ahead = ah && !Stage.blocked(q.s, ah.x, ah.z, .2) ? ah : null;
      let c = this.stn; if (c && c.id !== id) c = this.stn = null; if (c) { const n = this.worth(q, c.x, c.z, p, 1, c.hi); this.hidT = n && n.v ? (n.v > 1 ? 0 : this.hidT + dt * .4) : this.hidT + dt; if (!tr && this.stT > (n && !n.v ? .5 : .8) && (!n || this.hidT > .12 || n.d < 1.5 || n.d > 10.5 || this.stT > 2.5 && n.d > 7.4)) c = null; }
      if (!c) { let b = null; for (const [x, z, h] of this.perches(id)) { const n = this.worth(q, x, z, p, this.stn && this.stn.x === x && this.stn.z === z, h); if (n && ahead) { const m = this.worth(q, x, z, ahead, 0, h); n.s += !m || !m.v ? -1.5 : m.v < 2 ? -.5 : 0; } if (n && (!b || n.s > b.s)) b = n; } b = b || { x: 0, y: Math.min(q.top - .2, 2.6), z: 0, d: 3, v: 0 };
        if (!this.stn || this.stn.x !== b.x || this.stn.z !== b.z) { c = this.stn = { id, x: b.x, y: b.y, z: b.z, hi: b.hi, n: 1 }; this.stT = 0; this.hidT = 0; } else { c = this.stn; this.hidT = 0; this.stT = .2; } }
      /* it keeps you in the picture, a little to the side you have more room on */
      const X = p.x - c.x, Z = p.z - c.z, d = hyp(X, Z) || 1, a = Math.atan2(X, Z), y = a + clamp(angDiff(a, Math.atan2(-c.x, -c.z)), -.16, .16), t = clamp(Math.atan2((p.y || 0) + (p.st === 'down' ? .5 : 1.12) - c.y, d), -1.05, .3), jump = c.n; c.n = 0;
      if (jump || sn) { if (!sn && !this.room0) { const o = angDiff(y, this.cy); this.off = angDiff(0, this.off + o); } this.cy = y; this.pp_ = t; this.py_ = lerp(46, 33, smooth(4.5, 11, d)); } else { this.cy = angDiff(0, this.cy + angDiff(this.cy, y) * (1 - Math.exp(-3.2 * dt))); this.pp_ = damp(this.pp_, t, 3.2, dt); this.py_ = damp(this.py_, lerp(46, 33, smooth(4.5, 11, d)), 1.6, dt); } this.room0 = 0;
      let yw = 0, pt = 0, rl = 0; const x = Fx.shake; if (Opt.shake && x > .01) { const n = (a, c) => Math.sin(time * a + c) * .6 + Math.sin(time * a * 1.73 + c * 2.1) * .4; yw = n(47, 0) * x * .014; pt = n(53, 1.3) * x * .013; rl = n(41, 2.2) * x * .8; }
      const F = this.fwd(this.cy + yw, this.pp_ + pt), e = [c.x, c.y, c.z]; this.e = e; this.f = F; this.yaw = Opt.walk === 'tank' && this.hd !== null ? this.hd : p.yaw || 0; this.pitch = this.REST; this.arm = 1.7; this.sh = .4; return { e, t: e.map((v, i) => v + F[i] * 10), f: this.py_, r: rl };
    },
    live(p, dt, time) { return this.fix ? this.still(p, dt, time) : live_.call(this, p, dt, time); },
    enter(p) { enter_.call(this, p); this.stn = null; this.hidT = 0; if (Opt.cam === 'fixed') { this.room0 = 1; this.off = 0; this.rfa = null; this.hd = p.yaw || 0; } },
    frame(sc, dt, time, p, C, key) {
      const fx = Opt.cam === 'fixed' && !(p.person && p.aim && !C) ? 1 : 0;
      if (fx !== this.fix) { this.fix = fx; this.snap = 1; this.stn = fx ? this.was_ || null : null; if (this.stn && this.stn.id !== G.view) this.stn = null; this.stT = 1; this.hidT = 0; if (this.key === 'room') { this.key = ''; this.now = null; } this.yaw = p.yaw || 0; this.pitch = this.REST; this.goal = null; if (!fx) { const f = this.room === G.view && p === G.me && this.nearly(1.35); if (f) this.yaw = Math.atan2(f.x - p.x, f.z - p.z); } else { this.room0 = 1; this.off = 0; } }
      frame_.call(this, sc, dt, time, p, C, key); if (this.fix) { this.was_ = this.stn; if (sc.see) sc.see[3] = .34; }
    },
    pick(p) { if (this.fix) { this.hit = null; this.at = null; this.far = 4; } else pick_.call(this, p); },
    /* turning, for those who turn first and walk after. Over the shoulder it is the look that turns; standing still it is only you */
    drive(dt) {
      const p = G && G.me, T = Opt.walk === 'tank'; if (T && this.free_() && !this.fix && mine_.call(this) && Math.abs(In.mx) > .12 && p.st !== 'held') this.look(In.mx * (p.aim ? 1.5 : In.run ? 2.3 : 2.7) * dt, 0);
      if (this.fix && p) { const b = this.free_() && In.take('lback'); if (!T || this.hd === null || p.st !== 'free' || p.tr || p.lean) this.hd = p.yaw; else if (this.free_()) { if (Math.abs(In.mx) > .12) this.hd = angDiff(0, this.hd - In.mx * (In.run ? 2.2 : 2.6) * dt); if (b) this.hd = angDiff(0, this.hd + PI); } } drive_.call(this, dt);
    },
    /* which way is up, on the keys */
    ref(x, y) { if (hyp(x, y) < .15) { this.rfa = null; this.off = 0; return this.cy; } const a = Math.atan2(x, y); if (this.rfa !== null && Math.abs(angDiff(this.rfa, a)) > .7) this.off = 0; this.rfa = a; return this.cy + this.off; },
    /* what the hands on the keys mean, when it is not simply up for into the picture. Nothing if it is */
    keys(p, I) {
      const T = Opt.walk === 'tank'; if (p.aim) { if (T) { const v = -In.my; I.mx = Math.sin(this.yaw) * v; I.mz = Math.cos(this.yaw) * v; return I; } return null; }
      if (T) { const y = this.fix ? this.hd === null ? p.yaw : this.hd : this.yaw, v = Math.abs(In.my) > .12 ? -In.my : 0; I.mx = Math.sin(y) * v; I.mz = Math.cos(y) * v; if (p.st === 'free') I.tn = 1; if (this.fix) { I.vy = y; I.vp = -.12; I.tf = I.pt = 0; } }
      else if (this.fix) { const y = this.ref(In.mx, In.my), s = Math.sin(y), c = Math.cos(y); I.mx = -In.my * s - In.mx * c; I.mz = -In.my * c + In.mx * s; I.vy = hyp(I.mx, I.mz) > .15 ? Math.atan2(I.mx, I.mz) : p.yaw; I.vp = -.12; I.tf = I.pt = 0; } else return null;
      if (this.fix && In.aim) I.vy = this.yaw; /* nobody has to be exact about it from up there: a blow goes to whoever is in reach */
      if (this.fix) { let b = null, s = 2.3; for (const f of G.foes) if (f.room === p.room && !['dead', 'away'].includes(f.st)) { const d = dist2(p, f) - FOE[f.ty].r, a = Math.abs(angDiff(p.yaw, Math.atan2(f.x - p.x, f.z - p.z))); if (d < s && a < 1.9) { s = d; b = f; } } if (b && !T) I.vy = Math.atan2(b.x - p.x, b.z - p.z); } return I;
    }
  });
}
